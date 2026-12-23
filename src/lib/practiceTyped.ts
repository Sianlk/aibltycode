// Typed practice missions: the learner types a short answer that is read by one of the bounded
// practice readers and checked against fixed made-up fixtures. Nothing typed is executed, stored
// as an answer key, or sent anywhere.
import type { Check, TrackId } from "./practiceMissions";
import type { PredictQuestion } from "./practicePredict";
import { LANG_NAMES, MAX_CODE, readCode, runCode, type CodeRun, type Lang, type Preset } from "./practiceCode";
import { DIALECT_NAMES, MAX_SHELL, readShell, runShell, transcript, type Dialect, type ShellEvent, type ShellRun, type World } from "./practiceShell";
import { MAX_HTML, outline, readHtml, readHtmlDraft, type HtmlRead } from "./practiceHtml";
import { MAX_DDL, MAX_GROUP, readDdl, runGroup, type TableModel } from "./practiceDdl";
import { MAX_NOTE, readFlow, walkFlow, type FlowSpec } from "./practiceNotation";
import type { Cell, Database } from "./practiceSql";

export type Reading = { state: "empty" | "partial" | "ready"; message: string };
export type Block = { caption: string; lines?: string[]; table?: { columns: string[]; rows: Cell[][] } };
export type TypedTask = {
  title: string; scenario: string; goal: string; fixture: Block[]; predict: PredictQuestion[]; why: string;
  max: number; rows: number; placeholder: string;
  evaluate: (text: string) => Check[]; run: (text: string) => Block | null; read: (text: string) => Reading;
};
// A memory picture drawn from real text, so it is the same for eyes and for a screen reader.
export type Picture = { title: string; flow: boolean; parts: [string, string][] };
export type TypedMission = {
  id: string; track: TrackId; kind: "typed"; level: "Starter" | "Stretch"; lang: string;
  title: string; brief: string; goal: string; why: string; cue: string; hints: string[];
  predict: PredictQuestion[]; picture: Picture; worked: { intro: string; code: string; notes: string[] };
  task: TypedTask; fresh: TypedTask;
};
type Texts = Pick<TypedTask, "title" | "scenario" | "goal" | "predict" | "why">;

export const ok = (name: string, pass: boolean, good: string, bad: string): Check => ({ name, pass, detail: pass ? good : bad });
// One prediction question. Exactly one choice has no "wrong" text: that is the right one.
export const predict = (label: string, good: string, choices: [string, string?][]): PredictQuestion[] => [{ id: "p", label, good, choices: choices.map(([text, wrong], at) => ({ value: `c${at}`, label: text, wrong })) }];
export const mission = (m: Omit<TypedMission, "kind" | "title" | "brief" | "goal" | "why" | "predict">): TypedMission => ({ ...m, kind: "typed", title: m.task.title, brief: m.task.scenario, goal: m.task.goal, why: m.task.why, predict: m.task.predict });
const parsed = (state: boolean, good: string, bad: string, empty: string, text: string): Reading => (!text.trim() ? { state: "empty", message: empty } : state ? { state: "ready", message: good } : { state: "partial", message: bad });

// ---------- Small programs ----------
export type CodeCase = { name: string; preset: Preset; expect: string[] };
export function codeTask(lang: Lang, t: Texts & { given: string[]; cases: CodeCase[]; needs?: [string, string, string][]; declares?: [string, string][]; holds?: [string, string][] }): TypedTask {
  const name = LANG_NAMES[lang];
  return {
    ...t, max: MAX_CODE, rows: 8, placeholder: lang === "python" ? "# type your Python here" : "// type your code here",
    fixture: t.given.length ? [{ caption: "Already set for you (do not retype)", lines: t.given }] : [],
    evaluate: text => {
      const first = runCode(lang, text, t.cases[0].preset);
      if (first.ok === false) return [ok(`Reads and runs as ${name}`, false, "", first.error)];
      const checks = [ok(`Reads and runs as ${name}`, true, `${first.statements} statement${first.statements === 1 ? "" : "s"} read by the practice checker. Nothing was executed on your device.`, "")];
      for (const [feature, label, bad] of t.needs ?? []) checks.push(ok(label, feature.split("|").some(item => first.uses.includes(item)), "Found in your program.", bad));
      for (const [variable, type] of t.declares ?? []) checks.push(ok(`${variable} is declared as ${type}`, first.types[variable] === type, `${type} ${variable} is right for this value.`, first.types[variable] ? `${variable} was declared as ${first.types[variable]}, and the brief needs ${type}.` : `No variable called ${variable} was declared.`));
      for (const [variable, why] of t.holds ?? []) checks.push(ok(`The result is stored in ${variable}`, Object.prototype.hasOwnProperty.call(first.vars, variable), `${variable} holds the value.`, why));
      t.cases.forEach((item, index) => {
        const run: CodeRun = index === 0 ? first : runCode(lang, text, item.preset);
        const wanted = item.expect.join(", ");
        checks.push(ok(item.name, run.ok === true && run.output.join("\n") === item.expect.join("\n"), `Printed ${wanted}.`, run.ok === false ? run.error : `Expected ${wanted}, but it printed ${run.output.join(", ") || "nothing"}.`));
      });
      return checks;
    },
    run: text => { const run = runCode(lang, text, t.cases[0].preset); return run.ok === true ? { caption: "What it prints (simulated)", lines: run.output.length ? run.output : ["(nothing printed)"] } : null; },
    read: text => readCode(lang, text),
  };
}

