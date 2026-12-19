// Pure rules for the /practice hub: original missions, synthetic fixtures,
// repeatable checks and versioned browser-local progress. No network, no eval.
import { OPS_MISSIONS } from "./practiceOpsMissions";
import { runQuery, type Cell, type Database, type QueryResult } from "./practiceSql";
import type { PredictQuestion } from "./practicePredict";
import { windowMission } from "./practiceWindowMission";
import type { TypedMission } from "./practiceTyped";
import { CODE_MISSIONS } from "./practiceTypedCode";
import { SYSTEM_MISSIONS } from "./practiceTypedSystems";

export type TrackId = "web" | "sql" | "erd" | "ops" | "access" | "python" | "java" | "terminal";
export type Check = { name: string; pass: boolean; detail: string };
export type Slot = { id: string; label: string; options: { value: string; label: string }[] };
type Base = { id: string; track: TrackId; title: string; level: "Starter" | "Stretch"; brief: string; goal: string; cue: string; hints: string[]; why: string };
export type SlotMission = Base & { kind: "slots"; slots: Slot[]; evaluate: (answers: Record<string, string>) => Check[] };
export type SqlRun = { ok: true; columns: string[]; rows: Cell[][] } | { ok: false; error: string };
// "window" marks a typed mission read by the window-function grammar, with a worked example to copy or retype.
export type WindowLesson = { worked: string; compare: string; notes: string[]; references: { label: string; url: string }[]; intro: string; predict: PredictQuestion[]; picture: { rank: string; rowNumber: string; who: string; measure: string } };
export type SqlMission = Base & { kind: "sql"; database: Database; solution: string; evaluate: (query: string) => Check[]; run: (query: string) => SqlRun; window?: WindowLesson };
// Typed missions are read by the bounded practice readers in practiceTyped.ts.
export type ClassicMission = SlotMission | SqlMission;
export type Mission = ClassicMission | TypedMission;
export const MAX_TYPED_INPUT = 700;

export const TRACKS: { id: TrackId; title: string; summary: string }[] = [
  { id: "web", title: "Web & JavaScript", summary: "Accessible markup and loop logic, checked against test cases." },
  { id: "sql", title: "SQL (read-only)", summary: "Ask questions of a small made-up database. Nothing can be changed." },
  { id: "erd", title: "Visual ERD", summary: "Shape tables and relationships and watch the diagram respond." },
  { id: "ops", title: "Servers & Linux", summary: "Plan a safe change and set folder permissions on mock servers." },
  { id: "access", title: "Cloud access & defence", summary: "Scope access tightly and triage made-up sign-in alerts." },
  { id: "python", title: "Python (typed)", summary: "Type small programs: variables, lists, conditions and loops." },
  { id: "java", title: "Java (typed)", summary: "Type small programs: types, conditions and loops." },
  { id: "terminal", title: "Terminals (simulated)", summary: "Type read-only commands for Linux, Command Prompt and PowerShell on made-up machines." },
];

const pick = (labels: string[]) => labels.map(label => ({ value: label, label }));
const check = (name: string, pass: boolean, good: string, bad: string): Check => ({ name, pass, detail: pass ? good : bad });

// ---------- Web & JavaScript ----------
export const TOTAL_CASES: { name: string; prices: number[]; expected: number }[] = [
  { name: "Three items: 2, 3, 5", prices: [2, 3, 5], expected: 10 },
  { name: "Empty basket", prices: [], expected: 0 },
  { name: "One item: 4.5", prices: [4.5], expected: 4.5 },
];

// Simulates the fixed basket loop for the chosen tokens. The learner never supplies code.
export function simulateTotal(start: string, comparison: string, operator: string, prices: number[]): string {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let total: any = start === '""' ? "" : Number(start);
  const within = (i: number) => (comparison === "<=" ? i <= prices.length : i < prices.length);
  for (let i = 0; within(i); i++) {
    const price = prices[i];
    if (operator === "+=") total += price;
    else if (operator === "-=") total -= price;
    else total = price;
  }
  return typeof total === "string" ? `"${total}"` : String(total);
}

