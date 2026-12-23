// Read-only SQL practice engine. It parses a small SELECT subset and filters
// in-memory synthetic rows. Nothing is executed, sent anywhere or written.
export type Cell = string | number | boolean;
export type Table = { columns: string[]; rows: Cell[][] };
export type Database = Record<string, Table>;
export type QueryResult = { ok: true; columns: string[]; resolved: string[]; rows: Cell[][]; ordered: boolean } | { ok: false; error: string };

export const MAX_QUERY_LENGTH = 300;
const WRITE_WORDS = ["insert", "update", "delete", "drop", "alter", "create", "truncate", "grant", "revoke", "merge", "replace", "exec", "call", "copy", "attach", "pragma"];
const TOKEN = /\s*(>=|<=|<>|!=|=|<|>|,|\*|\(|\)|'[^']*'|\d+(?:\.\d+)?|[A-Za-z_][A-Za-z0-9_]*(?:\.[A-Za-z_][A-Za-z0-9_]*)?)/y;

type Condition = { column: string; op: string; value: Cell };
const fail = (error: string): QueryResult => ({ ok: false, error });

function tokenize(text: string): string[] | null {
  const tokens: string[] = [];
  TOKEN.lastIndex = 0;
  let position = 0;
  while (position < text.length) {
    if (/^\s*$/.test(text.slice(position))) break;
    TOKEN.lastIndex = position;
    const match = TOKEN.exec(text);
    if (!match) return null;
    tokens.push(match[1]);
    position = TOKEN.lastIndex;
  }
  return tokens;
}

function compare(left: Cell, op: string, right: Cell): boolean {
  if (typeof left !== typeof right) return op === "<>" || op === "!=";
  const a = typeof left === "string" ? left.toLowerCase() : left;
  const b = typeof right === "string" ? right.toLowerCase() : right;
  switch (op) {
    case "=": return a === b;
    case "<>": case "!=": return a !== b;
    case "<": return a < b;
    case "<=": return a <= b;
    case ">": return a > b;
    default: return a >= b;
  }
}

