import { describe, expect, it } from "vitest";
import { MISSIONS, PRACTICE_KEY, evaluateMission, freshProgress, missionsFor, passed, recordAttempt, restoreProgress, type Check } from "./practiceMissions";
import { MEMORY_KEY, addDays, createBackup, enrol, freshMemory, gradeReview, isDue, markAssisted, migrateMemory, readBackup, restoreMemory, reviewKind } from "./practiceMemory";
import { TRANSFERS, hasTransfer, typedTransferFor, variantFor } from "./practiceTransfers";
import { LEAGUE_DB, QUIZ_COMPARE, QUIZ_DB, QUIZ_WORKED, WINDOW_REFERENCES, WINDOW_TRANSFER, windowMission } from "./practiceWindowMission";
import { MAX_WINDOW_QUERY, readDraft, runWindowQuery } from "./practiceWindowSql";

const ID = "sql-window-rank";
const D = "2026-12-19";
const base = (query: string) => windowMission.evaluate(query);
const transfer = (query: string) => WINDOW_TRANSFER.evaluate(query);
const failing = (checks: Check[]) => checks.filter(item => !item.pass).map(item => item.detail).join(" | ");
const table = (db: typeof QUIZ_DB, query: string) => { const result = runWindowQuery(db, query); if (result.ok === false) throw new Error(result.error); return result; };
const column = (db: typeof QUIZ_DB, query: string, name: string) => { const result = table(db, query); const at = result.columns.indexOf(name); return result.rows.map(row => row[at]); };

describe("leaderboard fixtures", () => {
  it("uses scores 90, 90, 80 and stays the eleventh mission without displacing older ones", () => {
    expect(QUIZ_DB.scores.rows.map(row => row[2]).sort().reverse()).toEqual([90, 90, 80]);
    expect(MISSIONS).toHaveLength(31);
    expect(MISSIONS[10].id).toBe(ID);
    expect(missionsFor("sql").map(mission => mission.id)).toEqual(["sql-overdue", "sql-join", ID, "sql-types", "sql-group"]);
    expect(windowMission.hints).toHaveLength(3);
    expect(WINDOW_REFERENCES.map(item => item.url)).toEqual(["https://learn.microsoft.com/en-us/sql/t-sql/functions/rank-transact-sql", "https://learn.microsoft.com/en-us/sql/t-sql/functions/row-number-transact-sql"]);
  });
  it("RANK over score only gives 1, 1, 3", () => {
    const q = "SELECT player, RANK() OVER (ORDER BY score DESC) AS place FROM scores ORDER BY score DESC, player_id";
    expect(column(QUIZ_DB, q, "player")).toEqual(["Ravi", "Suki", "Tomas"]);
    expect(column(QUIZ_DB, q, "place")).toEqual([1, 1, 3]);
  });
  it("ROW_NUMBER over score and the unique key gives 1, 2, 3", () => {
    expect(column(QUIZ_DB, "SELECT player, ROW_NUMBER() OVER (ORDER BY score DESC, player_id) AS n FROM scores ORDER BY score DESC, player_id", "n")).toEqual([1, 2, 3]);
  });
  it("adding the unique key inside the RANK window removes the shared place", () => {
    const result = table(QUIZ_DB, QUIZ_COMPARE);
    expect(result.columns).toEqual(["player", "score", "rank_score_only", "rank_with_key", "row_number_with_key"]);
    expect(result.rows).toEqual([["Ravi", 90, 1, 1, 1], ["Suki", 90, 1, 2, 2], ["Tomas", 80, 3, 3, 3]]);
  });
  it("without a final ORDER BY the rows keep storage order and are reported as not stable", () => {
    const result = table(QUIZ_DB, "SELECT player, RANK() OVER (ORDER BY score DESC) AS place FROM scores");
    expect(result.rows).toEqual([["Suki", 1], ["Tomas", 3], ["Ravi", 1]]);
    expect(result.stable).toBe(false);
    expect(table(QUIZ_DB, "SELECT player FROM scores ORDER BY score DESC").stable).toBe(false);
    expect(table(QUIZ_DB, "SELECT player FROM scores ORDER BY score DESC, player_id").stable).toBe(true);
  });
  it("flags ROW_NUMBER whose ORDER BY ties as not repeatable", () => {
    const item = table(QUIZ_DB, "SELECT ROW_NUMBER() OVER (ORDER BY score DESC) AS n FROM scores").items[0];
    expect(item.kind === "row_number" && item.tied).toBe(true);
  });
});