const signUp: SlotMission = {
  id: "web-signup", track: "web", kind: "slots", level: "Starter",
  title: "Repair the sign-up form",
  brief: "A fictional club, Kite Corner, has a sign-up form that looks fine but fails people who use a keyboard or a screen reader.",
  goal: "Choose the right element or attribute for each gap so everyone can complete the form.",
  cue: "N.A.M.E. — every control Needs A Meaningful Element.",
  hints: [
    "Ask of each gap: would this still work with no mouse and no eyes on the screen?",
    "Text beside a field only becomes its name when a <label> points at the field's id. Clickable things that submit are <button>s.",
    "Decorative pictures get an empty alt so they are skipped. The email keyboard appears when the input type is email.",
  ],
  why: "Native elements carry meaning and keyboard behaviour for free. A <div> that looks like a button has neither.",
  slots: [
    { id: "label", label: "Element wrapping the text “Email address”", options: pick(["span", "label", "div"]) },
    { id: "type", label: "Input type for the email field", options: pick(["text", "email", "mail"]) },
    { id: "alt", label: "alt for the decorative sparkle picture", options: [{ value: "empty", label: 'alt=""' }, { value: "image", label: 'alt="image"' }, { value: "file", label: 'alt="sparkle.svg"' }] },
    { id: "submit", label: "Element for “Join the club”", options: pick(["div", "a", "button"]) },
  ],
  evaluate: a => [
    check("Screen reader announces the field's name", a.label === "label", "The label is linked to the input, so it is read out and tapping it focuses the field.", "This element is just text near the field. Nothing connects it to the input."),
    check("Phone shows the email keyboard", a.type === "email", "type=\"email\" gives the @ keyboard and basic format checking.", a.type === "mail" ? "“mail” is not a real input type, so the browser falls back to plain text." : "Plain text works but misses the @ keyboard and format checking."),
    check("Decorative picture is skipped", a.alt === "empty", "An empty alt tells assistive technology to skip the decoration.", "This alt would be read aloud and adds noise without meaning."),
    check("Keyboard can submit the form", a.submit === "button", "A button is focusable and responds to Enter and Space.", a.submit === "a" ? "A link is for going somewhere; without an address it is not reliably focusable and does not submit." : "A div cannot be reached with Tab and does not react to Enter."),
  ],
};

const basket: SlotMission = {
  id: "web-basket", track: "web", kind: "slots", level: "Stretch",
  title: "Fix the basket total",
  brief: "A snack-stall page adds up basket prices, but the total is wrong. The loop has three gaps.",
  goal: "Fill the gaps so the function passes all three test cases.",
  cue: "S.B.S. — Start, Boundary, Step. Check a loop in that order.",
  hints: [
    "Run the tests with any choices and read the “got” values: they show which gap is wrong.",
    "A total that starts at 1 is always one too many. A total that starts as \"\" glues digits together like text.",
    "The last valid position is length − 1, so the loop must stop before i reaches prices.length. Add each price to the running total with +=.",
  ],
  why: "Most loop bugs are a wrong start value, an off-by-one boundary, or replacing instead of accumulating.",
  slots: [
    { id: "start", label: "Starting value of total", options: pick(["1", "0", '""']) },
    { id: "comparison", label: "Loop continues while i … prices.length", options: pick(["<=", "<"]) },
    { id: "operator", label: "How each price changes total", options: pick(["=", "-=", "+="]) },
  ],
  evaluate: a => {
    if (!a.start || !a.comparison || !a.operator) return [];
    return TOTAL_CASES.map(test => {
      const got = simulateTotal(a.start, a.comparison, a.operator, test.prices);
      return check(test.name, got === String(test.expected), `Expected ${test.expected}, got ${got}.`, `Expected ${test.expected}, got ${got}.`);
    });
  },
};

// ---------- SQL (synthetic, read-only) ----------
export const LIBRARY_DB: Database = {
  loans: {
    columns: ["id", "member", "title", "days_out", "returned"],
    rows: [
      [1, "Asha", "Maps of Nowhere", 21, false],
      [2, "Ben", "The Quiet Robot", 9, false],
      [3, "Chidi", "Bread for Beginners", 30, true],
      [4, "Dana", "Tides and Kites", 16, false],
      [5, "Asha", "Pocket Astronomy", 3, false],
      [6, "Eli", "The Slow Garden", 44, false],
      [7, "Ben", "Night Trains", 15, true],
    ],
  },
};
export const SHOP_DB: Database = {
  customers: {
    columns: ["id", "name", "city"],
    rows: [[1, "Farah", "Leeds"], [2, "Gus", "York"], [3, "Hana", "Leeds"], [4, "Ivo", "Hull"]],
  },
  orders: {
    columns: ["id", "customer_id", "total"],
    rows: [[101, 1, 72], [102, 2, 95], [103, 3, 40], [104, 1, 55], [105, 3, 120], [106, 4, 60]],
  },
};

