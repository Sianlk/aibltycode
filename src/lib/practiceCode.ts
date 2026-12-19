// Bounded reader for small Python, Java and JavaScript practice programs. Learner text is turned
// into a tiny syntax tree and walked by this file only: no eval, no Function, no imports, no network,
// and a hard cap on length, steps and printed lines. It understands variables, lists, conditions,
// loops and printing, and refuses everything else with a plain message.
export type Lang = "python" | "java" | "js";
export const LANG_NAMES: Record<Lang, string> = { python: "Python 3", java: "Java", js: "JavaScript" };
export const MAX_CODE = 600;
const MAX_STEPS = 2000;
const MAX_PRINTED = 40;

type Tok = { t: "num" | "str" | "id" | "op" | "nl" | "in" | "de" | "eof"; v: string; line: number };
class Problem extends Error { constructor(message: string, public line: number) { super(message); } }

const BANNED = new Set(["import", "from", "def", "class", "function", "return", "new", "eval", "exec", "lambda", "try", "except", "catch", "with", "open", "input", "require", "fetch", "await", "async", "var", "switch", "do", "break", "continue", "public", "static", "void", "throw", "delete", "typeof", "window", "document", "globalThis", "process", "this"]);
const OPS3 = ["===", "!=="];
const OPS2 = ["==", "!=", "<=", ">=", "+=", "-=", "*=", "/=", "++", "--", "&&", "||", "//", "=>"];

function lex(lang: Lang, source: string): Tok[] {
  if (source.length > MAX_CODE) throw new Problem(`Keep it under ${MAX_CODE} characters.`, 1);
  const out: Tok[] = [];
  const indents = [0];
  const lines = source.replace(/\r/g, "").split("\n");
  lines.forEach((text, index) => {
    const line = index + 1;
    const comment = lang === "python" ? "#" : "//";
    let at = 0;
    while (at < text.length && (text[at] === " " || text[at] === "\t")) at++;
    if (at === text.length || text.startsWith(comment, at)) return;
    if (lang === "python") {
      const width = text.slice(0, at).replace(/\t/g, "    ").length;
      if (width > indents[indents.length - 1]) { indents.push(width); out.push({ t: "in", v: "", line }); }
      while (width < indents[indents.length - 1]) { indents.pop(); out.push({ t: "de", v: "", line }); }
      if (width !== indents[indents.length - 1]) throw new Problem("This line's indentation does not line up with any line above it.", line);
    }
    while (at < text.length) {
      const ch = text[at];
      if (ch === " " || ch === "\t") { at++; continue; }
      if (text.startsWith(comment, at)) break;
      if (/[0-9]/.test(ch)) { const m = /^[0-9]+(\.[0-9]+)?/.exec(text.slice(at))![0]; out.push({ t: "num", v: m, line }); at += m.length; continue; }
      if (ch === '"' || ch === "'") {
        if (ch === "'" && lang === "java") throw new Problem('Java text (a String) goes in double quotes, like "pens".', line);
        const close = text.indexOf(ch, at + 1);
        if (close < 0) throw new Problem("A piece of text is missing its closing quote.", line);
        const value = text.slice(at + 1, close);
        if (value.includes("\\")) throw new Problem("Backslashes inside text are not part of this practice.", line);
        out.push({ t: "str", v: value, line }); at = close + 1; continue;
      }
      if (/[A-Za-z_]/.test(ch)) { const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(text.slice(at))![0]; out.push({ t: "id", v: m, line }); at += m.length; continue; }
      const op = OPS3.find(o => text.startsWith(o, at)) ?? OPS2.find(o => text.startsWith(o, at)) ?? ("+-*/%<>=()[]{},;:.!".includes(ch) ? ch : null);
      if (!op) throw new Problem(`The character ${ch} is not part of this practice.`, line);
      if (op === "=>") throw new Problem("Arrow functions are outside this practice.", line);
      if (op === "//" && lang !== "python") break;
      out.push({ t: "op", v: op, line }); at += op.length;
    }
    if (lang === "python") out.push({ t: "nl", v: "", line });
  });
  for (let i = indents.length; i > 1; i--) out.push({ t: "de", v: "", line: lines.length });
  out.push({ t: "eof", v: "", line: lines.length });
  return out;
}

