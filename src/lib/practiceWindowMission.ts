// Leaderboard mission: RANK and ROW_NUMBER over made-up rows, plus its typed transfer.
// Function behaviour follows the official Microsoft pages linked in WINDOW_REFERENCES
// (checked 19 December 2026). Fixtures and wording are original.
import type { Check, SqlMission, SqlRun } from "./practiceMissions";
import type { Database } from "./practiceSql";
import type { PredictQuestion } from "./practicePredict";
import { runWindowQuery, type WindowFn } from "./practiceWindowSql";

const freeze = <T>(value: T): T => {
  if (typeof value === "object" && value !== null) { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
};

export const WINDOW_REFERENCES = [
  { label: "Microsoft Learn: RANK (Transact-SQL)", url: "https://learn.microsoft.com/en-us/sql/t-sql/functions/rank-transact-sql" },
  { label: "Microsoft Learn: ROW_NUMBER (Transact-SQL)", url: "https://learn.microsoft.com/en-us/sql/t-sql/functions/row-number-transact-sql" },
];

// Rows are stored out of order on purpose, so a missing final ORDER BY is visible.
export const QUIZ_DB: Database = freeze({
  scores: { columns: ["player_id", "player", "score"], rows: [[2, "Suki", 90], [3, "Tomas", 80], [1, "Ravi", 90]] },
});
export const LEAGUE_DB: Database = freeze({
  results: {
    columns: ["runner_id", "runner", "division", "points"],
    rows: [[1, "Odile", "South", 77], [2, "Imani", "North", 72], [3, "Pavel", "South", 60], [4, "Keiko", "North", 65], [5, "Nuno", "South", 77], [6, "Jonas", "North", 72], [7, "Mirela", "South", 81], [8, "Luca", "North", 58]],
  },
});

// Expected numbers are written out per source row, not derived from the reader being tested.
export type WindowTask = {
  database: Database; table: string; who: string; show: string[]; measure: string; partition: string[]; tieBreak: string; group: string;
  rank?: { name: string; good: string; expected: number[] };
  rowNumber?: { name: string; good: string; expected: number[] };
  display: { name: string; good: string; order: number[]; text: string };
};

const same = (a: unknown[], b: unknown[]) => a.length === b.length && a.every((value, at) => value === b[at]);
const VALID = "Query is valid, read-only SQL";

export function checkWindow(task: WindowTask, query: string): Check[] {
  const result = runWindowQuery(task.database, query);
  if (result.ok === false) return [{ name: VALID, pass: false, detail: result.error }];
  const table = task.database[task.table];
  const who = (n: number) => String(table.rows[n][table.columns.indexOf(task.who)]);
  const got = (values: number[], expected: number[]) => {
    if (table.rows.length <= 4) return `Got ${task.display.order.map(n => `${who(n)} ${values[n]}`).join(", ")}.`;
    const n = task.display.order.find(m => values[m] !== expected[m]);
    return `For example, ${who(n)} gets ${values[n]} but should get ${expected[n]}.`;
  };
  const checks: Check[] = [{ name: VALID, pass: true, detail: "Read as one SELECT. Nothing was executed or changed." }];

  const plain = result.items.filter(item => item.kind === "column").map(item => table.columns[(item as { column: number }).column]);
  const missing = task.show.filter(name => !plain.includes(name));
  checks.push({ name: `Shows ${task.show.join(", ")}`, pass: missing.length === 0, detail: missing.length ? `Add ${missing.join(", ")} to the SELECT list as a plain column.` : "A reader can see who each number belongs to." });

  const windows = result.items.filter((item): item is WindowFn => item.kind !== "column");
  const names = (list: number[]) => list.map(at => table.columns[at]);
  const partitionProblem = (item: WindowFn, fn: string): string | null => {
    const used = names(item.partition);
    if (same([...used].sort(), [...task.partition].sort())) return null;
    if (!used.length) return `Missing PARTITION BY ${task.partition.join(", ")}: ${fn} treats all ${table.rows.length} rows as one ${task.group}, so the numbering never restarts.`;
    if (!task.partition.length) return `PARTITION BY ${used.join(", ")} splits this single ${task.group} into separate groups and restarts the numbering in each. Remove it.`;
    return `PARTITION BY ${used.join(", ")} makes the wrong groups. Restart the numbering for each ${task.partition.join(", ")} only.`;
  };
  const orderProblem = (item: WindowFn, fn: string): string | null => {
    const first = item.order[0];
    if (table.columns[first.column] !== task.measure) return `${fn} should order by ${task.measure} first, not ${table.columns[first.column]}.`;
    if (!first.desc) return `Wrong direction: without DESC the lowest ${task.measure} comes first, so the weakest row gets number 1. Write ${task.measure} DESC.`;
    return null;
  };

  if (task.rank) {
    const ranks = windows.filter(item => item.kind === "rank");
    const pass = ranks.some(item => same(item.values, task.rank.expected));
    let detail = task.rank.good;
    if (!pass && !ranks.length) detail = windows.length ? "ROW_NUMBER never repeats a number, so level rows cannot share a place. Use RANK() for the place." : "Add a RANK() OVER ( … ) column for the place.";
    else if (!pass) {
      const item = ranks[0];
      const extra = names(item.order.slice(1).map(key => key.column));
      const reason = partitionProblem(item, "RANK") ?? orderProblem(item, "RANK") ?? (extra.length
        ? `A key inside the RANK window: RANK shares a place only when everything in its ORDER BY is equal. ${extra.join(", ")} ${item.tied ? "changes which rows count as equal" : "differs on every row, so no two rows tie"}. Keep only ${task.measure} DESC inside RANK and put ${task.tieBreak} in the final ORDER BY.`
        : "The places do not match.");
      detail = `${reason} ${got(item.values, task.rank.expected)}`;
    }
    checks.push({ name: task.rank.name, pass, detail });
  }

  if (task.rowNumber) {
    const numbers = windows.filter(item => item.kind === "row_number");
    const pass = numbers.some(item => !item.tied && same(item.values, task.rowNumber.expected));
    let detail = task.rowNumber.good;
    if (!pass && !numbers.length) detail = "Add a ROW_NUMBER() OVER ( … ) column so every row has its own number.";
    else if (!pass) {
      const item = numbers[0];
      const reason = partitionProblem(item, "ROW_NUMBER") ?? orderProblem(item, "ROW_NUMBER") ?? (item.tied
        ? `Its ORDER BY still ties for some rows, so SQL Server may number them in either order on different runs. Add a second key that no two rows share: ${task.tieBreak}.`
        : `Every row has its own number, but the tie-break is not the one asked for. Use ${task.tieBreak}, lowest first, as the second key.`);
      detail = `${reason} ${item.tied ? "" : got(item.values, task.rowNumber.expected)}`.trim();
    }
    checks.push({ name: task.rowNumber.name, pass, detail });
  }

  const shown = result.outerKeys > 0 && result.stable && same(result.order, task.display.order);
  checks.push({
    name: task.display.name, pass: shown,
    detail: shown ? task.display.good
      : !result.outerKeys ? "No final ORDER BY. The ORDER BY inside OVER ( … ) only decides the numbering; without an outer ORDER BY, SQL Server may return the rows in any order."
      : !result.stable ? `The final ORDER BY still ties for some rows, so their order can change between runs. End it with ${task.tieBreak}.`
      : `The rows are in a fixed order, but not the one asked for. Use ORDER BY ${task.display.text}.`,
  });
  return checks;
}

// ---------- Base mission: scores 90, 90, 80 ----------
export const QUIZ_TASK: WindowTask = {
  database: QUIZ_DB, table: "scores", who: "player", show: ["player", "score"], measure: "score", partition: [], tieBreak: "player_id", group: "leaderboard",
  rank: { name: "RANK shares a place for level scores: 1, 1, 3", good: "Ravi and Suki both get 1. Tomas gets 3, because two rows are ahead of him.", expected: [1, 3, 1] },
  rowNumber: { name: "ROW_NUMBER gives every row its own number, the same on every run: 1, 2, 3", good: "score DESC then player_id is never equal for two rows, so the numbering cannot change.", expected: [2, 3, 1] },
  display: { name: "A final ORDER BY keeps the display stable", good: "Highest score first, with player_id settling the tie.", order: [2, 0, 1], text: "score DESC, player_id" },
};
export const QUIZ_WORKED = "SELECT player, score,\n  RANK() OVER (ORDER BY score DESC) AS place,\n  ROW_NUMBER() OVER (ORDER BY score DESC, player_id) AS row_no\nFROM scores\nORDER BY score DESC, player_id";
export const QUIZ_COMPARE = "SELECT player, score, RANK() OVER (ORDER BY score DESC) AS rank_score_only, RANK() OVER (ORDER BY score DESC, player_id) AS rank_with_key, ROW_NUMBER() OVER (ORDER BY score DESC, player_id) AS row_number_with_key FROM scores ORDER BY score DESC, player_id";

// Asked before any worked output is shown. Options are in display order: Ravi, Suki, Tomas.
export const QUIZ_PREDICT: PredictQuestion[] = [
  {
    id: "podium", label: "The podium: places from RANK, ordered by score only. Ravi, Suki, Tomas get…",
    good: "Ravi and Suki share the top step. The second step stays empty because two people are already ahead of Tomas, so he stands on the third: 1, 1, 3.",
    choices: [
      { value: "112", label: "1, 1, 2", wrong: "The tie is right, but RANK does not hand out the next number in line. Two people are ahead of Tomas, so he is 3rd and the second step stays empty: 1, 1, 3. (Numbering with no gap is a different function, DENSE_RANK.)" },
      { value: "113", label: "1, 1, 3" },
      { value: "123", label: "1, 2, 3", wrong: "That gives Suki a worse place than Ravi for the same score. RANK treats equal scores as equal, so they share the top step and Tomas is 3rd: 1, 1, 3." },
    ],
  },
  {
    id: "queue", label: "The queue: seat numbers from ROW_NUMBER, ordered by score, then player_id. Ravi, Suki, Tomas get…",
    good: "A queue has one person per seat, so ROW_NUMBER never repeats and never skips. player_id decides who sits first among the two 90s: 1, 2, 3.",
    choices: [
      { value: "113", label: "1, 1, 3", wrong: "That is the podium again. ROW_NUMBER never shares a number: one seat each, with player_id deciding who sits first among the two 90s: 1, 2, 3." },
      { value: "123", label: "1, 2, 3" },
      { value: "112", label: "1, 1, 2", wrong: "ROW_NUMBER never repeats a number, even for equal scores. Each row gets its own seat, and player_id settles the order of the two 90s: 1, 2, 3." },
    ],
  },
];

export const windowMission: SqlMission = {
  id: "sql-window-rank", track: "sql", kind: "sql", level: "Stretch",
  title: "Rank the leaderboard fairly",
  brief: "Quizling is a made-up quiz app. Ravi and Suki both scored 90 and Tomas scored 80. The leaderboard must give level players the same place, and the app also needs one unique row number per player for paging. This uses SQL Server window functions.",
  goal: "Show player and score, a place from RANK over score only (highest first), and a row number from ROW_NUMBER over score (highest first) then player_id. Finish with a final ORDER BY: score highest first, then player_id.",
  cue: "RANK shares, ROW_NUMBER never does. A key inside the window splits ties; a key in the final ORDER BY only sorts the display.",
  hints: [
    "Look at the two rows on 90. For each function ask: should Ravi and Suki get the same number here, or different ones?",
    "RANK compares only what is inside its own ORDER BY, so keep that to score DESC. ROW_NUMBER needs a second key that no two rows share: player_id.",
    "Shape: SELECT player, score, RANK() OVER (ORDER BY score DESC) AS place, ROW_NUMBER() OVER (ORDER BY …, …) AS row_no FROM scores ORDER BY …, …",
  ],
  why: "RANK gives equal rows the same number and then skips ahead, while ROW_NUMBER counts 1, 2, 3 and is only repeatable when its ORDER BY is unique. The window decides the numbers; the final ORDER BY decides the order you see.",
  database: QUIZ_DB,
  solution: QUIZ_WORKED.replace(/\s+/g, " "),
  evaluate: query => checkWindow(QUIZ_TASK, query),
  run: query => runWindowQuery(QUIZ_DB, query),
  window: {
    worked: QUIZ_WORKED, compare: QUIZ_COMPARE, references: WINDOW_REFERENCES,
    intro: "Quizling is a made-up quiz app. Ravi and Suki both scored 90 and Tomas scored 80. Before any SQL, picture the same three players two ways and predict the numbers each way gives them.",
    predict: QUIZ_PREDICT, picture: { rank: "rank_score_only", rowNumber: "row_number_with_key", who: "player", measure: "score" },
    notes: [
      "rank_score_only: RANK ordered by score alone. The two 90s are equal, so both get 1, and the next place is 3.",
      "rank_with_key: the same RANK with player_id added inside the window. Now no two rows are equal, so the shared place disappears: 1, 2, 3.",
      "row_number_with_key: ROW_NUMBER always counts 1, 2, 3. The unique player_id makes it come out the same on every run.",
    ],
  },
};

// ---------- Typed transfer: two divisions, new names and scores ----------
export type TypedTransfer = {
  predict: PredictQuestion[]; id: string; missionId: string; title: string; scenario: string; goal: string; why: string; database: Database; task?: WindowTask; solution: string; evaluate: (query: string) => Check[]; run: (query: string) => SqlRun;
  // Optional parts for a later stage that has its own reader: heading label, dialect note, editor limits and live reading, a second result table and closing notes.
  label?: string; note?: string; max?: number; read?: (query: string) => { state: string; message: string }; extra?: (query: string) => { caption: string; columns: string[]; rows: (string | number | boolean)[][] } | null; after?: string[]; references?: { label: string; url: string }[];
};
export const LEAGUE_TASK: WindowTask = {
  database: LEAGUE_DB, table: "results", who: "runner", show: ["runner", "division", "points"], measure: "points", partition: ["division"], tieBreak: "runner_id", group: "league",
  rank: { name: "Places restart in each division, and level runners share a place", good: "North reads 1, 1, 3, 4 and South reads 1, 2, 2, 4.", expected: [2, 1, 4, 3, 2, 1, 1, 4] },
  display: { name: "A final ORDER BY keeps the display stable", good: "Division A to Z, most points first, with runner_id settling ties.", order: [1, 5, 3, 7, 6, 0, 4, 2], text: "division, points DESC, runner_id" },
};
export const WINDOW_TRANSFER: TypedTransfer = {
  id: "t-sql-divisions", missionId: "sql-window-rank", title: "Place runners within their division",
  scenario: "Harbour Mile is a made-up running league with two divisions, North and South. Some runners are level on points. The app shows each runner's place inside their own division, never across the whole league.",
  goal: "Show runner, division and points, plus each runner's place within their own division (most points first, level runners share a place). Display by division A to Z, then most points first, then runner_id.",
  why: "PARTITION BY restarts the ranking for each division, so North and South are ranked separately. Inside each one RANK still shares a place for level points, and the final ORDER BY still decides the display.",
  database: LEAGUE_DB, task: LEAGUE_TASK,
  // One same-score pair, chosen so that forgetting the division restart gives a different answer.
  predict: [{
    id: "pair", label: "Imani and Jonas both have 72, the most in North. Keiko is next in North with 65. Inside North, the places for Imani, Jonas and Keiko are…",
    good: "The ranking restarts in North, where 72 is the best score, so Imani and Jonas share 1. Two runners are ahead of Keiko, so she is 3 and there is no 2: 1, 1, 3.",
    choices: [
      { value: "112", label: "1, 1, 2", wrong: "The shared place is right, but RANK does not hand out the next number. Two runners are ahead of Keiko, so she is 3 and place 2 is skipped: 1, 1, 3." },
      { value: "446", label: "4, 4, 6", wrong: "Those are places across the whole league, counting South runners too. The places restart inside each division, and in North 72 is the best score: 1, 1, 3." },
      { value: "113", label: "1, 1, 3" },
      { value: "123", label: "1, 2, 3", wrong: "That numbers the runners like a queue. Level runners share a place, so Imani and Jonas are both 1, and Keiko is 3 because two runners are ahead of her: 1, 1, 3." },
    ],
  }],
  solution: "SELECT runner, division, points, RANK() OVER (PARTITION BY division ORDER BY points DESC) AS place FROM results ORDER BY division, points DESC, runner_id",
  evaluate: query => checkWindow(LEAGUE_TASK, query),
  run: query => runWindowQuery(LEAGUE_DB, query),
};