const same = (a: unknown[], b: unknown[]) => a.length === b.length && a.every((value, i) => value === b[i]);
const sortKey = (row: unknown[]) => JSON.stringify(row);

export function compareResults(expected: QueryResult, actual: QueryResult, ordered: boolean): Check[] {
  if (expected.ok === false) throw new Error("Reference query is invalid.");
  if (actual.ok === false) return [check("Query is valid, read-only SQL", false, "", actual.error)];
  const checks = [check("Query is valid, read-only SQL", true, "Parsed as a single SELECT.", "")];
  const columnsOk = same(expected.resolved, actual.resolved);
  checks.push(check("Returns exactly the requested columns", columnsOk, `Columns: ${expected.columns.join(", ")}.`, `Needed ${expected.columns.join(", ")} in that order, but got ${actual.columns.join(", ")}.`));
  const expectedKeys = expected.rows.map(sortKey).sort();
  const actualKeys = (columnsOk ? actual.rows : []).map(sortKey).sort();
  const rowsOk = columnsOk && same(expectedKeys, actualKeys);
  checks.push(check("Returns the right rows", rowsOk, `${expected.rows.length} matching rows.`, !columnsOk ? "Fix the columns first, then the rows can be compared." : actual.rows.length > expected.rows.length ? `Got ${actual.rows.length} rows but only ${expected.rows.length} should match. A WHERE condition is missing or too loose.` : actual.rows.length < expected.rows.length ? `Got ${actual.rows.length} rows but ${expected.rows.length} should match. A condition is too strict.` : "Right number of rows, but some are the wrong ones. Re-read each condition."));
  if (ordered) checks.push(check("Rows are in the requested order", rowsOk && same(expected.rows.map(sortKey), actual.rows.map(sortKey)), "Sorted as asked.", rowsOk ? "Right rows, wrong order. Add ORDER BY with the correct direction." : "Order is checked once the rows are right."));
  return checks;
}

const sqlMission = (mission: Omit<SqlMission, "kind" | "track" | "evaluate" | "run" | "window">): SqlMission => ({
  ...mission, kind: "sql", track: "sql",
  evaluate: query => compareResults(runQuery(mission.database, mission.solution), runQuery(mission.database, query), true),
  run: query => runQuery(mission.database, query),
});

const overdue = sqlMission({
  id: "sql-overdue", level: "Starter",
  title: "Find the overdue loans",
  brief: "Pagewell is a made-up community library. A loan is overdue when the book is still out after more than 14 days.",
  goal: "Show member and title for loans that are not returned and have been out more than 14 days, longest first.",
  cue: "S.F.W.O. — Select, From, Where, Order: “Some Friends Want Order”.",
  hints: [
    "Build it in clause order: which columns, from which table, which rows, in what order.",
    "You need two conditions joined with AND: one on days_out, one on returned (use = false).",
    "Shape: SELECT member, title FROM loans WHERE … AND … ORDER BY days_out DESC",
  ],
  why: "WHERE keeps rows, SELECT keeps columns, ORDER BY arranges what is left. Each clause does one job.",
  database: LIBRARY_DB,
  solution: "SELECT member, title FROM loans WHERE returned = false AND days_out > 14 ORDER BY days_out DESC",
});

const leeds = sqlMission({
  id: "sql-join", level: "Stretch",
  title: "Join orders to customers",
  brief: "Tuckbox is a fictional snack shop. Customer names live in one table and order totals in another.",
  goal: "Show name and total for orders over 50 placed by customers in Leeds, biggest total first.",
  cue: "A JOIN is a handshake: the ON rule says which two columns hold the same value.",
  hints: [
    "The orders table does not hold names. Find the column in orders that points at a customer.",
    "Join with: FROM orders JOIN customers ON orders.customer_id = customers.id. Both tables have an id, so write table.id.",
    "Shape: SELECT name, total FROM orders JOIN customers ON … WHERE city = 'Leeds' AND total > 50 ORDER BY total DESC",
  ],
  why: "Keeping customers in their own table stores each name once. A join brings the facts back together when you ask.",
  database: SHOP_DB,
  solution: "SELECT name, total FROM orders JOIN customers ON orders.customer_id = customers.id WHERE city = 'Leeds' AND total > 50 ORDER BY total DESC",
});

