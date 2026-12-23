// Narrow window-function reader for the leaderboard mission. It parses one SELECT
// shape into a small model and computes RANK / ROW_NUMBER over fixed in-memory
// rows. Learner text is never executed, sent anywhere or used to change the rows.
import type { Cell, Database } from "./practiceSql";

export const MAX_WINDOW_QUERY = 300;
export type WindowKey = { column: number; desc: boolean };
export type WindowFn = { kind: "rank" | "row_number"; partition: number[]; order: WindowKey[]; label: string; values: number[]; tied: boolean };
export type WindowItem = { kind: "column"; column: number; label: string } | WindowFn;
export type WindowResult =
  | { ok: true; table: string; items: WindowItem[]; columns: string[]; rows: Cell[][]; order: number[]; outerKeys: number; stable: boolean }
  | { ok: false; error: string };

export const WINDOW_SUPPORT = "This sandbox reads one SELECT with column names, RANK() and ROW_NUMBER() using OVER (PARTITION BY … ORDER BY …), FROM one table, and a final ORDER BY.";
const WRITE_WORDS = ["insert", "update", "delete", "drop", "alter", "create", "truncate", "grant", "revoke", "merge", "replace", "exec", "execute", "call", "copy", "attach", "pragma", "into", "declare", "set", "use", "go"];
const UNSUPPORTED = ["where", "join", "inner", "left", "right", "cross", "group", "having", "limit", "offset", "fetch", "union", "top", "distinct", "with", "case", "rows", "range"];
const STRUCTURE = ["select", "from", "over", "partition", "order", "by", "as", "asc", "desc"];

type Token = { text: string; word: string; name: string; quoted: boolean };
type Ref = string[];
type RawKey = { ref: Ref; desc: boolean };
type RawItem = { kind: "column"; ref: Ref; alias?: string } | { kind: "rank" | "row_number"; partition: Ref[]; order: RawKey[]; alias?: string };
type Raw = { items: RawItem[]; table: string; tableAlias?: string; outer: RawKey[] };
class Stop extends Error {}
const stop = (message: string): never => { throw new Stop(message); };

function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  const pattern = /[ \t\r\n]*(?:\[([A-Za-z_][A-Za-z0-9_]*)\]|([A-Za-z_][A-Za-z0-9_]*)|([(),.;*]))/y;
  let position = 0;
  while (position < text.length) {
    if (/^[ \t\r\n]*$/.test(text.slice(position))) break;
    pattern.lastIndex = position;
    const match = pattern.exec(text);
    if (!match) {
      const bad = text.slice(position).replace(/^[ \t\r\n]+/, "")[0] ?? "";
      if (bad === "'" || bad === '"') stop("Quoted text is not needed here. Use plain column names, or [square brackets].");
      if (/\d/.test(bad)) stop("Numbers are not part of this practice grammar. Name the columns instead.");
      stop(`"${bad}" is not allowed here. ${WINDOW_SUPPORT}`);
    }
    const name = match[1] ?? match[2] ?? match[3];
    tokens.push({ text: match[1] ? `[${match[1]}]` : name, word: name.toLowerCase(), name, quoted: !!match[1] });
    position = pattern.lastIndex;
  }
  return tokens;
}