describe("base mission checks", () => {
  it("passes the worked example and the stored solution", () => {
    expect(passed(base(QUIZ_WORKED))).toBe(true);
    expect(passed(base(windowMission.solution))).toBe(true);
    expect(base(QUIZ_WORKED)).toHaveLength(5);
    expect(QUIZ_WORKED.length).toBeLessThan(MAX_WINDOW_QUERY);
  });
  it("accepts harmless equivalents, not only the displayed string", () => {
    const equivalents = [
      "select player, score, rank() over (order by score desc) as place, row_number() over (order by score desc, player_id) as row_no from scores order by score desc, player_id",
      "SELECT\tplayer,\r\n\tscore,\n\tRANK ( ) OVER ( ORDER BY score DESC ) place,\n\tROW_NUMBER() OVER(ORDER BY score DESC,player_id ASC) row_no\nFROM scores\nORDER BY score DESC, player_id ASC;",
      "SELECT player, score, RANK() OVER (ORDER BY score DESC) AS [Place], ROW_NUMBER() OVER (ORDER BY score DESC, player_id) AS [RowNo] FROM [scores] ORDER BY [score] DESC, [player_id]",
      "SELECT scores.player, scores.score, RANK() OVER (ORDER BY scores.score DESC) AS place, ROW_NUMBER() OVER (ORDER BY scores.score DESC, scores.player_id) AS row_no FROM scores ORDER BY scores.score DESC, scores.player_id",
      "SELECT s.player, s.score, RANK() OVER (ORDER BY s.score DESC) AS place, ROW_NUMBER() OVER (ORDER BY s.score DESC, s.player_id) AS row_no FROM dbo.scores AS s ORDER BY s.score DESC, s.player_id",
      "SELECT s.player, s.score, RANK() OVER (ORDER BY s.score DESC) place, ROW_NUMBER() OVER (ORDER BY s.score DESC, s.player_id) row_no FROM scores s ORDER BY row_no",
      "SELECT player_id, player, score, ROW_NUMBER() OVER (ORDER BY score DESC, player_id) AS row_no, RANK() OVER (ORDER BY score DESC) AS place FROM scores ORDER BY place, player_id",
      "SELECT player, score, RANK() OVER (ORDER BY score DESC) AS place, ROW_NUMBER() OVER (ORDER BY score DESC, player) AS row_no FROM scores ORDER BY score DESC, player",
    ];
    for (const query of equivalents) expect(failing(base(query)), query).toBe("");
  });
  it("explains a key inside the RANK window", () => {
    const checks = base("SELECT player, score, RANK() OVER (ORDER BY score DESC, player_id) AS place, ROW_NUMBER() OVER (ORDER BY score DESC, player_id) AS row_no FROM scores ORDER BY score DESC, player_id");
    expect(checks.map(item => item.pass)).toEqual([true, true, false, true, true]);
    expect(checks[2].detail).toContain("A key inside the RANK window");
    expect(checks[2].detail).toContain("Got Ravi 1, Suki 2, Tomas 3.");
  });
  it("explains wrong polarity", () => {
    const checks = base("SELECT player, score, RANK() OVER (ORDER BY score) AS place, ROW_NUMBER() OVER (ORDER BY score ASC, player_id) AS row_no FROM scores ORDER BY score DESC, player_id");
    expect(checks.map(item => item.pass)).toEqual([true, true, false, false, true]);
    expect(checks[2].detail).toContain("Wrong direction");
    expect(checks[2].detail).toContain("Got Ravi 2, Suki 2, Tomas 1.");
    expect(checks[3].detail).toContain("Wrong direction");
  });
  it("explains a ROW_NUMBER with no unique key, a wrong tie-break and an unwanted partition", () => {
    expect(base("SELECT player, score, RANK() OVER (ORDER BY score DESC) AS place, ROW_NUMBER() OVER (ORDER BY score DESC) AS row_no FROM scores ORDER BY score DESC, player_id")[3]).toMatchObject({ pass: false, detail: expect.stringContaining("may number them in either order") });
    expect(base("SELECT player, score, RANK() OVER (ORDER BY score DESC) AS place, ROW_NUMBER() OVER (ORDER BY score DESC, player_id DESC) AS row_no FROM scores ORDER BY score DESC, player_id")[3]).toMatchObject({ pass: false, detail: expect.stringContaining("Got Ravi 2, Suki 1, Tomas 3.") });
    expect(base("SELECT player, score, RANK() OVER (PARTITION BY player ORDER BY score DESC) AS place, ROW_NUMBER() OVER (ORDER BY score DESC, player_id) AS row_no FROM scores ORDER BY score DESC, player_id")[2]).toMatchObject({ pass: false, detail: expect.stringContaining("PARTITION BY player splits this single leaderboard") });
  });
  it("explains a missing or unstable final ORDER BY and missing pieces", () => {
    const inner = "SELECT player, score, RANK() OVER (ORDER BY score DESC) AS place, ROW_NUMBER() OVER (ORDER BY score DESC, player_id) AS row_no FROM scores";
    expect(base(inner)[4]).toMatchObject({ pass: false, detail: expect.stringContaining("No final ORDER BY") });
    expect(base(`${inner} ORDER BY score DESC`)[4]).toMatchObject({ pass: false, detail: expect.stringContaining("still ties") });
    expect(base(`${inner} ORDER BY player_id DESC`)[4]).toMatchObject({ pass: false, detail: expect.stringContaining("not the one asked for") });
    expect(base("SELECT player, RANK() OVER (ORDER BY score DESC) AS place FROM scores ORDER BY score DESC, player_id").map(item => item.pass)).toEqual([true, false, true, false, true]);
    expect(base("SELECT player, score, ROW_NUMBER() OVER (ORDER BY score DESC, player_id) AS row_no FROM scores ORDER BY row_no")[2].detail).toContain("ROW_NUMBER never repeats");
  });
});