// ---------- Visual ERD ----------
const links = [{ value: "one-many", label: "One … has many …" }, { value: "many-one", label: "Many … share one …" }, { value: "one-one", label: "Exactly one each" }];

const library: SlotMission = {
  id: "erd-library", track: "erd", kind: "slots", level: "Starter",
  title: "Connect the library model",
  brief: "Pagewell library tracks Members, Books and Loans. A loan records one member borrowing one book.",
  goal: "Set each relationship and decide where the linking keys belong. The diagram redraws as you choose.",
  cue: "The key lives on the “many” side: the many carry the name tag of the one.",
  hints: [
    "Read each line aloud both ways: “one member has … loans”, “one loan has … members”.",
    "A member can borrow again and again, and a book can be lent again and again. Each single loan involves just one of each.",
    "Members and Books are many-to-many, so they never link directly: the Loan table sits between them and holds member_id and book_id.",
  ],
  why: "A many-to-many link cannot be stored in two tables. A middle table with two foreign keys turns it into two one-to-many links.",
  slots: [
    { id: "member-loan", label: "Member → Loan", options: links },
    { id: "book-loan", label: "Book → Loan", options: links },
    { id: "keys", label: "Table that stores member_id and book_id", options: pick(["Member", "Book", "Loan"]) },
    { id: "direct", label: "Member ↔ Book", options: [{ value: "direct", label: "Draw a direct line" }, { value: "via", label: "No direct line: linked through Loan" }] },
  ],
  evaluate: a => [
    check("One member can have many loans", a["member-loan"] === "one-many", "Each loan belongs to exactly one member.", "A member may borrow many times, while each loan has a single borrower."),
    check("One book can appear in many loans", a["book-loan"] === "one-many", "The same book is lent again over time.", "A book can be lent repeatedly, while each loan is for a single book."),
    check("Foreign keys sit on the many side", a.keys === "Loan", "Loan carries member_id and book_id.", "A single member row cannot hold a growing list of loans. The many side stores the key."),
    check("Many-to-many is resolved by a middle table", a.direct === "via", "Loan is the bridge between Member and Book.", "A direct line has nowhere to store who borrowed what and when."),
  ],
};

export const ORDER_ENTITIES = ["Customer", "Product", "Order", "OrderLine"];
const attributes: [string, string][] = [["order_date", "Order"], ["customer_name", "Customer"], ["customer_email", "Customer"], ["product_name", "Product"], ["unit_price", "Product"], ["quantity", "OrderLine"]];

const normalise: SlotMission = {
  id: "erd-normalise", track: "erd", kind: "slots", level: "Stretch",
  title: "Split the messy order sheet",
  brief: "Tuckbox keeps every sale in one wide spreadsheet row, so a customer's email is retyped on every order.",
  goal: "Move each column to the table whose key it truly depends on.",
  cue: "One fact, one place: “the key, the whole key, and nothing but the key”.",
  hints: [
    "For each column ask: if this value changed, how many rows would I have to edit? It should be one.",
    "Name and email describe a customer. Name and price describe a product. The date describes the whole order.",
    "Quantity only makes sense for one product within one order, so it belongs to OrderLine, which links Order and Product.",
  ],
  why: "When each fact is stored once, updates cannot disagree with each other. That is the point of normalisation.",
  slots: attributes.map(([name]) => ({ id: name, label: name, options: pick(ORDER_ENTITIES) })),
  evaluate: a => {
    const right = (names: string[]) => names.every(name => a[name] === attributes.find(([n]) => n === name)![1]);
    return [
      check("Customer details are stored once", right(["customer_name", "customer_email"]), "Changing an email is now a one-row edit.", "Name and email depend only on who the customer is."),
      check("Product details are stored once", right(["product_name", "unit_price"]), "A price change no longer touches old orders' rows.", "Product name and unit price depend only on the product."),
      check("The date describes the whole order", right(["order_date"]), "One order, one date.", "The date is the same for every line of an order, so it belongs to Order."),
      check("Quantity depends on order and product together", right(["quantity"]), "OrderLine holds one row per product per order.", "Quantity is neither a fact about the product alone nor the order alone."),
    ];
  },
};