// ---------- Practice terminals ----------
export const did = (run: ShellRun, op: ShellEvent["op"], test: (event: ShellEvent) => boolean = () => true) => run.events.some(event => event.op === op && test(event));
export function shellTask(dialect: Dialect, world: World, t: Texts & { map: string[]; checks: (run: ShellRun) => Check[] }): TypedTask {
  return {
    ...t, max: MAX_SHELL, rows: 6, placeholder: "one command per line",
    fixture: [{ caption: `${DIALECT_NAMES[dialect]} · simulated and read-only · you start in ${runShell(dialect, world, "").cwd}`, lines: t.map }],
    evaluate: text => {
      const run = runShell(dialect, world, text);
      if (run.refused) return [ok("Fits the practice terminal", false, "", run.refused)];
      if (!run.steps.length) return [];
      const failed = run.steps.find(step => step.error);
      return [...t.checks(run), ok("Every command ran without an error", !failed, "Each line was a known read-only command that worked.", failed ? `"${failed.input}" gave: ${failed.out[failed.out.length - 1]}` : "")];
    },
    run: text => { const run = runShell(dialect, world, text); return run.steps.length || run.refused ? { caption: "Simulated terminal output", lines: transcript(run) } : null; },
    read: text => readShell(dialect, text),
  };
}

// ---------- HTML structure ----------
type Html = Extract<HtmlRead, { ok: true }>;
export function htmlTask(t: Texts & { given: string[]; checks: (read: Html) => Check[] }): TypedTask {
  return {
    ...t, max: MAX_HTML, rows: 10, placeholder: "<main> ... </main>",
    fixture: t.given.length ? [{ caption: "Content to mark up", lines: t.given }] : [],
    evaluate: text => { const read = readHtml(text); return read.ok === false ? [ok("Reads as well-formed HTML", false, "", read.error)] : [ok("Reads as well-formed HTML", true, "Every element is known and closed. Your markup was inspected, not inserted into this page.", ""), ...t.checks(read)]; },
    run: text => { const read = readHtml(text); return read.ok === true ? { caption: "How a screen reader would announce it (simulated)", lines: outline(read) } : null; },
    read: readHtmlDraft,
  };
}

// ---------- Table definitions ----------
export function ddlTask(t: Texts & { given: Block[]; checks: (tables: TableModel[]) => Check[]; shown: (tables: TableModel[]) => Block }): TypedTask {
  return {
    ...t, max: MAX_DDL, rows: 8, placeholder: "CREATE TABLE ...", fixture: t.given,
    evaluate: text => { const read = readDdl(text); return read.ok === false ? [ok("Reads as a table definition", false, "", read.error)] : [ok("Reads as a table definition", true, "Read into a model of tables and columns. No database was touched.", ""), ...t.checks(read.tables)]; },
    run: text => { const read = readDdl(text); return read.ok === true ? t.shown(read.tables) : null; },
    read: text => { const read = readDdl(text); return parsed(read.ok === true, "Reads as a table definition. Check to test it against the sample rows.", read.ok === false ? read.error : "", "Nothing typed yet.", text); },
  };
}

