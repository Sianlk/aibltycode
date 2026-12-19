// Two narrow SQL readers for practice: CREATE TABLE definitions (data types and keys) and
// single-table GROUP BY queries. Text is parsed into a model and compared with fixed made-up rows.
// Nothing is sent to or run by a database.
import type { Cell, Database } from "./practiceSql";

export const MAX_DDL = 500;
type Tok = { t: "id" | "num" | "str" | "op"; v: string };
function lex(text: string, max: number): Tok[] | string {
  if (text.length > max) return `Keep it under ${max} characters.`;
  if (/--|\/\*/.test(text)) return "Comments are not part of this practice.";
  const out: Tok[] = [];
  let at = 0;
  while (at < text.length) {
    const rest = text.slice(at);
    const space = /^\s+/.exec(rest);
    if (space) { at += space[0].length; continue; }
    const id = /^[A-Za-z_][A-Za-z0-9_]*/.exec(rest) ?? /^\[([A-Za-z_][A-Za-z0-9_]*)\]/.exec(rest);
    if (id) { out.push({ t: "id", v: id[1] ?? id[0] }); at += id[0].length; continue; }
    const num = /^[0-9]+(\.[0-9]+)?/.exec(rest);
    if (num) { out.push({ t: "num", v: num[0] }); at += num[0].length; continue; }
    const str = /^'([^'\n]*)'/.exec(rest);
    if (str) { out.push({ t: "str", v: str[1] }); at += str[0].length; continue; }
    const op = /^(<=|>=|<>|!=|[(),;*=<>.])/.exec(rest);
    if (!op) return `The character ${rest[0]} is not part of this practice.`;
    out.push({ t: "op", v: op[0] }); at += op[0].length;
  }
  return out;
}
class Stop extends Error {}
function cursor(toks: Tok[]) {
  let at = 0;
  const peek = () => toks[at];
  const is = (v: string) => !!toks[at] && toks[at].t !== "str" && toks[at].v.toUpperCase() === v;
  const fail = (message: string): never => { throw new Stop(message); };
  const found = () => (toks[at] ? `, but found ${toks[at].v}` : ", but the text ended");
  const take = (v: string) => { if (!is(v)) fail(`Expected ${v} here${found()}.`); at++; };
  const name = (what: string) => { if (!toks[at] || toks[at].t !== "id") fail(`Expected ${what} here${found()}.`); return toks[at++].v.toLowerCase(); };
  const skip = (v: string) => (is(v) ? (at++, true) : false);
  return { peek, is, fail, take, name, skip, done: () => at >= toks.length, next: () => toks[at++] };
}

// ---------- CREATE TABLE ----------
export type Column = { name: string; kind: "INT" | "VARCHAR" | "CHAR" | "DECIMAL" | "DATE" | "BOOL" | "FLOAT"; len?: number; scale?: number; notNull: boolean; ref?: { table: string; column: string } };
export type TableModel = { name: string; columns: Column[]; pk: string[] };
export type DdlRead = { ok: true; tables: TableModel[] } | { ok: false; error: string };
const KINDS: Record<string, Column["kind"]> = { INT: "INT", INTEGER: "INT", SMALLINT: "INT", BIGINT: "INT", VARCHAR: "VARCHAR", NVARCHAR: "VARCHAR", CHAR: "CHAR", NCHAR: "CHAR", DECIMAL: "DECIMAL", NUMERIC: "DECIMAL", DATE: "DATE", BIT: "BOOL", BOOLEAN: "BOOL", FLOAT: "FLOAT", REAL: "FLOAT" };