type Expr =
  | { t: "num"; v: number; float: boolean } | { t: "str"; v: string } | { t: "bool"; v: boolean } | { t: "name"; n: string; line: number }
  | { t: "list"; items: Expr[] } | { t: "bin"; op: string; l: Expr; r: Expr; line: number } | { t: "not"; e: Expr; line: number } | { t: "neg"; e: Expr; line: number }
  | { t: "index"; e: Expr; i: Expr; line: number } | { t: "call"; fn: string; args: Expr[]; line: number } | { t: "len"; e: Expr; line: number } | { t: "equals"; e: Expr; a: Expr; line: number };
type Stmt = { line: number } & (
  | { t: "set"; name: string; op: string; e: Expr; decl?: string } | { t: "print"; args: Expr[] } | { t: "if"; arms: { cond: Expr; body: Stmt[] }[]; other?: Stmt[] }
  | { t: "each"; name: string; iter: Expr; body: Stmt[] } | { t: "cfor"; init: Stmt; cond: Expr; step: Stmt; body: Stmt[] } | { t: "while"; cond: Expr; body: Stmt[] } | { t: "push"; name: string; e: Expr });

function parse(lang: Lang, toks: Tok[]) {
  let at = 0;
  const py = lang === "python", java = lang === "java", js = lang === "js";
  const uses = new Set<string>();
  const peek = () => toks[at];
  const word = (tok: Tok) => tok.t === "op" || tok.t === "id";
  const is = (v: string, offset = 0) => word(toks[Math.min(at + offset, toks.length - 1)]) && toks[Math.min(at + offset, toks.length - 1)].v === v;
  const fail = (message: string): never => { throw new Problem(message, peek().line); };
  const found = () => (word(peek()) || peek().t === "num" ? `, but found ${peek().v}` : peek().t === "str" ? ", but found a piece of text" : ", but the line ended");
  const take = (v: string, what = v) => { if (!is(v)) fail(`Expected ${what} here${found()}.`); return toks[at++]; };
  const types = java ? ["int", "double", "String", "boolean"] : js ? ["let", "const"] : [];
  const ident = (): string => {
    const tok = peek();
    if (tok.t !== "id") fail(`Expected a name here${found()}.`);
    if (BANNED.has(tok.v)) fail(`${tok.v} is outside this practice, which covers variables, lists, conditions, loops and printing.`);
    at++;
    return tok.v;
  };
  const list = (close: string): Expr[] => { const items: Expr[] = []; while (!is(close)) { items.push(or()); if (!is(close)) take(",", `a comma or ${close}`); } at++; return items; };

  const primary = (): Expr => {
    const tok = peek();
    if (tok.t === "num") { at++; return { t: "num", v: Number(tok.v), float: tok.v.includes(".") }; }
    if (tok.t === "str") { at++; return { t: "str", v: tok.v }; }
    if (is("(")) { at++; const e = or(); take(")", "a closing bracket )"); return e; }
    if (is("[")) { if (java) fail("Square-bracket lists are not Java. Use the array you were given."); at++; return { t: "list", items: list("]") }; }
    if (tok.t !== "id") fail(`Expected a value here${found()}.`);
    if (py && (tok.v === "true" || tok.v === "false")) fail("Python writes True and False with a capital letter.");
    if (!py && (tok.v === "True" || tok.v === "False")) fail(`${LANG_NAMES[lang]} writes true and false in lower case.`);
    if (tok.v === (py ? "True" : "true") || tok.v === (py ? "False" : "false")) { at++; return { t: "bool", v: tok.v.toLowerCase() === "true" }; }
    const name = ident();
    if (is("(")) {
      if (!py || !["len", "range", "str", "int"].includes(name)) fail(`${name}() is not available in this practice.`);
      at++;
      return { t: "call", fn: name, args: list(")"), line: tok.line };
    }
    return { t: "name", n: name, line: tok.line };
  };
  const post = (): Expr => {
    let e = primary();
    for (;;) {
      const line = peek().line;
      if (is("[")) { at++; const i = or(); take("]", "a closing ]"); e = { t: "index", e, i, line }; }
      else if (is(".")) {
        at++;
        const member = peek().t === "id" ? toks[at++].v : fail("Expected a name after the dot.");
        if (!py && member === "length") e = { t: "len", e, line };
        else if (java && member === "equals") { take("("); const a = or(); take(")"); e = { t: "equals", e, a, line }; }
        else fail(py && member === "length" ? "Python uses len(name), not name.length." : `.${member} is not available in this practice.`);
      } else return e;
    }
  };
  const unary = (): Expr => { if (is("-")) { const line = toks[at++].line; return { t: "neg", e: unary(), line }; } return post(); };
  const level = (next: () => Expr, ops: string[]) => (): Expr => {
    let l = next();
    while (peek().t === "op" && ops.includes(peek().v)) { const tok = toks[at++]; l = { t: "bin", op: tok.v, l, r: next(), line: tok.line }; }
    return l;
  };
  const mul = level(unary, py ? ["*", "/", "%", "//"] : ["*", "/", "%"]);
  const add = level(mul, ["+", "-"]);
  const cmp = (): Expr => {
    let l = add();
    while (peek().t === "op" && ["<", ">", "<=", ">=", "==", "!=", "===", "!=="].includes(peek().v)) {
      const tok = toks[at++];
      if (js && (tok.v === "==" || tok.v === "!=")) { at--; fail(`Use ${tok.v}= in this practice: ${tok.v} converts types before comparing, which hides mistakes.`); }
      if (!js && tok.v.length === 3) { at--; fail(`${tok.v} is JavaScript. ${LANG_NAMES[lang]} compares with ${tok.v.slice(0, 2)}.`); }
      l = { t: "bin", op: tok.v.slice(0, 2).replace(/^([<>])=?$/, tok.v), l, r: add(), line: tok.line };
    }
    return l;
  };
  const not = (): Expr => { if (is(py ? "not" : "!")) { const line = toks[at++].line; return { t: "not", e: not(), line }; } return cmp(); };
  const logic = (next: () => Expr, mine: string, other: string, op: string) => (): Expr => {
    let l = next();
    for (;;) {
      if (is(other)) fail(py ? "Python joins conditions with the words and / or." : `${LANG_NAMES[lang]} joins conditions with && and ||.`);
      if (!is(mine)) return l;
      const line = toks[at++].line;
      l = { t: "bin", op, l, r: next(), line };
    }
  };
  const and = logic(not, py ? "and" : "&&", py ? "&&" : "and", "and");
  const or: () => Expr = logic(and, py ? "or" : "||", py ? "||" : "or", "or");

  const block = (): Stmt[] => {
    const body: Stmt[] = [];
    if (py) {
      take(":", "a colon : at the end of the line");
      if (peek().t !== "nl") fail("Put the block on the next line, indented.");
      at++;
      if (peek().t !== "in") fail("The lines inside this block must be indented (4 spaces).");
      at++;
      while (peek().t !== "de" && peek().t !== "eof") body.push(stmt());
      if (peek().t === "de") at++;
    } else {
      take("{", "an opening { for the block");
      while (!is("}")) { if (peek().t === "eof") fail("A closing } is missing."); body.push(stmt()); }
      at++;
    }
    return body;
  };
  const cond = (): Expr => { if (!py) take("(", "( before the condition"); const e = or(); if (!py) take(")", ") after the condition"); return e; };
  const end = () => {
    if (py) { if (peek().t !== "nl") fail(`This line should end here${found()}.`); at++; }
    else if (java) take(";", "a semicolon ; at the end of the statement");
    else if (is(";")) at++;
  };
  const simple = (): Stmt => {
    const line = peek().line;
    if (peek().t === "id" && types.includes(peek().v)) {
      const decl = toks[at++].v;
      const name = ident();
      take("=", "= and a starting value");
      return { t: "set", line, name, op: "=", e: or(), decl };
    }
    const name = ident();
    if (py && peek().t === "id" && ["int", "double", "String", "boolean", "let", "const", "float", "str"].includes(name)) fail("Python needs no type or keyword in front of a new variable. Start with the name.");
    if (is(".")) {
      at++;
      const member = peek().t === "id" ? toks[at++].v : "";
      if (!((py && member === "append") || (js && member === "push"))) fail(py ? `In Python, printing is print(...) and adding to a list is name.append(...). .${member} is not available here.` : `.${member}() is not available in this practice.`);
      take("("); const e = or(); take(")");
      uses.add("append");
      return { t: "push", line, name, e };
    }
    if (is("++") || is("--")) {
      if (py) fail("Python has no ++ or --. Write += 1 or -= 1.");
      return { t: "set", line, name, op: toks[at++].v === "++" ? "+=" : "-=", e: { t: "num", v: 1, float: false } };
    }
    for (const op of ["=", "+=", "-=", "*=", "/="]) if (is(op)) { at++; return { t: "set", line, name, op, e: or() }; }
    if (name === "print" && !py) fail(java ? "In Java, printing is System.out.println(...);" : "In JavaScript, printing is console.log(...).");
    return fail(`Expected = after ${name}${found()}.`);
  };
  const stmt = (): Stmt => {
    const line = peek().line;
    if (peek().t === "in") fail("This line is indented, but it is not inside a block.");
    if (is("if")) {
      at++; uses.add("if");
      const arms = [{ cond: cond(), body: block() }];
      let other: Stmt[] | undefined;
      for (;;) {
        if (py && is("elif")) { at++; uses.add("elif"); arms.push({ cond: cond(), body: block() }); }
        else if (py && is("else") && is("if", 1)) fail("Python writes elif, not else if.");
        else if (!py && is("elif")) fail(`${LANG_NAMES[lang]} writes else if, not elif.`);
        else if (is("else")) { at++; if (!py && is("if")) { at++; uses.add("elif"); arms.push({ cond: cond(), body: block() }); } else { uses.add("else"); other = block(); break; } }
        else break;
      }
      return { t: "if", line, arms, other };
    }
    if (is("for")) {
      at++; uses.add("for"); uses.add("loop");
      if (py) { const name = ident(); take("in", "the word in"); const iter = or(); return { t: "each", line, name, iter, body: block() }; }
      take("(", "( after for");
      if (peek().t === "id" && types.includes(peek().v) && toks[at + 1]?.t === "id" && toks[at + 2]?.v === (java ? ":" : "of")) {
        at++; const name = ident(); at++;
        const iter = or(); take(")");
        return { t: "each", line, name, iter, body: block() };
      }
      const init = simple(); take(";", "a semicolon ; after the start value");
      const test = or(); take(";", "a semicolon ; after the condition");
      const step = simple(); take(")", ") to close the for header");
      return { t: "cfor", line, init, cond: test, step, body: block() };
    }
    if (is("while")) { at++; uses.add("while"); uses.add("loop"); const test = cond(); return { t: "while", line, cond: test, body: block() }; }
    if (py && is("print")) { at++; take("(", "( after print"); const args = list(")"); end(); uses.add("print"); return { t: "print", line, args }; }
    if (py && (is("console") || is("System"))) fail("In Python, printing is print(...).");
    if (java && is("System")) { at++; take("."); take("out"); take("."); take("println"); take("("); const args = [or()]; take(")"); end(); uses.add("print"); return { t: "print", line, args }; }
    if (js && is("console")) { at++; take("."); take("log"); take("("); const args = list(")"); end(); uses.add("print"); return { t: "print", line, args }; }
    const result = simple();
    end();
    return result;
  };
  const program: Stmt[] = [];
  while (peek().t !== "eof") program.push(stmt());
  return { program, uses };
}

