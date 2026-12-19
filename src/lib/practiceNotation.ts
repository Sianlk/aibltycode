// Short typed notations for practice: a step sequence (business flows), table lists
// (normalisation) and journal lines (finance posting). Fixed vocabularies only; nothing is executed.
export const MAX_NOTE = 300;
type Read<T> = ({ ok: true } & T) | { ok: false; error: string };

// ---------- Step sequences: REQ > PO > GR ----------
export type FlowStep = { name: string; needs?: string[]; early?: string };
export type FlowSpec = { steps: Record<string, FlowStep>; required: string[]; banned?: Record<string, string> };
export function readFlow(text: string, spec: FlowSpec): Read<{ steps: string[] }> {
  if (text.length > MAX_NOTE) return { ok: false, error: `Keep it under ${MAX_NOTE} characters.` };
  const steps = text.toUpperCase().split(/\s*(?:->|→|>|,|\n|\s)\s*/).filter(Boolean);
  if (!steps.length) return { ok: false, error: "Nothing typed yet. Type step codes separated by >." };
  if (steps.length > 12) return { ok: false, error: "That is more than 12 steps. Each code is needed at most once." };
  const known = [...Object.keys(spec.steps), ...Object.keys(spec.banned ?? {})];
  const unknown = steps.find(step => !known.includes(step));
  if (unknown) return { ok: false, error: `${unknown.slice(0, 20)} is not one of the codes on the card. Codes: ${Object.keys(spec.steps).join(", ")}.` };
  return { ok: true, steps };
}
export type FlowWalk = { lines: string[]; problems: string[]; missing: string[]; repeated: string[]; banned: string[] };
export function walkFlow(spec: FlowSpec, steps: string[]): FlowWalk {
  const done = new Set<string>();
  const walk: FlowWalk = { lines: [], problems: [], missing: [], repeated: [], banned: [] };
  steps.forEach((code, index) => {
    const label = `${index + 1}. ${code}`;
    if (spec.banned?.[code]) { walk.banned.push(spec.banned[code]); walk.lines.push(`${label} — blocked: ${spec.banned[code]}`); return; }
    const step = spec.steps[code];
    if (done.has(code)) { walk.repeated.push(code); walk.lines.push(`${label} ${step.name} — already done`); return; }
    const lacking = (step.needs ?? []).filter(need => !done.has(need));
    if (lacking.length) { const why = step.early ?? `${step.name} needs ${lacking.map(need => spec.steps[need].name).join(" and ")} first.`; walk.problems.push(why); walk.lines.push(`${label} ${step.name} — too early: ${why}`); }
    else walk.lines.push(`${label} ${step.name} — ok`);
    done.add(code);
  });
  walk.missing = spec.required.filter(code => !done.has(code));
  return walk;
}

// ---------- Table lists: Owner(owner_id, owner_name) ----------
export type TableList = { name: string; columns: string[] }[];
export function readTables(text: string): Read<{ tables: TableList }> {
  if (text.length > MAX_NOTE + 200) return { ok: false, error: `Keep it under ${MAX_NOTE + 200} characters.` };
  const lines = text.split("\n").map(line => line.trim()).filter(Boolean);
  if (!lines.length) return { ok: false, error: "Nothing typed yet. One table per line, like Owner(owner_id, owner_name)." };
  if (lines.length > 6) return { ok: false, error: "Up to six tables can be read." };
  const tables: TableList = [];
  for (const [index, line] of lines.entries()) {
    const match = /^([A-Za-z_][A-Za-z0-9_]*)\s*\(([^()]*)\)\s*;?$/.exec(line);
    if (!match) return { ok: false, error: `Line ${index + 1} should look like Name(column, column). Check the brackets.` };
    const columns = match[2].split(",").map(part => part.trim().toLowerCase());
    const bad = columns.find(column => !/^[a-z_][a-z0-9_]*$/.test(column));
    if (bad !== undefined) return { ok: false, error: `Line ${index + 1}: ${bad ? `${bad.slice(0, 20)} is not a plain column name` : "there is an empty space between two commas"}. Use letters, digits and underscores.` };
    const name = match[1].toLowerCase();
    if (tables.some(table => table.name === name)) return { ok: false, error: `${match[1]} is listed twice.` };
    if (new Set(columns).size !== columns.length) return { ok: false, error: `Line ${index + 1}: a column is repeated inside ${match[1]}.` };
    tables.push({ name, columns });
  }
  return { ok: true, tables };
}

// ---------- Journal lines: DR 6100 120.00 ----------
export type JournalLine = { side: "DR" | "CR"; account: string; pence: number };
export function readJournal(text: string, accounts: Record<string, string>): Read<{ lines: JournalLine[] }> {
  if (text.length > MAX_NOTE) return { ok: false, error: `Keep it under ${MAX_NOTE} characters.` };
  const rows = text.split("\n").map(line => line.trim()).filter(Boolean);
  if (!rows.length) return { ok: false, error: "Nothing typed yet. One line per entry, like DR 6100 120.00." };
  if (rows.length > 6) return { ok: false, error: "Up to six lines can be read." };
  const lines: JournalLine[] = [];
  for (const [index, row] of rows.entries()) {
    const match = /^(DR|CR|DEBIT|CREDIT)\s+(\d{4})\s+£?(\d{1,7})(?:\.(\d{2}))?$/i.exec(row);
    if (!match) return { ok: false, error: `Line ${index + 1} should be DR or CR, a four-digit account, then an amount, like DR 6100 120.00.` };
    if (!Object.prototype.hasOwnProperty.call(accounts, match[2])) return { ok: false, error: `Line ${index + 1}: account ${match[2]} is not on the made-up chart of accounts shown above.` };
    lines.push({ side: match[1].toUpperCase().startsWith("D") ? "DR" : "CR", account: match[2], pence: Number(match[3]) * 100 + Number(match[4] ?? 0) });
  }
  return { ok: true, lines };
}
export const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;
export const sideTotal = (lines: JournalLine[], side: "DR" | "CR", account?: string) => lines.filter(line => line.side === side && (!account || line.account === account)).reduce((sum, line) => sum + line.pence, 0);