export function readDdl(text: string): DdlRead {
  const toks = lex(text, MAX_DDL);
  if (typeof toks === "string") return { ok: false, error: toks };
  if (!toks.length) return { ok: false, error: "Nothing typed yet." };
  const c = cursor(toks);
  const tables: TableModel[] = [];
  try {
    while (!c.done()) {
      if (!c.is("CREATE")) c.fail(`Only CREATE TABLE is read here, and it is never run against a database${c.peek() ? ` (found ${c.peek().v})` : ""}.`);
      c.take("CREATE"); c.take("TABLE");
      const table: TableModel = { name: c.name("a table name"), columns: [], pk: [] };
      if (tables.some(item => item.name === table.name)) c.fail(`${table.name} is defined twice.`);
      c.take("(");
      const reference = () => { const target = c.name("the table it points at"); c.take("("); const column = c.name("the column it points at"); c.take(")"); return { table: target, column }; };
      for (;;) {
        if (c.is("PRIMARY")) { c.take("PRIMARY"); c.take("KEY"); c.take("("); do table.pk.push(c.name("a column name")); while (c.skip(",")); c.take(")"); }
        else if (c.is("FOREIGN")) {
          c.take("FOREIGN"); c.take("KEY"); c.take("(");
          const own = c.name("a column name"); c.take(")"); c.take("REFERENCES");
          const column = table.columns.find(item => item.name === own) ?? c.fail(`FOREIGN KEY names ${own}, which is not a column defined above it.`);
          column.ref = reference();
        } else {
          const column: Column = { name: c.name("a column name"), kind: "INT", notNull: false };
          if (table.columns.some(item => item.name === column.name)) c.fail(`${column.name} appears twice in ${table.name}.`);
          const type = c.name(`a data type for ${column.name}`).toUpperCase();
          if (!KINDS[type]) c.fail(type === "TEXT" || type === "STRING" ? `${type} is not used here. For text choose VARCHAR(n) or CHAR(n) and say how long it may be.` : `${type} is not a data type in this practice. Use INT, VARCHAR(n), CHAR(n), DECIMAL(p,s), DATE or BIT.`);
          column.kind = KINDS[type];
          if (c.skip("(")) {
            const first = c.next();
            if (!first || first.t !== "num" || first.v.includes(".")) c.fail(`${type}( needs a whole number.`);
            column.len = Number(first.v);
            if (c.skip(",")) { const second = c.next(); if (!second || second.t !== "num" || second.v.includes(".")) c.fail("The second number in DECIMAL(p,s) must be whole."); column.scale = Number(second.v); }
            c.take(")");
            if (column.kind !== "DECIMAL" && column.scale !== undefined) c.fail(`${type} takes one number, its length.`);
            if (!["VARCHAR", "CHAR", "DECIMAL"].includes(column.kind)) c.fail(`${type} does not take a length in brackets.`);
          } else if (column.kind === "VARCHAR" || column.kind === "CHAR") c.fail(`${type} needs a maximum length in brackets, such as ${type}(40).`);
          if (column.kind === "DECIMAL") { column.len ??= 18; column.scale ??= 0; if (column.scale > column.len) c.fail("In DECIMAL(p,s) the digits after the point (s) cannot be more than the total digits (p)."); }
          for (;;) {
            if (c.skip("NOT")) { c.take("NULL"); column.notNull = true; }
            else if (c.skip("NULL") || c.skip("UNIQUE")) continue;
            else if (c.skip("PRIMARY")) { c.take("KEY"); table.pk.push(column.name); column.notNull = true; }
            else if (c.skip("REFERENCES")) column.ref = reference();
            else break;
          }
          table.columns.push(column);
        }
        if (c.skip(",")) continue;
        c.take(")");
        break;
      }
      for (const key of table.pk) if (!table.columns.some(item => item.name === key)) c.fail(`PRIMARY KEY names ${key}, which is not a column of ${table.name}.`);
      tables.push(table);
      if (!c.skip(";") && !c.done()) c.fail(`Expected ; before the next statement${c.peek() ? `, but found ${c.peek().v}` : ""}.`);
      if (tables.length > 3) c.fail("Up to three tables can be read at once.");
    }
  } catch (error) { if (error instanceof Stop) return { ok: false, error: error.message }; throw error; }
  return { ok: true, tables };
}
export const typeText = (column: Column) => (column.kind === "DECIMAL" ? `DECIMAL(${column.len},${column.scale})` : column.len !== undefined ? `${column.kind}(${column.len})` : column.kind === "BOOL" ? "BIT" : column.kind);