// ---------- Walking the tree ----------
type V = { k: "int" | "float" | "str" | "bool" | "list"; v: any }; // eslint-disable-line @typescript-eslint/no-explicit-any
export type Preset = Record<string, number | string | boolean | { d: number } | (number | string)[]>;
const KIND = { int: "a whole number", float: "a decimal number", str: "text", bool: "a true/false value", list: "a list" };
const isNum = (v: V) => v.k === "int" || v.k === "float";
const number = (value: number, float: boolean): V => ({ k: float ? "float" : "int", v: value });
const tidy = (value: number) => Number(value.toPrecision(12));

function wrap(value: unknown): V {
  if (Array.isArray(value)) return { k: "list", v: value.map(wrap) };
  if (typeof value === "number") return number(value, !Number.isInteger(value));
  if (typeof value === "string") return { k: "str", v: value };
  if (typeof value === "boolean") return { k: "bool", v: value };
  return number((value as { d: number }).d, true);
}
const unwrap = (v: V): unknown => (v.k === "list" ? v.v.map(unwrap) : v.v);

export function show(lang: Lang, v: V, nested = false): string {
  if (v.k === "int") return String(v.v);
  if (v.k === "float") return lang === "js" || !Number.isInteger(v.v) ? String(tidy(v.v)) : v.v.toFixed(1);
  if (v.k === "str") return nested ? (lang === "python" ? `'${v.v}'` : `"${v.v}"`) : v.v;
  if (v.k === "bool") return lang === "python" ? (v.v ? "True" : "False") : String(v.v);
  return `[${v.v.map((item: V) => show(lang, item, true)).join(", ")}]`;
}