describe("narrow grammar and safety", () => {
  const snapshot = JSON.stringify([QUIZ_DB, LEAGUE_DB]);
  const error = (query: string) => { const result = runWindowQuery(QUIZ_DB, query); return result.ok === false ? result.error : "accepted"; };
  it("rejects anything outside the modelled SELECT", () => {
    const refused: [string, string][] = [
      ["DELETE FROM scores", "read-only"], ["UPDATE scores SET score = 0", "allowed here"], ["DROP TABLE scores", "read-only"],
      ["SELECT player INTO copy FROM scores", "read-only"], ["EXEC sp_who", "read-only"],
      ["SELECT player FROM scores; SELECT player FROM scores", "One statement only"], ["SELECT player FROM scores;;", "One statement only"],
      ["SELECT player FROM scores -- note", "Comments"], ["SELECT player /* x */ FROM scores", "Comments"],
      ["SELECT player FROM scores WHERE player", "WHERE is not supported"], ["SELECT player FROM scores WHERE score > 80", "not allowed here"], ["SELECT player FROM scores JOIN scores", "JOIN is not supported"],
      ["SELECT * FROM scores", "by name"], ["SELECT TOP player FROM scores", "TOP is not supported"], ["SELECT TOP 1 player FROM scores", "Numbers"],
      ["SELECT player FROM (SELECT player FROM scores)", "a table name"], ["SELECT player FROM users", "Unknown table"], ["SELECT player FROM sys.scores", "Unknown table"],
      ["SELECT 'x' FROM scores", "Quoted text"], ["SELECT player FROM scores ORDER BY 1", "Numbers"], ["SELECT email FROM scores", "Unknown column email"],
      ["SELECT other.player FROM scores", "not this query's table"], ["SELECT DENSE_RANK() OVER (ORDER BY score) FROM scores", "DENSE_RANK() is not modelled"],
      ["SELECT RANK() FROM scores", "write OVER"], ["SELECT RANK() OVER () FROM scores", "needs ORDER BY inside OVER"], ["SELECT RANK(score) OVER (ORDER BY score) FROM scores", "takes nothing"],
      ["SELECT RANK() OVER (ORDER BY score PARTITION BY player) FROM scores", "goes before ORDER BY"], ["SELECT player score2 nope FROM scores", "Expected a comma or FROM"],
      ["player FROM scores", "Start with SELECT"], ["", "Start with SELECT"], [`SELECT player FROM scores ${" ".repeat(MAX_WINDOW_QUERY)}`, "under 300"], ["SELECT player\u0000 FROM scores", "not allowed"],
    ];
    for (const [query, reason] of refused) expect(error(query), query).toContain(reason);
  });
  it("never changes the fixtures, which are frozen", () => {
    for (const query of [QUIZ_WORKED, QUIZ_COMPARE, "DELETE FROM scores", "SELECT player FROM scores ORDER BY player DESC"]) runWindowQuery(QUIZ_DB, query);
    runWindowQuery(LEAGUE_DB, WINDOW_TRANSFER.solution);
    expect(JSON.stringify([QUIZ_DB, LEAGUE_DB])).toBe(snapshot);
    expect(Object.isFrozen(QUIZ_DB.scores.rows) && Object.isFrozen(QUIZ_DB.scores.rows[0]) && Object.isFrozen(LEAGUE_DB.results.rows[3])).toBe(true);
  });
  it("keeps tabs and line breaks usable within the length bound", () => {
    expect(error("SELECT\tplayer\n\tFROM\r\n\tscores\n")).toBe("accepted");
    expect(error(`${"\n".repeat(MAX_WINDOW_QUERY - 25)}SELECT player FROM scores`)).toBe("accepted");
  });
  it("reads a draft as empty, partial or ready without judging the answer", () => {
    expect(readDraft(QUIZ_DB, "  \n").state).toBe("empty");
    expect(readDraft(QUIZ_DB, "SELECT player, RANK()")).toMatchObject({ state: "partial", message: expect.stringContaining("write OVER") });
    expect(readDraft(QUIZ_DB, "SELECT player, RANK() OVER (ORDER BY score) AS p FROM scores")).toMatchObject({ state: "ready", message: "Complete query: 2 columns from scores, 1 window function, no final ORDER BY." });
  });
});

