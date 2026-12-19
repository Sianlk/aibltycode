// Narrow top-N reader for one review challenge only. It reads a numbered SELECT that
// sits inside a derived table or a WITH query, one outer filter and a final ORDER BY,
// then works the answer out over fixed in-memory rows. Learner text is never executed
// or sent anywhere. The inner SELECT is read by the existing window reader, unchanged.
import type { Cell, Database } from "./practiceSql";
import { runWindowQuery, type WindowFn, type WindowItem } from "./practiceWindowSql";

export const MAX_TOPN_QUERY = 400;
export const TOPN_SUPPORT = "This sandbox reads a numbered SELECT inside a derived table, ( SELECT … ) AS name, or a WITH query, then one outer WHERE comparing a column with a whole number, and a final ORDER BY.";
export type TopNFilter = { item: WindowItem; label: string; text: string };
export type TopNResult =
  | { ok: true; form: "derived" | "cte"; columns: string[]; rows: Cell[][]; kept: number[]; shown: WindowItem[]; filter: TopNFilter | null; orderItems: WindowItem[]; outerKeys: number; stable: boolean; inner: WindowItem[] }
  | { ok: false; error: string };

const WRITE_WORDS = ["insert", "update", "delete", "drop", "alter", "create", "truncate", "grant", "revoke", "merge", "replace", "exec", "execute", "call", "copy", "attach", "pragma", "into", "declare", "set", "use", "go"];
const LIMIT_WORDS = ["top", "fetch", "limit", "offset", "rownum", "qualify"];
const UNSUPPORTED = ["join", "inner", "left", "right", "cross", "group", "having", "union", "distinct", "case", "rows", "range", "or", "not", "in", "exists", "like", "is", "null"];
const STRUCTURE = ["select", "from", "where", "order", "by", "as", "asc", "desc", "with", "between", "and", "over", "partition"];
const OPS: Record<string, (a: number, b: number) => boolean> = { "<=": (a, b) => a <= b, "<": (a, b) => a < b, ">=": (a, b) => a >= b, ">": (a, b) => a > b, "=": (a, b) => a === b, "<>": (a, b) => a !== b, "!=": (a, b) => a !== b };
const FLIP: Record<string, string> = { "<=": ">=", "<": ">", ">=": "<=", ">": "<", "=": "=", "<>": "<>", "!=": "!=" };

type Token = { text: string; word: string; kind: "name" | "quoted" | "number" | "op" | "symbol" };
type Ref = string[];
type Key = { ref: Ref; desc: boolean };
type Where = { ref: Ref; test: (value: number) => boolean; text: string };
type Model = { form: "derived" | "cte"; inner: string; owners: string[]; items: { ref: Ref; alias?: string }[]; where: Where | null; order: Key[] };
class Stop extends Error {}
const stop = (message: string): never => { throw new Stop(message); };

function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  const pattern = /[ \t\r\n]*(?:\[([A-Za-z_][A-Za-z0-9_]*)\]|([A-Za-z_][A-Za-z0-9_]*)|(\d{1,4})(?![A-Za-z0-9_.])|(<=|>=|<>|!=|<|>|=)|([(),.;*]))/y;
  let position = 0;
  while (position < text.length) {
    if (/^[ \t\r\n]*$/.test(text.slice(position))) break;
    pattern.lastIndex = position;
    const match = pattern.exec(text);
    if (!match) {
      const bad = text.slice(position).replace(/^[ \t\r\n]+/, "")[0] ?? "";
      if (bad === "'" || bad === '"') stop("Quoted text is not needed here. Use plain column names, or [square brackets].");
      if (/\d/.test(bad)) stop("Use a small whole number, such as 3, with nothing attached to it.");
      stop(`"${bad}" is not allowed here. ${TOPN_SUPPORT}`);
    }
    if (match[1]) tokens.push({ text: `[${match[1]}]`, word: match[1].toLowerCase(), kind: "quoted" });
    else if (match[2]) tokens.push({ text: match[2], word: match[2].toLowerCase(), kind: "name" });
    else if (match[3]) tokens.push({ text: match[3], word: match[3], kind: "number" });
    else if (match[4]) tokens.push({ text: match[4], word: match[4], kind: "op" });
    else tokens.push({ text: match[5], word: match[5], kind: "symbol" });
    position = pattern.lastIndex;
  }
  return tokens;
}