export type CodeRun = { ok: true; output: string[]; vars: Record<string, unknown>; types: Record<string, string>; uses: string[]; statements: number } | { ok: false; error: string };

export function runCode(lang: Lang, source: string, preset: Preset = {}): CodeRun {
  try {
    const { program, uses } = parse(lang, lex(lang, source));
    if (!program.length) return { ok: false, error: "Nothing to read yet." };
    const py = lang === "python", java = lang === "java", js = lang === "js";
    const env = new Map<string, { v: V; type?: string; fixed?: boolean }>();
    for (const [name, value] of Object.entries(preset)) {
      const v = wrap(value);
      env.set(name, { v, type: java ? ({ int: "int", float: "double", str: "String", bool: "boolean", list: "array" } as const)[v.k] : undefined, fixed: js });
    }
    const output: string[] = [];
    let steps = 0;
    const fail = (message: string, line: number): never => { throw new Problem(message, line); };
    const tick = (line: number) => { if (++steps > MAX_STEPS) fail("This ran for more than 2,000 steps and was stopped. Check that the loop's condition can become false.", line); };
    const truthy = (v: V, line: number): boolean => {
      if (v.k === "bool") return v.v;
      if (java) fail(`A Java condition must be true or false, but this is ${KIND[v.k]}.`, line);
      return isNum(v) ? v.v !== 0 : v.v.length > 0;
    };
    const binary = (op: string, a: V, b: V, line: number): V => {
      const both = isNum(a) && isNum(b);
      const float = a.k === "float" || b.k === "float";
      const made = (value: number, forced = float) => (js ? number(tidy(value), !Number.isInteger(tidy(value))) : number(forced ? tidy(value) : value, forced));
      if (op === "+") {
        if (both) return made(a.v + b.v);
        if (a.k === "str" && b.k === "str") return { k: "str", v: a.v + b.v };
        if (a.k === "str" || b.k === "str") {
          if (py) fail("Python cannot join text and a number with +. Wrap the number in str(...) first.", line);
          return { k: "str", v: show(lang, a) + show(lang, b) };
        }
        if (py && a.k === "list" && b.k === "list") return { k: "list", v: [...a.v, ...b.v] };
      }
      if (["-", "*", "/", "//", "%"].includes(op) && both) {
        if (op === "-") return made(a.v - b.v);
        if (op === "*") return made(a.v * b.v);
        if (b.v === 0) fail("Division by zero.", line);
        if (op === "/") return py ? made(a.v / b.v, true) : java && !float ? number(Math.trunc(a.v / b.v), false) : made(a.v / b.v);
        if (op === "//") return made(Math.floor(a.v / b.v));
        return made(py ? ((a.v % b.v) + b.v) % b.v : a.v % b.v);
      }
      if (["<", ">", "<=", ">="].includes(op) && (both || (!java && a.k === "str" && b.k === "str"))) {
        return { k: "bool", v: op === "<" ? a.v < b.v : op === ">" ? a.v > b.v : op === "<=" ? a.v <= b.v : a.v >= b.v };
      }
      if (op === "==" || op === "!=") {
        const comparable = both || (a.k === b.k && a.k !== "list");
        if (!comparable && java) fail(`Java cannot compare ${KIND[a.k]} with ${KIND[b.k]}.`, line);
        if (java && a.k === "str") fail('Compare Java text with .equals("..."), not ==.', line);
        const equal = comparable && a.v === b.v;
        return { k: "bool", v: op === "==" ? equal : !equal };
      }
      return fail(`${op} does not work between ${KIND[a.k]} and ${KIND[b.k]}.`, line);
    };
    const size = (v: V, line: number): number => (v.k === "list" || v.k === "str" ? v.v.length : fail(`Only a list or text has a length, but this is ${KIND[v.k]}.`, line));
    const value = (e: Expr): V => {
      switch (e.t) {
        case "num": return number(e.v, e.float);
        case "str": return { k: "str", v: e.v };
        case "bool": return { k: "bool", v: e.v };
        case "name": return (env.get(e.n) ?? fail(`${e.n} has not been given a value yet.`, e.line)).v;
        case "list": return { k: "list", v: e.items.map(value) };
        case "neg": { const v = value(e.e); return isNum(v) ? number(-v.v, v.k === "float") : fail("Only a number can be made negative.", e.line); }
        case "not": return { k: "bool", v: !truthy(value(e.e), e.line) };
        case "len": return number(size(value(e.e), e.line), false);
        case "equals": { const a = value(e.e), b = value(e.a); return a.k === "str" && b.k === "str" ? { k: "bool", v: a.v === b.v } : fail(".equals compares two pieces of text.", e.line); }
        case "index": {
          const target = value(e.e), i = value(e.i);
          const length = size(target, e.line);
          if (i.k !== "int") fail("A position must be a whole number.", e.line);
          const at = py && i.v < 0 ? length + i.v : i.v;
          if (at < 0 || at >= length) fail(length ? `Position ${i.v} does not exist. There are ${length} items, numbered 0 to ${length - 1}.` : `Position ${i.v} does not exist: the list is empty.`, e.line);
          return target.k === "str" ? { k: "str", v: target.v[at] } : target.v[at];
        }
        case "call": {
          const args = e.args.map(value);
          if (e.fn === "len" && args.length === 1) return number(size(args[0], e.line), false);
          if (e.fn === "str" && args.length === 1) return { k: "str", v: show(lang, args[0]) };
          if (e.fn === "int" && args.length === 1) {
            const n = isNum(args[0]) ? Math.trunc(args[0].v) : args[0].k === "str" && /^-?\d+$/.test(args[0].v.trim()) ? Number(args[0].v) : fail("int(...) needs a number or text made only of digits.", e.line);
            return number(n, false);
          }
          if (e.fn === "range" && (args.length === 1 || args.length === 2) && args.every(arg => arg.k === "int")) {
            const from = args.length === 2 ? args[0].v : 0, to = args[args.length - 1].v;
            if (to - from > 500) fail("range is limited to 500 numbers in this practice.", e.line);
            return { k: "list", v: Array.from({ length: Math.max(0, to - from) }, (_, i) => number(from + i, false)) };
          }
          return fail(`${e.fn}(...) was given the wrong kind or number of values.`, e.line);
        }
        case "bin": {
          if (e.op === "and" || e.op === "or") {
            const left = truthy(value(e.l), e.line);
            return { k: "bool", v: e.op === "and" ? left && truthy(value(e.r), e.line) : left || truthy(value(e.r), e.line) };
          }
          return binary(e.op, value(e.l), value(e.r), e.line);
        }
      }
    };
    const fit = (type: string | undefined, v: V, name: string, line: number): V => {
      if (!java || !type) return v;
      if (type === "double" && isNum(v)) return number(v.v, true);
      const want = { int: "int", String: "str", boolean: "bool", array: "list" }[type];
      if (v.k === want) return v;
      return fail(type === "int" && v.k === "float" ? `${name} is an int, and a decimal number cannot go into an int without losing its decimal part (incompatible types).` : `${name} is declared as ${type}, which cannot hold ${KIND[v.k]} (incompatible types).`, line);
    };
    const assign = (s: Extract<Stmt, { t: "set" }>) => {
      const before = env.get(s.name);
      let next = value(s.e);
      if (s.decl) {
        if (before) fail(java ? `${s.name} is already declared. Leave out the type to change its value.` : `${s.name} was already declared. Leave out ${s.decl} to change its value.`, s.line);
        env.set(s.name, { v: fit(java ? s.decl : undefined, next, s.name, s.line), type: java ? s.decl : undefined, fixed: s.decl === "const" });
        return;
      }
      if (s.op !== "=") next = binary(s.op[0], (before ?? fail(`${s.name} has not been given a value yet.`, s.line)).v, next, s.line);
      if (!before && !py) fail(java ? `${s.name} needs a type the first time, such as int ${s.name} = ...;` : `Declare ${s.name} first with let or const.`, s.line);
      if (before?.fixed) fail(`${s.name} is a const, so its value cannot be changed. Use let for a value that changes.`, s.line);
      env.set(s.name, { ...before, v: fit(before?.type, next, s.name, s.line) });
    };
    const run = (body: Stmt[]) => {
      for (const s of body) {
        tick(s.line);
        if (s.t === "set") assign(s);
        else if (s.t === "print") { if (output.length >= MAX_PRINTED) fail(`More than ${MAX_PRINTED} lines were printed, so it was stopped.`, s.line); output.push(s.args.map(arg => show(lang, value(arg))).join(" ")); }
        else if (s.t === "if") { const arm = s.arms.find(item => truthy(value(item.cond), s.line)); if (arm) run(arm.body); else if (s.other) run(s.other); }
        else if (s.t === "each") {
          const items = value(s.iter);
          if (items.k !== "list" && !(py && items.k === "str")) fail(`A loop needs a list to go through, but this is ${KIND[items.k]}.`, s.line);
          const sequence: V[] = items.k === "str" ? [...items.v].map(ch => ({ k: "str" as const, v: ch })) : [...items.v];
          for (const item of sequence) { tick(s.line); env.set(s.name, { v: item }); run(s.body); }
        } else if (s.t === "cfor") { run([s.init]); while (truthy(value(s.cond), s.line)) { tick(s.line); run(s.body); run([s.step]); } }
        else if (s.t === "while") { while (truthy(value(s.cond), s.line)) { tick(s.line); run(s.body); } }
        else { const target = (env.get(s.name) ?? fail(`${s.name} has not been given a value yet.`, s.line)).v; if (target.k !== "list") fail(`${s.name} is not a list, so nothing can be added to it.`, s.line); target.v.push(value(s.e)); }
      }
    };
    run(program);
    const vars: Record<string, unknown> = {}, kinds: Record<string, string> = {};
    env.forEach((entry, name) => { vars[name] = unwrap(entry.v); kinds[name] = entry.type ?? entry.v.k; });
    return { ok: true, output, vars, types: kinds, uses: [...uses], statements: program.length };
  } catch (error) {
    if (error instanceof Problem) return { ok: false, error: `Line ${error.line}: ${error.message}` };
    return { ok: false, error: "This could not be read. Simplify it and try again." };
  }
}

// Says only whether the text reads as a program. It never reports what the program prints.
export function readCode(lang: Lang, source: string): { state: "empty" | "partial" | "ready"; message: string } {
  if (!source.trim()) return { state: "empty", message: "Nothing typed yet." };
  try {
    const { program } = parse(lang, lex(lang, source));
    return program.length ? { state: "ready", message: `Reads as ${LANG_NAMES[lang]}: ${program.length} top-level statement${program.length === 1 ? "" : "s"}. Check to see what it does.` } : { state: "empty", message: "Nothing typed yet." };
  } catch (error) {
    return { state: "partial", message: error instanceof Problem ? `Line ${error.line}: ${error.message}` : "Not readable yet." };
  }
}