// ---------- Grouped queries ----------
const key = (row: unknown) => JSON.stringify(row);
export function groupTask(database: Database, solution: string, t: Texts): TypedTask {
  const table = Object.keys(database)[0];
  return {
    ...t, max: MAX_GROUP, rows: 6, placeholder: "SELECT ...",
    fixture: [{ caption: `Table ${table} (made-up rows, read-only)`, table: database[table] }],
    evaluate: text => {
      const want = runGroup(database, solution);
      const got = runGroup(database, text);
      if (want.ok === false) throw new Error("Reference query is invalid.");
      if (got.ok === false) return [ok("Reads as one read-only grouped query", false, "", got.error)];
      const names = got.columns.length === want.columns.length && got.columns.every((name, at) => name.toLowerCase() === want.columns[at].toLowerCase());
      const rows = names && key(got.rows.map(key).sort()) === key(want.rows.map(key).sort());
      const checks = [
        ok("Reads as one read-only grouped query", true, "Parsed as a single SELECT with GROUP BY.", ""),
        ok(`Makes one group per ${want.grouped.join(" and ")}`, key(got.grouped) === key(want.grouped), `GROUP BY ${want.grouped.join(", ")}.`, got.grouped.length ? `It groups by ${got.grouped.join(", ")}, but the question is per ${want.grouped.join(" and ")}.` : "There is no GROUP BY, so every row lands in one big group."),
        ok("Shows the requested columns with the requested names", names, `Columns: ${want.columns.join(", ")}.`, `Needed ${want.columns.join(", ")} in that order, but got ${got.columns.join(", ")}. Name a calculated column with AS.`),
        ok("Each group has the right figure", rows, `${want.rows.length} groups, each summarised once.`, !names ? "Fix the columns first, then the figures can be compared." : got.rows.length !== want.rows.length ? `Expected ${want.rows.length} groups but got ${got.rows.length}.${want.having ? " Groups are filtered with HAVING, after grouping." : ""}` : "Right number of groups, but a figure is wrong. Check which function and column you used."),
      ];
      if (want.having) checks.push(ok("Filters whole groups with HAVING", got.having && rows, "HAVING ran after the groups were made.", "The brief keeps only some groups. That needs HAVING with the group function."));
      checks.push(ok("Rows are in the requested order", rows && key(got.rows) === key(want.rows), "Sorted as asked.", rows ? "Right groups, wrong order. Add or fix ORDER BY." : "Order is checked once the groups are right."));
      return checks;
    },
    run: text => { const got = runGroup(database, text); return got.ok === true ? { caption: "Your result (simulated)", table: { columns: got.columns, rows: got.rows } } : null; },
    read: text => { const got = runGroup(database, text); return parsed(got.ok === true, "Reads as a grouped query. Check to see the groups.", got.ok === false ? got.error : "", "Nothing typed yet.", text); },
  };
}

// ---------- Step sequences ----------
export function flowTask(spec: FlowSpec, t: Texts & { card: string[]; note: string }): TypedTask {
  return {
    ...t, max: MAX_NOTE, rows: 3, placeholder: `${Object.keys(spec.steps)[0]} > ...`,
    fixture: [{ caption: `Step codes for this made-up process. ${t.note}`, lines: t.card }],
    evaluate: text => {
      const read = readFlow(text, spec);
      if (read.ok === false) return [ok("Uses only the step codes on the card", false, "", read.error)];
      const walk = walkFlow(spec, read.steps);
      return [
        ok("Uses only the step codes on the card", true, `${read.steps.length} steps read.`, ""),
        ok("No step opens the wrong screen or breaks a control", !walk.banned.length, "Nothing risky was used.", walk.banned[0] ?? ""),
        ok("Every step happens after the steps it depends on", !walk.problems.length, "Each step had what it needed.", walk.problems[0] ?? ""),
        ok("Nothing is missing or repeated", !walk.missing.length && !walk.repeated.length, "The process is complete, with each step once.", walk.missing.length ? `Missing: ${walk.missing.map(code => `${code} (${spec.steps[code].name})`).join(", ")}.` : `Repeated: ${walk.repeated.join(", ")}.`),
      ];
    },
    run: text => { const read = readFlow(text, spec); return read.ok === true ? { caption: "Walking your sequence (simulated)", lines: walkFlow(spec, read.steps).lines } : null; },
    read: text => { const read = readFlow(text, spec); return parsed(read.ok === true, read.ok === true ? `${read.steps.length} step codes recognised. Check to walk the process.` : "", read.ok === false ? read.error : "", "Nothing typed yet. Type step codes separated by >.", text); },
  };
}

// For readers with their own rules (table lists, journal lines).
export function customTask(t: Texts & { fixture: Block[]; max: number; rows: number; placeholder: string; parse: (text: string) => { ok: true } | { ok: false; error: string }; label: string; ready: string; checks: (text: string) => Check[]; shown: (text: string) => Block }): TypedTask {
  return {
    title: t.title, scenario: t.scenario, goal: t.goal, predict: t.predict, why: t.why, fixture: t.fixture, max: t.max, rows: t.rows, placeholder: t.placeholder,
    evaluate: text => { const read = t.parse(text); return read.ok === false ? [ok(t.label, false, "", read.error)] : [ok(t.label, true, "Read by the practice checker.", ""), ...t.checks(text)]; },
    run: text => (t.parse(text).ok === true ? t.shown(text) : null),
    read: text => { const read = t.parse(text); return parsed(read.ok === true, t.ready, read.ok === false ? read.error : "", "Nothing typed yet.", text); },
  };
}