// Rebuilds the bracketed SELECT as text for the window reader. Only tokens this file accepted can appear in it.
const join = (tokens: Token[]) => tokens.map(token => token.text).join(" ").replace(/ ([,.)])/g, "$1").replace(/([.(]) /g, "$1");

function parse(tokens: Token[]): Model {
  let i = 0;
  const at = () => tokens[i];
  const is = (word: string) => !!at() && at().kind === "name" && at().word === word;
  const sym = (symbol: string) => !!at() && at().kind === "symbol" && at().text === symbol;
  const shown = () => (at() ? `"${at().text}"` : "the end of the query");
  const isName = () => !!at() && (at().kind === "quoted" || (at().kind === "name" && !STRUCTURE.includes(at().word)));
  const take = (what: string) => { if (!isName()) stop(`Expected ${what}, but found ${shown()}.`); return tokens[i++].word; };
  const ref = (what: string): Ref => {
    const parts = [take(what)];
    if (sym(".")) { i++; parts.push(take("a column name after the dot")); }
    if (sym(".")) stop("That name has too many dots. Write column or name.column.");
    return parts;
  };
  const alias = (): string | undefined => {
    if (is("as")) { i++; return take("a name after AS"); }
    return isName() ? take("a name") : undefined;
  };
  const whole = (): number => { if (at()?.kind !== "number") stop(`Expected a whole number, but found ${shown()}.`); return Number(tokens[i++].text); };
  const bracketed = (): string => {
    if (!sym("(")) stop(`Expected "(" to open the numbered SELECT, but found ${shown()}.`);
    const start = ++i;
    for (let depth = 1; i < tokens.length; i++) {
      if (sym("(")) depth++;
      else if (sym(")") && --depth === 0) { const inside = tokens.slice(start, i); i++; if (!inside.length) stop("The brackets are empty. Put the numbered SELECT inside them."); return join(inside); }
    }
    return stop('A bracket is still open. Close the numbered SELECT with ")".');
  };

  let form: Model["form"] = "derived";
  let inner = "";
  let cte = "";
  if (is("with")) {
    i++; form = "cte"; cte = take("a name for the WITH query");
    if (sym("(")) stop("A column list after the WITH name is not supported here. Name the columns inside the SELECT instead.");
    if (!is("as")) stop(`After WITH ${cte} write AS ( … ). Found ${shown()}.`);
    i++; inner = bracketed();
    if (sym(",")) stop("One WITH query only.");
  }
  if (!is("select")) stop(form === "cte" ? `After the WITH query, write the outer SELECT. Found ${shown()}.` : "Start with SELECT or WITH: this practice table is read-only.");
  i++;
  const items: Model["items"] = [];
  for (;;) {
    if (sym("*")) stop("List the columns by name instead of *.");
    if (at()?.kind === "name" && tokens[i + 1]?.text === "(") stop(`${at().text.toUpperCase()}() is worked out in this SELECT, so its number cannot be filtered at the same level: WHERE runs before window functions are numbered. Put the numbered SELECT inside a derived table or a WITH query and filter outside it.`);
    items.push({ ref: ref("a column name"), alias: alias() });
    if (sym(",")) { i++; continue; }
    break;
  }
  if (!is("from")) stop(`Expected a comma or FROM after the selected columns, but found ${shown()}.`);
  i++;
  const owners: string[] = [];
  if (form === "cte") {
    const name = take("the WITH query's name");
    if (name !== cte) stop(`The outer SELECT must read FROM ${cte}, the WITH query you defined.`);
    owners.push(cte);
    const second = alias();
    if (second) owners.push(second);
  } else if (sym("(")) {
    inner = bracketed();
    const name = alias();
    if (!name) stop(`SQL Server needs a name for a derived table: write ) AS ranked, then the WHERE. Found ${shown()}.`);
    owners.push(name);
  } else {
    stop("A row number cannot be filtered in the SELECT that creates it, because WHERE runs before window functions are numbered. Read FROM a derived table, ( SELECT … ) AS name, or use WITH name AS ( … ), and filter outside it.");
  }
  let where: Where | null = null;
  if (is("where")) {
    i++;
    if (at()?.kind === "name" && tokens[i + 1]?.text === "(") stop("A window function cannot be written inside WHERE. Number the rows inside the derived table or WITH query, give the number a name, and compare that name here.");
    if (at()?.kind === "number") {
      const number = whole();
      if (at()?.kind !== "op") stop(`Expected a comparison such as <= after ${number}, but found ${shown()}.`);
      const op = FLIP[tokens[i++].text];
      const column = ref("a column name");
      where = { ref: column, test: value => OPS[op](value, number), text: `${column.join(".")} ${op} ${number}` };
    } else {
      const column = ref("a column to filter on");
      if (is("between")) {
        i++; const low = whole();
        if (!is("and")) stop(`BETWEEN needs AND and a second number. Found ${shown()}.`);
        i++; const high = whole();
        where = { ref: column, test: value => value >= low && value <= high, text: `${column.join(".")} BETWEEN ${low} AND ${high}` };
      } else {
        if (at()?.kind !== "op") stop(`Expected a comparison such as <= after ${column.join(".")}, but found ${shown()}.`);
        const op = tokens[i++].text;
        const number = whole();
        where = { ref: column, test: value => OPS[op](value, number), text: `${column.join(".")} ${op} ${number}` };
      }
    }
    if (is("and")) stop("One condition only in WHERE here. Compare the numbered column with one whole number.");
  }
  const order: Key[] = [];
  if (is("order")) {
    i++;
    if (!is("by")) stop(`Write ORDER BY, then a column. Found ${shown()}.`);
    i++;
    for (;;) {
      const key: Key = { ref: ref("a column to order by"), desc: false };
      if (is("desc")) { key.desc = true; i++; } else if (is("asc")) i++;
      order.push(key);
      if (sym(",")) { i++; continue; }
      break;
    }
  }
  if (is("where")) stop("WHERE goes before the final ORDER BY.");
  if (i < tokens.length) stop(`${shown()} is not supported here. ${TOPN_SUPPORT}`);
  return { form, inner, owners, items, where, order };
}

const sort = (a: Cell, b: Cell) => {
  const x = typeof a === "string" ? a.toLowerCase() : a;
  const y = typeof b === "string" ? b.toLowerCase() : b;
  return x < y ? -1 : x > y ? 1 : 0;
};

function evaluate(database: Database, model: Model): TopNResult {
  const inner = runWindowQuery(database, model.inner);
  if (inner.ok === false) return { ok: false, error: `Inside the brackets: ${inner.error}` };
  if (inner.outerKeys > 0) stop("ORDER BY inside a derived table or WITH query is not allowed in SQL Server, and it would not fix the display order anyway. Move it to the very end of the outer query.");
  if (inner.items.some(item => item.kind !== "column" && item.label === "(no column name)")) stop("Give the window function a name with AS, for example AS rn, so the outer query can filter on it.");
  const source = database[inner.table].rows;
  const labels = inner.items.map(item => item.label.toLowerCase());
  const value = (item: WindowItem, n: number): Cell => (item.kind === "column" ? source[n][item.column] : item.values[n]);
  const find = (parts: Ref): WindowItem => {
    if (parts.length === 2 && !model.owners.includes(parts[0])) stop(`"${parts[0]}" is not a name in the outer query. Use ${model.owners.join(" or ")}.`);
    const found = labels.indexOf(parts[parts.length - 1]);
    if (found < 0) stop(`Unknown column ${parts[parts.length - 1]}. The numbered SELECT provides: ${inner.items.map(item => item.label).join(", ")}.`);
    return inner.items[found];
  };
  const shown = model.items.map(item => find(item.ref));
  let filter: TopNFilter | null = null;
  let kept = source.map((_, n) => n);
  if (model.where) {
    const item = find(model.where.ref);
    if (kept.some(n => typeof value(item, n) !== "number")) stop(`${item.label} is not a number, so it cannot be compared with one.`);
    filter = { item, label: item.label, text: model.where.text };
    kept = kept.filter(n => model.where.test(value(item, n) as number));
  }
  // A final ORDER BY may name an outer alias or any column of the numbered SELECT, as in T-SQL.
  const orderItems = model.order.map(key => {
    const named = key.ref.length === 1 ? model.items.findIndex(item => item.alias === key.ref[0]) : -1;
    return named >= 0 ? shown[named] : find(key.ref);
  });
  const compare = (a: number, b: number) => { for (let k = 0; k < orderItems.length; k++) { const c = sort(value(orderItems[k], a), value(orderItems[k], b)); if (c) return model.order[k].desc ? -c : c; } return 0; };
  kept = [...kept].sort((a, b) => compare(a, b) || a - b);
  const stable = orderItems.length > 0 && kept.every((n, at) => at === 0 || compare(kept[at - 1], n) !== 0);
  return { ok: true, form: model.form, columns: model.items.map((item, at) => item.alias ?? shown[at].label), rows: kept.map(n => shown.map(item => value(item, n))), kept, shown, filter, orderItems, outerKeys: orderItems.length, stable, inner: inner.items };
}

export function runTopNQuery(database: Database, input: string): TopNResult {
  const fail = (error: string): TopNResult => ({ ok: false, error });
  if (typeof input !== "string" || !input.trim()) return fail("Start with SELECT or WITH.");
  if (input.length > MAX_TOPN_QUERY) return fail(`Keep the query under ${MAX_TOPN_QUERY} characters.`);
  if (/--|\/\*/.test(input)) return fail("Comments are not supported here. Remove -- and /* */.");
  try {
    const tokens = tokenize(input);
    const end = tokens.findIndex(token => token.text === ";");
    if (end >= 0 && end !== tokens.length - 1) return fail("One statement only: a semicolon may only end the query.");
    if (end >= 0) tokens.pop();
    const plain = tokens.filter(token => token.kind === "name");
    const blocked = plain.find(token => WRITE_WORDS.includes(token.word));
    if (blocked) return fail(`This practice table is read-only, so ${blocked.word.toUpperCase()} is not available. Use SELECT.`);
    const limit = plain.find(token => LIMIT_WORDS.includes(token.word));
    if (limit) return fail(`${limit.word.toUpperCase()} is a row-limiting shortcut that differs between database products, so it is not read here. Practise the shared shape: number the rows with a window function inside, then filter that number outside.`);
    const extra = plain.find(token => UNSUPPORTED.includes(token.word));
    if (extra) return fail(`${extra.word.toUpperCase()} is not supported here. ${TOPN_SUPPORT}`);
    return evaluate(database, parse(tokens));
  } catch (error) {
    if (error instanceof Stop) return fail(error.message);
    return fail("That query could not be read. Check its brackets and commas.");
  }
}

// Live reading for the editor: says how far the reader got, never what the query returns or whether it is right.
export function readTopNDraft(database: Database, input: string): { state: "empty" | "partial" | "ready"; message: string } {
  if (!input.trim()) return { state: "empty", message: "Nothing typed yet. A query starts with SELECT or WITH." };
  const result = runTopNQuery(database, input);
  if (result.ok === false) return { state: "partial", message: `Not a complete query yet. ${result.error}` };
  const windows = result.inner.filter(item => item.kind !== "column").length;
  return { state: "ready", message: `Complete query: a numbered SELECT inside a ${result.form === "cte" ? "WITH query" : "derived table"} with ${windows} window function${windows === 1 ? "" : "s"}, ${result.filter ? "an outer WHERE" : "no outer WHERE"} and ${result.outerKeys ? "a final ORDER BY" : "no final ORDER BY"}.` };
}
export type { WindowFn };