// New missions are appended so saved progress for earlier ones keeps its place and its key.
export const MISSIONS: Mission[] = [signUp, basket, overdue, leeds, library, normalise, ...OPS_MISSIONS, windowMission, ...CODE_MISSIONS, ...SYSTEM_MISSIONS];
export const missionsFor = (track: TrackId) => MISSIONS.filter(mission => mission.track === track);
export const passed = (checks: Check[]) => checks.length > 0 && checks.every(item => item.pass);

export function evaluateMission(mission: Mission, input: MissionInput): Check[] {
  if (mission.kind === "sql") return mission.evaluate(input.query ?? "");
  if (mission.kind === "typed") return (input.query ?? "").trim() ? mission.task.evaluate(input.query) : [];
  const answers = input.answers ?? {};
  if (mission.slots.some(slot => !slot.options.some(option => option.value === answers[slot.id]))) return [];
  return mission.evaluate(answers);
}

// ---------- Browser-local progress ----------
export const PRACTICE_KEY = "aiblty.practice-hub.v1";
export const PRACTICE_VERSION = 1;
export type MissionInput = { answers?: Record<string, string>; query?: string };
export type MissionProgress = { solved: boolean; attempts: number; hints: number; input: MissionInput };
export type PracticeProgress = { version: number; missions: Record<string, MissionProgress> };

export const freshProgress = (): PracticeProgress => ({ version: PRACTICE_VERSION, missions: {} });
export const missionProgress = (progress: PracticeProgress, id: string): MissionProgress => progress.missions[id] ?? { solved: false, attempts: 0, hints: 0, input: {} };

export function restoreProgress(raw: string | null): PracticeProgress {
  try {
    const data = JSON.parse(raw ?? "");
    if (!data || data.version !== PRACTICE_VERSION || typeof data.missions !== "object" || data.missions === null) return freshProgress();
    const result = freshProgress();
    for (const mission of MISSIONS) {
      const saved = data.missions[mission.id];
      if (!saved || typeof saved !== "object") continue;
      const whole = (value: unknown, max: number) => (Number.isInteger(value) && (value as number) >= 0 ? Math.min(value as number, max) : 0);
      const input: MissionInput = {};
      if (mission.kind !== "slots") {
        if (typeof saved.input?.query === "string") input.query = saved.input.query.slice(0, mission.kind === "typed" ? mission.task.max : 300);
      } else {
        input.answers = {};
        for (const slot of mission.slots) {
          const value = saved.input?.answers?.[slot.id];
          if (slot.options.some(option => option.value === value)) input.answers[slot.id] = value;
        }
      }
      // A solved flag is only trusted when the saved input still passes today's checks.
      result.missions[mission.id] = { solved: saved.solved === true && passed(evaluateMission(mission, input)), attempts: whole(saved.attempts, 999), hints: whole(saved.hints, mission.hints.length), input };
    }
    return result;
  } catch { return freshProgress(); }
}

export function recordAttempt(progress: PracticeProgress, mission: Mission, input: MissionInput): { progress: PracticeProgress; checks: Check[] } {
  const checks = evaluateMission(mission, input);
  const before = missionProgress(progress, mission.id);
  return { checks, progress: { ...progress, missions: { ...progress.missions, [mission.id]: { ...before, input, attempts: Math.min(before.attempts + 1, 999), solved: before.solved || passed(checks) } } } };
}
export function saveInput(progress: PracticeProgress, mission: Mission, input: MissionInput): PracticeProgress {
  return { ...progress, missions: { ...progress.missions, [mission.id]: { ...missionProgress(progress, mission.id), input } } };
}
export function revealHint(progress: PracticeProgress, mission: Mission): PracticeProgress {
  const before = missionProgress(progress, mission.id);
  return { ...progress, missions: { ...progress.missions, [mission.id]: { ...before, hints: Math.min(before.hints + 1, mission.hints.length) } } };
}
export function resetMission(progress: PracticeProgress, id: string): PracticeProgress {
  const missions = { ...progress.missions };
  delete missions[id];
  return { ...progress, missions };
}
export const solvedCount = (progress: PracticeProgress, track?: TrackId) => MISSIONS.filter(mission => (!track || mission.track === track) && progress.missions[mission.id]?.solved).length;

// Private beta gate: draft and local hosts, or an explicit build-time flag for self-hosted builds.
export function practiceHubEnabled(flag: string | undefined, host: string): boolean {
  return flag === "true" || host === "localhost" || host === "127.0.0.1" || /^id-preview-\d+--[^.]+\.[a-z.]+$/.test(host);
}