describe("typed transfer with two divisions", () => {
  it("uses names and scores that differ from the base mission, with ties in both divisions", () => {
    const rows = LEAGUE_DB.results.rows;
    const baseNames = QUIZ_DB.scores.rows.map(row => row[1]);
    const baseScores = QUIZ_DB.scores.rows.map(row => row[2]);
    expect(rows.some(row => baseNames.includes(row[1]) || baseScores.includes(row[3]))).toBe(false);
    for (const division of ["North", "South"]) {
      const points = rows.filter(row => row[2] === division).map(row => row[3]);
      expect(points).toHaveLength(4);
      expect(new Set(points).size).toBe(3);
    }
    expect(typedTransferFor(ID)).toBe(WINDOW_TRANSFER);
    expect(variantFor(ID)).toBeUndefined();
    expect(TRANSFERS).toHaveLength(8);
  });
  it("matches an independent calculation done one division at a time", () => {
    const result = table(LEAGUE_DB, WINDOW_TRANSFER.solution);
    const places = new Map(result.rows.map(row => [row[0], row[3]]));
    for (const division of ["North", "South"]) {
      const group = LEAGUE_DB.results.rows.filter(row => row[2] === division);
      for (const row of group) expect(places.get(row[1]), String(row[1])).toBe(1 + group.filter(other => other[3] > row[3]).length);
    }
    expect(result.rows.map(row => `${row[0]} ${row[3]}`)).toEqual(["Imani 1", "Jonas 1", "Keiko 3", "Luca 4", "Mirela 1", "Odile 2", "Nuno 2", "Pavel 4"]);
    expect(passed(transfer(WINDOW_TRANSFER.solution))).toBe(true);
  });
  it("accepts equivalents", () => {
    for (const query of [
      "select runner, division, points, rank() over (partition by division order by points desc) place from results order by division, points desc, runner_id;",
      "SELECT r.runner, r.division, r.points,\n\tRANK() OVER (PARTITION BY r.division ORDER BY r.points DESC) AS [place]\nFROM dbo.results r\nORDER BY r.division ASC, place, r.runner_id",
      "SELECT division, runner, runner_id, points, RANK() OVER (PARTITION BY division ORDER BY points DESC) FROM results ORDER BY division, points DESC, runner_id",
    ]) expect(failing(transfer(query)), query).toBe("");
  });
  it("explains a missing partition, wrong polarity, a key inside RANK and ROW_NUMBER used for places", () => {
    const tail = "FROM results ORDER BY division, points DESC, runner_id";
    const rank = (window: string) => transfer(`SELECT runner, division, points, ${window} AS place ${tail}`)[2];
    expect(rank("RANK() OVER (ORDER BY points DESC)")).toMatchObject({ pass: false, detail: "Missing PARTITION BY division: RANK treats all 8 rows as one league, so the numbering never restarts. For example, Imani gets 4 but should get 1." });
    expect(rank("RANK() OVER (PARTITION BY division ORDER BY points)").detail).toContain("Wrong direction");
    expect(rank("RANK() OVER (PARTITION BY division ORDER BY points DESC, runner_id)").detail).toContain("A key inside the RANK window");
    expect(rank("RANK() OVER (PARTITION BY division ORDER BY points DESC, runner_id)").detail).toContain("Jonas gets 2 but should get 1");
    expect(rank("RANK() OVER (PARTITION BY points ORDER BY points DESC)").detail).toContain("makes the wrong groups");
    expect(rank("ROW_NUMBER() OVER (PARTITION BY division ORDER BY points DESC, runner_id)").detail).toContain("ROW_NUMBER never repeats");
    expect(transfer("SELECT runner, division, points, RANK() OVER (PARTITION BY division ORDER BY points DESC) AS place FROM results ORDER BY division, points DESC")[3]).toMatchObject({ pass: false, detail: expect.stringContaining("End it with runner_id") });
  });
});

