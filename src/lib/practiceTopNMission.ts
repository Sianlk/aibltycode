// Later review stage of the leaderboard mission: choosing between two business rules
// for "top three", then typing the exact-three version. Rows, names and wording are
// original and made up. Function behaviour follows the official pages in TOPN_REFERENCES
// (checked 19 December 2026).
import type { Check } from "./practiceMissions";
import type { Cell, Database } from "./practiceSql";
import { MAX_TOPN_QUERY, readTopNDraft, runTopNQuery, type TopNResult } from "./practiceTopNSql";
import { WINDOW_REFERENCES, type TypedTransfer } from "./practiceWindowMission";
import type { WindowFn } from "./practiceWindowSql";

const freeze = <T>(value: T): T => {
  if (typeof value === "object" && value !== null) { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
};
const COLUMNS = ["customer_id", "booking_count", "booking_value"];
// Shown rows. Stored out of order, with 104 ahead of 103, so an unsettled tie visibly picks the wrong customer.
export const BOOKINGS_DB: Database = freeze({
  bookings: { columns: COLUMNS, rows: [[104, 6, 700], [105, 4, 1100], [101, 9, 1200], [103, 6, 700], [102, 8, 950]] },
});
// Second rows, never shown before a check: 104's value is 701 and the order is shuffled again.
export const BOOKINGS_UNSEEN: Database = freeze({
  bookings: { columns: COLUMNS, rows: [[103, 6, 700], [102, 8, 950], [105, 4, 1100], [104, 6, 701], [101, 9, 1200]] },
});
// Expected customers in award order, written out by hand rather than taken from the reader under test.
export const RULE_A_SHOWN = [101, 102, 103, 104];
export const RULE_B_SHOWN = [101, 102, 103];
export const RULE_B_UNSEEN = [101, 102, 104];
export const RULE_A_QUERY = "SELECT customer_id, booking_count, booking_value FROM (SELECT customer_id, booking_count, booking_value, RANK() OVER (ORDER BY booking_count DESC) AS place FROM bookings) AS ranked WHERE place <= 3 ORDER BY place, customer_id";
export const RULE_B_QUERY = "SELECT customer_id, booking_count, booking_value FROM (SELECT customer_id, booking_count, booking_value, ROW_NUMBER() OVER (ORDER BY booking_count DESC, booking_value DESC, customer_id) AS rn FROM bookings) AS ranked WHERE rn <= 3 ORDER BY rn";

export const TOPN_REFERENCES = [
  ...WINDOW_REFERENCES,
  { label: "Oracle Database SQL Language Reference: ROW_NUMBER", url: "https://docs.oracle.com/en/database/oracle/oracle-database/26/sqlrf/ROW_NUMBER.html" },
];

const VALID = "Query is valid, read-only SQL";
const KEYS: { column: string; desc: boolean }[] = [{ column: "booking_count", desc: true }, { column: "booking_value", desc: true }, { column: "customer_id", desc: false }];
const same = (a: unknown[], b: unknown[]) => a.length === b.length && a.every((value, at) => value === b[at]);
const ids = (database: Database, result: TopNResult & { ok: true }) => result.kept.map(n => database.bookings.rows[n][0] as number);
const list = (values: number[]) => (values.length ? values.join(", ") : "no customers");

// Explains the first thing wrong with the numbering, in the order a learner would fix it. Null means it matches rule B.
function numberingProblem(fn: WindowFn): string | null {
  const keys = fn.order.map(key => ({ column: COLUMNS[key.column], desc: key.desc }));
  const [first, second, third] = keys;
  if (fn.kind === "rank") {
    if (keys.length === 1 && first.column === "booking_count" && first.desc) return "This is rule A. RANK on booking_count alone lets 103 and 104 share third, so four customers pass: 101, 102, 103, 104. RANK is not broken: it answers “recognise everyone level on third”. This brief awards exactly three, which is rule B: ROW_NUMBER with the full tie-break.";
    return "RANK can hand the same number to two rows whenever its keys are level, so it cannot promise exactly three awards. Rule B needs ROW_NUMBER, which never repeats a number.";
  }
  if (fn.partition.length) return "PARTITION BY restarts the numbering for each group, so several customers become number 1. There is one award list here: remove PARTITION BY.";
  if (first.column !== "booking_count") return `ROW_NUMBER should order by booking_count first, not ${first.column}: the awards are for the most bookings.`;
  if (!first.desc) return "Wrong direction on booking_count: without DESC the customer with the fewest bookings becomes number 1. Write booking_count DESC.";
  if (!second) return "The numbering still ties: 103 and 104 both have 6 bookings, so SQL Server may number them either way on different runs. Add the business tie-break: booking_value DESC, then customer_id.";
  if (second.column !== "booking_value") return "booking_value is missing as the second key. The brief settles level bookings by the higher booking_value before it looks at customer_id. On the rows shown 103 and 104 have the same value, so this can look right, but as soon as the values differ the wrong customer takes third place.";
  if (!second.desc) return "Wrong direction on booking_value: without DESC the lower value wins the tie. The brief gives the place to the higher booking_value: write booking_value DESC.";
  if (!third) return "The numbering still ties when bookings and value are both level, as they are for 103 and 104, so the third award could go to either on different runs. End the window's ORDER BY with a key no two rows share: customer_id.";
  if (third.column !== "customer_id") return `The last tie-break should be customer_id, not ${third.column}. It is the only column here that no two customers share.`;
  if (third.desc) return "Wrong direction on customer_id: DESC gives the last place to 104 ahead of 103. The brief says the lower customer_id wins, so leave it ascending.";
  return null;
}

export function checkTopN(query: string): Check[] {
  const shown = runTopNQuery(BOOKINGS_DB, query);
  if (shown.ok === false) return [{ name: VALID, pass: false, detail: shown.error }];
  const unseen = runTopNQuery(BOOKINGS_UNSEEN, query) as TopNResult & { ok: true };
  const checks: Check[] = [{ name: VALID, pass: true, detail: "Read as one numbered SELECT with an outer filter. Nothing was executed or changed." }];

  const plain = shown.shown.filter(item => item.kind === "column").map(item => COLUMNS[(item as { column: number }).column]);
  const missing = COLUMNS.filter(name => !plain.includes(name));
  checks.push({ name: `Shows ${COLUMNS.join(", ")}`, pass: missing.length === 0, detail: missing.length ? `Add ${missing.join(", ")} to the outer SELECT list.` : "A reader can see who won and why." });

  const fn = shown.filter && shown.filter.item.kind !== "column" ? (shown.filter.item as WindowFn) : null;
  const problem = !shown.filter ? "There is no outer WHERE, so every customer is listed. Compare the row number with 3 outside the brackets."
    : !fn ? `The outer WHERE filters on ${shown.filter.label}, which is a plain column. Filter on the row number instead.`
    : numberingProblem(fn);
  checks.push({ name: "Numbers customers by bookings, then value, then customer_id, with ROW_NUMBER", pass: !problem, detail: problem ?? "Most bookings first, higher value settles a tie, and customer_id settles anything still level, so no two customers can share a number." });

  const lucky = fn?.kind === "row_number" && fn.tied;
  const sorted = (values: number[]) => list([...values].sort((a, b) => a - b));
  const gotShown = ids(BOOKINGS_DB, shown);
  const shownPass = !lucky && same([...gotShown].sort(), RULE_B_SHOWN);
  checks.push({
    name: "Awards exactly three on the rows shown: 101, 102, 103", pass: shownPass,
    detail: shownPass ? "103 and 104 are level on bookings and value, and the lower customer_id takes the third award."
      : lucky ? `The numbering ties, so which rows pass depends on the order the database happens to read them in. This time it returned ${sorted(gotShown)}.`
      : `Returned ${sorted(gotShown)}. ${gotShown.length !== 3 && fn?.kind === "row_number" && !problem ? `The filter (${shown.filter.text}) keeps ${gotShown.length} rows. Keep numbers 1 to 3.` : "Expected 101, 102, 103."}`,
  });
  const gotUnseen = ids(BOOKINGS_UNSEEN, unseen);
  const unseenFn = unseen.filter && unseen.filter.item.kind !== "column" ? (unseen.filter.item as WindowFn) : null;
  const unseenPass = !!unseenFn && !(unseenFn.kind === "row_number" && unseenFn.tied) && same([...gotUnseen].sort(), RULE_B_UNSEEN);
  checks.push({
    name: "Still right on a second set of rows, where 104's value is 701: 101, 102, 104", pass: unseenPass,
    detail: unseenPass ? "Same customers, stored in a different order, with one value changed. 104 now beats 103 on booking_value, and your query follows."
      : `On a second set of rows (same customers in a different stored order, 104's booking_value 701 instead of 700) your query returned ${sorted(gotUnseen)}. Expected 101, 102, 104, because 104 now beats 103 on booking_value.`,
  });

  const unique = shown.orderItems.some(item => (item.kind === "column" ? COLUMNS[item.column] === "customer_id" : item.kind === "row_number" && !item.partition.length));
  const ordered = shown.outerKeys > 0 && unique && shown.stable && unseen.stable && shownPass && unseenPass && same(gotShown, RULE_B_SHOWN) && same(gotUnseen, RULE_B_UNSEEN);
  checks.push({
    name: "A final ORDER BY shows first to third, the same on every run", pass: ordered,
    detail: ordered ? "The outer ORDER BY, not the one inside OVER ( … ), fixes what the reader sees."
      : !shown.outerKeys ? "No final ORDER BY. The ORDER BY inside OVER ( … ) only decides the numbers; without an outer ORDER BY, SQL Server may return the three rows in any order."
      : !unique || !shown.stable || !unseen.stable ? "The final ORDER BY could still tie on other data, so the display is not guaranteed. Order by the row number, or end with customer_id."
      : !shownPass || !unseenPass ? "The display order can only be judged once the right three customers are returned."
      : "The rows are in a fixed order, but not first to third. Order by the row number.",
  });
  return checks;
}

const table = (database: Database, query: string, caption: string): { caption: string; columns: string[]; rows: Cell[][] } | null => {
  const result = runTopNQuery(database, query);
  return result.ok === true ? { caption, columns: result.columns, rows: result.rows } : null;
};

export const TOPN_TRANSFER: TypedTransfer = {
  id: "t-sql-top-three", missionId: "sql-window-rank", title: "Top three: choose the business rule",
  label: "Business challenge · choose the rule, then write it",
  scenario: "Larkspur Cabins is a made-up holiday-let agency. Each year it thanks its top customers by number of bookings. Two rules are on the table. Rule A: recognise everyone whose booking count ranks third or better, however many people that is. Rule B: award exactly three places, no more and no fewer. This year the budget covers exactly three gifts, so the report must follow rule B.",
  goal: "Write rule B. Number the customers by most bookings first, then higher booking_value, then lower customer_id. Keep the first three. Show customer_id, booking_count and booking_value from first to third, in an order that is the same on every run.",
  note: "Dialect: SQL Server (T-SQL), as in the rest of this mission. A row number cannot be filtered in the SELECT that creates it, so this sandbox reads a numbered SELECT inside a derived table or a WITH query, filtered from outside.",
  why: "Neither function is wrong; they answer different business questions. RANK says who is level on third or better, and can return more than three rows. ROW_NUMBER gives exactly three, but only fairly and repeatably when the business supplies a full tie-break that ends in a unique key. Number inside, filter outside, and finish with an outer ORDER BY for the display.",
  after: [
    "Choosing the rule is a business decision: “everyone level on third” (rule A, RANK on booking_count only) lists 101, 102, 103 and 104 here; “exactly three” (rule B) lists 101, 102 and 103.",
    "Oracle uses the same shape. Its reference describes nesting a subquery that uses ROW_NUMBER inside a query that keeps a range of those numbers as the way to build top-N reports, and says the sort must be deterministic for consistent results. Its example leaves the bracketed query unnamed, which SQL Server does not allow.",
  ],
  references: TOPN_REFERENCES,
  database: BOOKINGS_DB,
  predict: [{
    id: "rule-a", label: "Before you type rule B, think about rule A. If the report ranked customers by booking_count alone and kept ranks 1 to 3, on the rows above it would list…",
    good: "103 and 104 both have 6 bookings, so both are rank 3 and both pass. That is rule A working as designed, not a fault: it recognises everyone level on third. Exactly three awards needs rule B and a tie-break.",
    choices: [
      { value: "3", label: "3 customers: 101, 102, 103", wrong: "RANK on booking_count alone cannot tell 103 from 104: both have 6 bookings, so both are rank 3 and both pass. Rule A lists four customers, 101 to 104. That is the rule working as designed, not a fault." },
      { value: "2", label: "2 customers: 101, 102", wrong: "A shared rank does not disappear. 103 and 104 are both rank 3, and it is rank 4 that goes unused. Rule A lists four customers, 101 to 104." },
      { value: "4", label: "4 customers: 101, 102, 103, 104" },
      { value: "5", label: "5 customers: everyone", wrong: "105 has 4 bookings and four customers are ahead, so 105 is rank 5 and is left out. Rule A lists four customers, 101 to 104, because 103 and 104 share rank 3." },
    ],
  }],
  solution: RULE_B_QUERY,
  max: MAX_TOPN_QUERY,
  read: query => readTopNDraft(BOOKINGS_DB, query),
  evaluate: checkTopN,
  run: query => { const result = runTopNQuery(BOOKINGS_DB, query); return result.ok === true ? { ok: true, columns: result.columns, rows: result.rows } : result; },
  extra: query => table(BOOKINGS_UNSEEN, query, "Your result on the second set of rows (104's value is 701)"),
};