// Why a sample value would not be stored faithfully in this column, or null when it fits.
export function misfit(column: Column, value: Cell): string | null {
  const text = String(value);
  const quoted = typeof value === "string" ? `'${text}'` : text;
  if (column.kind === "VARCHAR" || column.kind === "CHAR") return text.length > column.len ? `${quoted} has ${text.length} characters, but ${column.name} holds at most ${column.len}` : null;
  if (column.kind === "INT") return typeof value === "number" && Number.isInteger(value) ? null : typeof value === "number" ? `${quoted} would lose its decimal part in a whole-number column` : /^\d+$/.test(text) && !text.startsWith("0") ? null : `${quoted} is not a plain whole number: stored as INT it would lose ${text.startsWith("0") ? "its leading zero" : "everything that is not a digit"}${/\s/.test(text) && text.startsWith("0") ? " and its space" : ""}`;
  if (column.kind === "DECIMAL") {
    if (typeof value !== "number") return `${quoted} is not a number`;
    const [whole, fraction = ""] = text.replace("-", "").split(".");
    if (fraction.length > column.scale) return `${quoted} has ${fraction.length} digits after the point, but ${typeText(column)} keeps ${column.scale}`;
    return whole.length > column.len - column.scale ? `${quoted} needs ${whole.length} digits before the point, but ${typeText(column)} leaves room for ${column.len - column.scale}` : null;
  }
  if (column.kind === "FLOAT") return typeof value === "number" ? null : `${quoted} is not a number`;
  if (column.kind === "DATE") return /^\d{4}-\d{2}-\d{2}$/.test(text) ? null : `${quoted} is not a date`;
  return typeof value === "boolean" ? null : `${quoted} is not a yes/no value`;
}

// ---------- GROUP BY ----------
export const MAX_GROUP = 300;
type Item = { column?: string; fn?: string; arg?: string; alias?: string; label: string };
export type GroupRun = { ok: true; columns: string[]; rows: Cell[][]; grouped: string[]; having: boolean; where: boolean; ordered: boolean; aliases: (string | undefined)[]; fns: (string | undefined)[] } | { ok: false; error: string };
const FNS = ["COUNT", "SUM", "AVG", "MIN", "MAX"];
const compare = (op: string, a: Cell, b: Cell) => (op === "=" ? a === b : op === "<>" || op === "!=" ? a !== b : op === "<" ? a < b : op === ">" ? a > b : op === "<=" ? a <= b : a >= b);