describe("review schedule for the typed mission", () => {
  const learned = () => enrol(freshMemory(), ID, D);
  it("queues a blank recall for the next day, then the fresh problem", () => {
    const memory = learned();
    expect(isDue(memory.topics[ID], D)).toBe(false);
    expect(memory.topics[ID].due).toBe(addDays(D, 1));
    expect(reviewKind(memory.topics[ID], ID)).toBe("recall");
    const first = gradeReview(memory, ID, true, addDays(D, 1));
    expect(first).toMatchObject({ outcome: "advanced", nextDue: addDays(D, 4) });
    expect(hasTransfer(ID)).toBe(true);
    expect(reviewKind(first.memory.topics[ID], ID)).toBe("transfer");
    const second = gradeReview(first.memory, ID, true, addDays(D, 4));
    expect(second.memory.topics[ID]).toMatchObject({ stage: 2, due: addDays(D, 11), recalled: 1, applied: 1, lapses: 0 });
  });
  it("does not advance after copy, hint or paste, even when the answer is right", () => {
    const due = addDays(D, 1);
    const helped = markAssisted(learned(), ID, due);
    expect(helped.topics[ID].assisted).toBe(true);
    const graded = gradeReview(restoreMemory(JSON.stringify(helped)), ID, true, due);
    expect(graded).toMatchObject({ outcome: "relearn", nextDue: addDays(due, 1) });
    expect(graded.memory.topics[ID]).toMatchObject({ stage: 0, recalled: 0, applied: 0, lapses: 1, assisted: false });
  });
  it("ignores a second grading and help marked when nothing is due", () => {
    const due = addDays(D, 1);
    const first = gradeReview(learned(), ID, false, due);
    const again = gradeReview(first.memory, ID, true, due);
    expect(again.outcome).toBe("ignored");
    expect(again.memory).toBe(first.memory);
    expect(markAssisted(learned(), ID, D)).toEqual(learned());
  });
});