export function runQuery(database: Database, input: string): QueryResult {
  const text = input.trim();
  if (!text) return fail("Type a SELECT query first.");
  if (text.length > MAX_QUERY_LENGTH) return fail(`Keep the query under ${MAX_QUERY_LENGTH} characters.`);
  if (/;|--|\/\*/.test(text)) return fail("One query only: remove semicolons and comments.");
  const tokens = tokenize(text);
  if (!tokens) return fail("Only names, numbers, 'quoted text', commas and comparison symbols are allowed here.");
  const words = tokens.map(token => token.toLowerCase());
  const blocked = words.find(word => WRITE_WORDS.includes(word));
  if (blocked) return fail(`This practice database is read-only, so ${blocked.toUpperCase()} is not available. Use SELECT.`);
  if (words[0] !== "select") return fail("Start with SELECT: this practice database is read-only.");

  let index = 1;
  const peek = () => words[index];
  const take = () => tokens[index++];
  const isName = (token?: string) => !!token && /^[A-Za-z_]/.test(token);
  const keywords = ["from", "where", "join", "on", "and", "order", "by", "limit", "asc", "desc", "select"];

  // Selection list
  let count = false;
  let star = false;
  const selected: string[] = [];
  if (peek() === "count") {
    if (words[index + 1] !== "(" || words[index + 2] !== "*" || words[index + 3] !== ")") return fail("Write the count as COUNT(*).");
    index += 4;
    count = true;
  } else if (peek() === "*") { index++; star = true; }
  else {
    for (;;) {
      if (!isName(tokens[index]) || keywords.includes(peek())) return fail("After SELECT, list column names separated by commas, or use *.");
      selected.push(take());
      if (peek() === ",") { index++; continue; }
      break;
    }
  }

  if (peek() !== "from") return fail("Add FROM and a table name after the columns.");
  index++;
  const tableNames: string[] = [];
  const readTable = (): string | null => {
    const name = words[index];
    if (!name || !Object.prototype.hasOwnProperty.call(database, name)) return null;
    index++;
    tableNames.push(name);
    return name;
  };
  const available = Object.keys(database).join(", ");
  if (!readTable()) return fail(`Unknown table. Available tables: ${available}.`);

  let joinOn: [string, string] | null = null;
  if (peek() === "join") {
    index++;
    if (!readTable()) return fail(`Unknown table after JOIN. Available tables: ${available}.`);
    if (tableNames[0] === tableNames[1]) return fail("Join two different tables.");
    if (peek() !== "on") return fail("A JOIN needs ON to say which columns match.");
    index++;
    const left = take();
    if (take() !== "=") return fail("Write the join as ON first_table.column = second_table.column.");
    const right = take();
    if (!isName(left) || !isName(right)) return fail("Write the join as ON first_table.column = second_table.column.");
    joinOn = [left, right];
  }

  const names: string[] = tableNames.flatMap(table => database[table].columns.map(column => `${table}.${column}`));
  const resolve = (raw: string): number | string => {
    const name = raw.toLowerCase();
    if (name.includes(".")) {
      const at = names.indexOf(name);
      return at >= 0 ? at : `Unknown column ${raw}.`;
    }
    const matches = names.map((full, at) => (full.split(".")[1] === name ? at : -1)).filter(at => at >= 0);
    if (matches.length === 0) return `Unknown column ${raw}. Columns: ${names.map(full => (tableNames.length > 1 ? full : full.split(".")[1])).join(", ")}.`;
    if (matches.length > 1) return `${raw} exists in both tables. Write it as table.${name}.`;
    return matches[0];
  };

  let rows: Cell[][] = database[tableNames[0]].rows.map(row => [...row]);
  if (joinOn) {
    const left = resolve(joinOn[0]);
    const right = resolve(joinOn[1]);
    if (typeof left === "string") return fail(left);
    if (typeof right === "string") return fail(right);
    const width = database[tableNames[0]].columns.length;
    if ((left < width) === (right < width)) return fail("The ON rule must compare one column from each table.");
    const first = Math.min(left, right);
    const second = Math.max(left, right) - width;
    rows = rows.flatMap(row => database[tableNames[1]].rows.filter(other => other[second] === row[first]).map(other => [...row, ...other]));
  }

  const conditions: Condition[] = [];
  if (peek() === "where") {
    index++;
    for (;;) {
      const column = take();
      const op = take();
      const rawValue = take();
      if (!isName(column) || !op || !/^(>=|<=|<>|!=|=|<|>)$/.test(op) || rawValue === undefined) return fail("Write each condition as column, comparison, value. Example: days_out > 14");
      let value: Cell;
      if (rawValue.startsWith("'")) value = rawValue.slice(1, -1);
      else if (/^\d/.test(rawValue)) value = Number(rawValue);
      else if (/^(true|false)$/i.test(rawValue)) value = rawValue.toLowerCase() === "true";
      else return fail(`Put text values in single quotes, for example '${rawValue}'.`);
      conditions.push({ column, op, value });
      if (peek() === "and") { index++; continue; }
      break;
    }
  }
  for (const condition of conditions) {
    const at = resolve(condition.column);
    if (typeof at === "string") return fail(at);
    rows = rows.filter(row => compare(row[at], condition.op, condition.value));
  }

  let ordered = false;
  if (peek() === "order") {
    if (words[index + 1] !== "by") return fail("Write sorting as ORDER BY column.");
    index += 2;
    const column = take();
    if (!isName(column)) return fail("Name the column to sort by after ORDER BY.");
    const at = resolve(column);
    if (typeof at === "string") return fail(at);
    let direction = 1;
    if (peek() === "desc") { direction = -1; index++; } else if (peek() === "asc") index++;
    rows = [...rows].sort((a, b) => (a[at] < b[at] ? -1 : a[at] > b[at] ? 1 : 0) * direction);
    ordered = true;
  }

  if (peek() === "limit") {
    index++;
    const amount = take();
    if (!amount || !/^\d+$/.test(amount)) return fail("LIMIT needs a whole number.");
    rows = rows.slice(0, Number(amount));
  }
  if (index < tokens.length) return fail(`"${tokens[index]}" is not supported here. This sandbox understands SELECT, FROM, JOIN ... ON, WHERE ... AND, ORDER BY and LIMIT.`);

  if (count) return { ok: true, columns: ["count"], resolved: ["count"], rows: [[rows.length]], ordered };
  const picks: number[] = [];
  if (star) names.forEach((_, at) => picks.push(at));
  else for (const column of selected) {
    const at = resolve(column);
    if (typeof at === "string") return fail(at);
    picks.push(at);
  }
  return {
    ok: true,
    columns: star ? names.map(full => (tableNames.length > 1 ? full : full.split(".")[1])) : selected,
    resolved: picks.map(at => names[at]),
    rows: rows.map(row => picks.map(at => row[at])),
    ordered,
  };
}