export function runGroup(database: Database, text: string): GroupRun {
  const toks = lex(text, MAX_GROUP);
  if (typeof toks === "string") return { ok: false, error: toks };
  if (!toks.length) return { ok: false, error: "Nothing typed yet." };
  const c = cursor(toks);
  try {
    if (!c.is("SELECT")) c.fail("Only a single SELECT is read here. Nothing in this practice can change data.");
    c.take("SELECT");
    const aggregate = (): Item | null => {
      const tok = c.peek();
      if (!tok || tok.t !== "id" || !FNS.includes(tok.v.toUpperCase())) return null;
      const fn = c.next().v.toUpperCase();
      c.take("(");
      const arg = c.skip("*") ? "*" : c.name("a column name");
      c.take(")");
      if (arg === "*" && fn !== "COUNT") c.fail(`${fn}(*) is not valid. ${fn} needs a column.`);
      return { fn, arg, label: `${fn}(${arg})` };
    };
    const items: Item[] = [];
    do {
      const item: Item = aggregate() ?? (() => { const column = c.name("a column or a function such as COUNT(*)"); return { column, label: column }; })();
      if (c.skip("AS")) item.alias = c.name("a name after AS");
      else if (c.peek()?.t === "id" && !c.is("FROM")) item.alias = c.name("a name");
      items.push(item);
    } while (c.skip(","));
    c.take("FROM");
    const tableName = c.name("a table name");
    const table = Object.prototype.hasOwnProperty.call(database, tableName) ? database[tableName] : c.fail(`There is no table called ${tableName}. Tables here: ${Object.keys(database).join(", ")}.`);
    const col = (name: string) => { const at = table.columns.indexOf(name); return at < 0 ? c.fail(`${tableName} has no column called ${name}. Columns: ${table.columns.join(", ")}.`) : at; };
    const literal = (): Cell => { const tok = c.next(); if (!tok || (tok.t !== "num" && tok.t !== "str")) c.fail("Expected a number or 'text in single quotes' to compare with."); return tok.t === "num" ? Number(tok.v) : tok.v; };
    const operator = () => { const tok = c.next(); if (!tok || !["=", "<>", "!=", "<", ">", "<=", ">="].includes(tok.v)) c.fail("Expected a comparison such as =, > or <=."); return tok.v; };
    let rows = table.rows;
    let where = false;
    if (c.skip("WHERE")) {
      if (aggregate()) c.fail("WHERE filters single rows before grouping, so it cannot use COUNT, SUM or other group functions. Filter groups with HAVING.");
      const at = col(c.name("a column name")), op = operator(), value = literal();
      rows = rows.filter(row => compare(op, row[at], value)); where = true;
    }
    const grouped: string[] = [];
    if (c.skip("GROUP")) { c.take("BY"); do { const name = c.name("a column name"); col(name); grouped.push(name); } while (c.skip(",")); }
    for (const item of items) {
      if (item.column !== undefined) { col(item.column); if (!grouped.includes(item.column)) c.fail(items.some(other => other.fn) || grouped.length ? `${item.column} is not in GROUP BY and not inside a function, so the database cannot choose one ${item.column} for each group.` : "This practice reads grouped queries. Add a function such as COUNT(*) and a GROUP BY."); }
      else if (item.arg !== "*") col(item.arg);
    }
    const buckets = new Map<string, Cell[][]>();
    for (const row of rows) { const key = JSON.stringify(grouped.map(name => row[col(name)])); buckets.set(key, [...(buckets.get(key) ?? []), row]); }
    if (!grouped.length) buckets.set("all", rows);
    const measure = (item: Item, group: Cell[][]): Cell => {
      if (item.arg === "*") return group.length;
      const values = group.map(row => row[col(item.arg)]);
      if (item.fn === "COUNT") return values.length;
      if (item.fn === "MIN" || item.fn === "MAX") return values.reduce((a, b) => ((item.fn === "MIN" ? b < a : b > a) ? b : a));
      if (values.some(value => typeof value !== "number")) c.fail(`${item.fn} needs a column of numbers, and ${item.arg} is not one.`);
      const sum = (values as number[]).reduce((a, b) => a + b, 0);
      return item.fn === "SUM" ? sum : Number((sum / values.length).toFixed(2));
    };
    let groups = [...buckets.values()];
    let having = false;
    if (c.skip("HAVING")) {
      const item = aggregate() ?? c.fail("HAVING compares a group function, such as HAVING COUNT(*) > 1.");
      if (item.arg !== "*") col(item.arg);
      const op = operator(), value = literal();
      groups = groups.filter(group => compare(op, measure(item, group), value)); having = true;
    }
    let result = groups.map(group => items.map(item => (item.column !== undefined ? group[0][col(item.column)] : measure(item, group))));
    let ordered = false;
    if (c.skip("ORDER")) {
      c.take("BY");
      const keys: { at: number; desc: boolean }[] = [];
      do {
        const item = aggregate();
        const name = item ? item.label : c.name("a column, a function or a name you gave with AS");
        const at = items.findIndex(entry => entry.alias === name || entry.label === name || entry.column === name);
        if (at < 0) c.fail(`ORDER BY ${name} is not one of the columns this query shows.`);
        const desc = c.skip("DESC"); if (!desc) c.skip("ASC");
        keys.push({ at, desc });
      } while (c.skip(","));
      result = result.map((row, index) => ({ row, index })).sort((a, b) => { for (const key of keys) { const x = a.row[key.at], y = b.row[key.at]; if (x !== y) return (x < y ? -1 : 1) * (key.desc ? -1 : 1); } return a.index - b.index; }).map(entry => entry.row);
      ordered = true;
    }
    c.skip(";");
    if (!c.done()) c.fail(`Unexpected ${c.peek().v}. This practice reads SELECT … FROM … WHERE … GROUP BY … HAVING … ORDER BY, in that order.`);
    return { ok: true, columns: items.map(item => item.alias ?? item.label), rows: result, grouped, having, where, ordered, aliases: items.map(item => item.alias), fns: items.map(item => item.fn) };
  } catch (error) { if (error instanceof Stop) return { ok: false, error: error.message }; throw error; }
}