function parse(tokens: Token[], database: Database): Raw {
  let i = 0;
  const at = () => tokens[i];
  const is = (word: string) => !!at() && !at().quoted && at().word === word;
  const sym = (symbol: string) => !!at() && at().text === symbol;
  const shown = () => (at() ? `"${at().text}"` : "the end of the query");
  const isName = () => !!at() && /^[A-Za-z_[]/.test(at().text) && (at().quoted || !STRUCTURE.includes(at().word));
  const take = (what: string) => { if (!isName()) stop(`Expected ${what}, but found ${shown()}.`); return tokens[i++]; };
  const ref = (what: string): Ref => {
    const parts = [take(what).word];
    while (sym(".")) { i++; parts.push(take("a name after the dot").word); }
    if (parts.length > 3) stop("That name has too many dots. Write column, table.column or dbo.table.column.");
    return parts;
  };
  const by = (clause: string) => { i++; if (!is("by")) stop(`Write ${clause} BY, then a column. Found ${shown()}.`); i++; };
  const keys = (what: string): RawKey[] => {
    const list: RawKey[] = [];
    for (;;) {
      const item: RawKey = { ref: ref(what), desc: false };
      if (is("desc")) { item.desc = true; i++; } else if (is("asc")) i++;
      list.push(item);
      if (sym(",")) { i++; continue; }
      return list;
    }
  };
  const alias = (): string | undefined => {
    if (is("as")) { i++; return take("an alias after AS").name; }
    return isName() ? take("an alias").name : undefined;
  };

  if (!is("select")) stop("Start with SELECT: this practice table is read-only.");
  i++;
  const items: RawItem[] = [];
  for (;;) {
    if (sym("*")) stop("List the columns by name instead of *.");
    const next = tokens[i + 1];
    if (at() && !at().quoted && next?.text === "(") {
      const kind = at().word;
      const label = kind.toUpperCase();
      if (kind !== "rank" && kind !== "row_number") stop(`${label}() is not modelled here. Only RANK() and ROW_NUMBER() are.`);
      i += 2;
      if (!sym(")")) stop(`${label}() takes nothing inside its brackets. Found ${shown()}.`);
      i++;
      if (!is("over")) stop(`After ${label}() write OVER ( … ): a ranking function needs a window. Found ${shown()}.`);
      i++;
      if (!sym("(")) stop(`OVER needs brackets, as in OVER (ORDER BY …). Found ${shown()}.`);
      i++;
      const partition: Ref[] = [];
      if (is("partition")) {
        by("PARTITION");
        for (;;) { partition.push(ref("a column to partition by")); if (sym(",")) { i++; continue; } break; }
      }
      if (!is("order")) stop(sym(")") ? `${label} needs ORDER BY inside OVER ( … ). Without it there is nothing to number by.` : `Inside OVER ( … ) write ORDER BY and a column. Found ${shown()}.`);
      by("ORDER");
      const order = keys("a column to order by");
      if (is("partition")) stop("PARTITION BY goes before ORDER BY inside OVER ( … ).");
      if (!sym(")")) stop(`Close the window with ")" after its ORDER BY. Found ${shown()}.`);
      i++;
      items.push({ kind: kind as "rank" | "row_number", partition, order, alias: alias() });
    } else {
      items.push({ kind: "column", ref: ref("a column name, RANK() or ROW_NUMBER()"), alias: alias() });
    }
    if (sym(",")) { i++; continue; }
    break;
  }
  if (!is("from")) stop(`Expected a comma or FROM after the selected columns, but found ${shown()}.`);
  i++;
  const names = ref("a table name");
  const table = names[names.length - 1];
  const available = Object.keys(database).join(", ");
  if (names.length > 2 || (names.length === 2 && names[0] !== "dbo") || !Object.prototype.hasOwnProperty.call(database, table)) stop(`Unknown table. Available: ${available}.`);
  const tableAlias = alias()?.toLowerCase();
  let outer: RawKey[] = [];
  if (is("order")) { by("ORDER"); outer = keys("a column to order by"); }
  if (i < tokens.length) stop(`${shown()} is not supported here. ${WINDOW_SUPPORT}`);
  return { items, table, tableAlias, outer };
}

function evaluate(database: Database, raw: Raw): WindowResult {
  const { columns, rows } = database[raw.table];
  const column = (parts: Ref): number => {
    const owner = parts.slice(0, -1);
    const name = parts[parts.length - 1];
    const owned = owner.length === 0 || (owner.length === 1 && (owner[0] === raw.table || owner[0] === raw.tableAlias)) || (owner.length === 2 && owner[0] === "dbo" && owner[1] === raw.table);
    if (!owned) stop(`"${owner.join(".")}" is not this query's table. Use ${raw.tableAlias ? `${raw.tableAlias} or ` : ""}${raw.table}.`);
    const found = columns.indexOf(name);
    if (found < 0) stop(`Unknown column ${name}. Columns: ${columns.join(", ")}.`);
    return found;
  };
  const sort = (a: Cell, b: Cell) => {
    const x = typeof a === "string" ? a.toLowerCase() : a;
    const y = typeof b === "string" ? b.toLowerCase() : b;
    return x < y ? -1 : x > y ? 1 : 0;
  };
  const all = rows.map((_, n) => n);
  const items: WindowItem[] = raw.items.map(item => {
    if (item.kind === "column") { const found = column(item.ref); return { kind: "column", column: found, label: item.alias ?? columns[found] }; }
    const partition = item.partition.map(column);
    const order = item.order.map(key => ({ column: column(key.ref), desc: key.desc }));
    const compare = (a: number, b: number) => { for (const key of order) { const c = sort(rows[a][key.column], rows[b][key.column]); if (c) return key.desc ? -c : c; } return 0; };
    let tied = false;
    const values = all.map(n => {
      const peers = all.filter(m => partition.every(c => rows[m][c] === rows[n][c]));
      const level = peers.filter(m => m !== n && compare(m, n) === 0);
      if (level.length) tied = true;
      const before = peers.filter(m => compare(m, n) < 0).length;
      // Tied rows under ROW_NUMBER have no guaranteed order; source order is used here and "tied" reports it.
      return item.kind === "rank" ? before + 1 : before + 1 + level.filter(m => m < n).length;
    });
    return { kind: item.kind, partition, order, label: item.alias ?? "(no column name)", values, tied };
  });
  const value = (item: WindowItem, n: number): Cell => (item.kind === "column" ? rows[n][item.column] : item.values[n]);
  // A final ORDER BY may name a select alias or a table column, as in T-SQL.
  const outer = raw.outer.map(key => {
    const named = key.ref.length === 1 ? raw.items.findIndex(item => item.alias?.toLowerCase() === key.ref[0]) : -1;
    if (named >= 0) return { read: (n: number) => value(items[named], n), desc: key.desc };
    const found = column(key.ref);
    return { read: (n: number) => rows[n][found], desc: key.desc };
  });
  const compareOuter = (a: number, b: number) => { for (const key of outer) { const c = sort(key.read(a), key.read(b)); if (c) return key.desc ? -c : c; } return 0; };
  const order = [...all].sort((a, b) => compareOuter(a, b) || a - b);
  const stable = outer.length > 0 && order.every((n, at) => at === 0 || compareOuter(order[at - 1], n) !== 0);
  return { ok: true, table: raw.table, items, columns: items.map(item => item.label), rows: order.map(n => items.map(item => value(item, n))), order, outerKeys: outer.length, stable };
}

export function runWindowQuery(database: Database, input: string): WindowResult {
  const fail = (error: string): WindowResult => ({ ok: false, error });
  if (typeof input !== "string" || !input.trim()) return fail("Start with SELECT.");
  if (input.length > MAX_WINDOW_QUERY) return fail(`Keep the query under ${MAX_WINDOW_QUERY} characters.`);
  if (/--|\/\*/.test(input)) return fail("Comments are not supported here. Remove -- and /* */.");
  try {
    const tokens = tokenize(input);
    const end = tokens.findIndex(token => token.text === ";");
    if (end >= 0 && end !== tokens.length - 1) return fail("One statement only: a semicolon may only end the query.");
    if (end >= 0) tokens.pop();
    const blocked = tokens.find(token => !token.quoted && WRITE_WORDS.includes(token.word));
    if (blocked) return fail(`This practice table is read-only, so ${blocked.word.toUpperCase()} is not available. Use SELECT.`);
    const extra = tokens.find(token => !token.quoted && UNSUPPORTED.includes(token.word));
    if (extra) return fail(`${extra.word.toUpperCase()} is not supported here. ${WINDOW_SUPPORT}`);
    return evaluate(database, parse(tokens, database));
  } catch (error) {
    if (error instanceof Stop) return fail(error.message);
    return fail("That query could not be read. Check its brackets and commas.");
  }
}

// Live reading for the editor: says how far the reader got, never whether the answer is right.
export type Draft = { state: "empty" | "partial" | "ready"; message: string; result: WindowResult | null };
export function readDraft(database: Database, input: string): Draft {
  if (!input.trim()) return { state: "empty", message: "Nothing typed yet. A query starts with SELECT.", result: null };
  const result = runWindowQuery(database, input);
  if (result.ok === false) return { state: "partial", message: `Not a complete query yet. ${result.error}`, result };
  const windows = result.items.filter(item => item.kind !== "column").length;
  return { state: "ready", message: `Complete query: ${result.items.length} column${result.items.length === 1 ? "" : "s"} from ${result.table}, ${windows} window function${windows === 1 ? "" : "s"}, ${result.outerKeys ? "with a final ORDER BY" : "no final ORDER BY"}.`, result };
}