describe("old saves and backup", () => {
  const v1 = JSON.stringify({ version: 1, missions: {
    "web-signup": { solved: true, attempts: 2, hints: 1, input: { answers: { label: "label", type: "email", alt: "empty", submit: "button" } } },
    "sql-overdue": { solved: true, attempts: 1, hints: 0, input: { query: "SELECT member, title FROM loans WHERE returned = false AND days_out > 14 ORDER BY days_out DESC" } },
    "access-rbac": { solved: false, attempts: 3, hints: 2, input: { answers: {} } },
  } });
  it("keeps the same storage keys and restores known version 1 entries untouched", () => {
    expect(PRACTICE_KEY).toBe("aiblty.practice-hub.v1");
    expect(MEMORY_KEY).toBe("aiblty.practice-memory.v1");
    const progress = restoreProgress(v1);
    expect(progress.missions["web-signup"]).toEqual(JSON.parse(v1).missions["web-signup"]);
    expect(progress.missions["sql-overdue"]).toEqual(JSON.parse(v1).missions["sql-overdue"]);
    expect(progress.missions["access-rbac"]).toMatchObject({ solved: false, attempts: 3, hints: 2 });
    expect(progress.missions[ID]).toBeUndefined();
    const memory = migrateMemory(freshMemory(), progress, D);
    expect(Object.keys(memory.topics).sort()).toEqual(["sql-overdue", "web-signup"]);
  });
  it("still accepts a backup written before the eleventh mission existed", () => {
    const progress = restoreProgress(v1);
    const old = createBackup(progress, migrateMemory(freshMemory(), progress, D), new Date(`${D}T10:00:00Z`));
    const result = readBackup(old);
    expect(result.ok === true && result.solved).toBe(2);
  });
  it("round-trips the typed mission, its saved query and its review state", () => {
    const typed = "SELECT player, score,\n\tRANK() OVER (ORDER BY score DESC) AS place,\n\tROW_NUMBER() OVER (ORDER BY score DESC, player_id) AS row_no\nFROM scores\nORDER BY score DESC, player_id";
    const solved = recordAttempt(restoreProgress(v1), windowMission, { query: typed });
    expect(passed(solved.checks)).toBe(true);
    const reloaded = restoreProgress(JSON.stringify(solved.progress));
    expect(reloaded.missions[ID]).toEqual({ solved: true, attempts: 1, hints: 0, input: { query: typed } });
    const memory = gradeReview(markAssisted(enrol(migrateMemory(freshMemory(), reloaded, D), ID, D), ID, addDays(D, 1)), ID, true, addDays(D, 1)).memory;
    const result = readBackup(createBackup(reloaded, memory, new Date(`${D}T10:00:00Z`)));
    expect(result.ok).toBe(true);
    if (result.ok === true) {
      expect(result.progress).toEqual(reloaded);
      expect(result.memory).toEqual(memory);
      expect(result.solved).toBe(3);
    }
    const tampered = JSON.parse(JSON.stringify(solved.progress));
    tampered.missions[ID].input.query = "SELECT player FROM scores";
    expect(restoreProgress(JSON.stringify(tampered)).missions[ID].solved).toBe(false);
    expect(evaluateMission(windowMission, { query: "DROP TABLE scores" })[0]).toMatchObject({ pass: false });
    expect(freshProgress().missions[ID]).toBeUndefined();
  });
});
