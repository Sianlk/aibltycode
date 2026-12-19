import { describe, expect, it } from "vitest";
import { MISSIONS, PRACTICE_KEY, freshProgress, passed, recordAttempt, restoreProgress } from "./practiceMissions";
import { INTERVALS, MEMORY_KEY, addDays, createBackup, enrol, evidenceFor, freshMemory, gradeReview, markAssisted, readBackup, restoreMemory, reviewKind, type PracticeMemory } from "./practiceMemory";
import { typedAttempt } from "./practicePredict";
import type { Database } from "./practiceSql";
import { BOOKINGS_DB, BOOKINGS_UNSEEN, RULE_A_QUERY, RULE_A_SHOWN, RULE_B_QUERY, RULE_B_SHOWN, RULE_B_UNSEEN, TOPN_REFERENCES, TOPN_TRANSFER, checkTopN } from "./practiceTopNMission";
import { MAX_TOPN_QUERY, readTopNDraft, runTopNQuery } from "./practiceTopNSql";
import { TYPED_TRANSFERS, hasTransfer, typedStage, typedStages, typedTransferFor } from "./practiceTransfers";
import { QUIZ_WORKED, WINDOW_TRANSFER, windowMission } from "./practiceWindowMission";

const ID = "sql-window-rank";
const D = "2026-12-19";
const inner = (window: string, name = "rn") => `SELECT customer_id, booking_count, booking_value, ${window} AS ${name} FROM bookings`;
const wrap = (window: string, tail = "WHERE rn <= 3 ORDER BY rn") => `SELECT customer_id, booking_count, booking_value FROM (${inner(window)}) AS ranked ${tail}`;
const ids = (database: Database, query: string) => {
  const result = runTopNQuery(database, query);
  if (result.ok === false) throw new Error(result.error);
  return result.rows.map(row => row[0]);
};
const error = (query: string) => { const result = runTopNQuery(BOOKINGS_DB, query); return result.ok === false ? result.error : "accepted"; };
const failing = (query: string) => checkTopN(query).filter(check => !check.pass);
const names = (query: string) => failing(query).map(check => check.name.split(/[:,]/)[0]);
// Reaches the later stage the honest way: learn, recall, two-division problem, recall again.
const laterStageDue = () => {
  let memory = enrol(freshMemory(), ID, D);
  const days: string[] = [];
  let day = addDays(D, 1);
  for (let step = 0; step < 3; step++) {
    days.push(day);
    const graded = gradeReview(memory, ID, true, day);
    expect(graded.outcome).toBe("advanced");
    memory = graded.memory;
    day = graded.nextDue;
  }
  return { memory, day, days };
};

describe("booking fixtures and the two business rules", () => {
  it("uses exactly the agreed made-up rows, stored out of order and frozen", () => {
    const canonical = [[101, 9, 1200], [102, 8, 950], [103, 6, 700], [104, 6, 700], [105, 4, 1100]];
    expect(BOOKINGS_DB.bookings.columns).toEqual(["customer_id", "booking_count", "booking_value"]);
    expect([...BOOKINGS_DB.bookings.rows].sort((a, b) => Number(a[0]) - Number(b[0]))).toEqual(canonical);
    expect(BOOKINGS_DB.bookings.rows).not.toEqual(canonical);
    const second = [...BOOKINGS_UNSEEN.bookings.rows].sort((a, b) => Number(a[0]) - Number(b[0]));
    expect(second).toEqual(canonical.map(row => (row[0] === 104 ? [104, 6, 701] : row)));
    expect(BOOKINGS_UNSEEN.bookings.rows.map(row => row[0])).not.toEqual(BOOKINGS_DB.bookings.rows.map(row => row[0]));
    expect(Object.isFrozen(BOOKINGS_DB.bookings.rows[0])).toBe(true);
    expect(() => { (BOOKINGS_UNSEEN.bookings.rows as unknown[]).push([106, 9, 9]); }).toThrow();
  });
  it("rule A (RANK on booking count only) recognises everyone sharing third: 101 to 104", () => {
    expect(ids(BOOKINGS_DB, RULE_A_QUERY)).toEqual([101, 102, 103, 104]);
    expect(RULE_A_SHOWN).toEqual([101, 102, 103, 104]);
    expect(ids(BOOKINGS_UNSEEN, RULE_A_QUERY)).toEqual([101, 102, 103, 104]);
  });
  it("rule B awards exactly three: 101 to 103, and 101, 102, 104 when 104's value becomes 701", () => {
    expect(ids(BOOKINGS_DB, RULE_B_QUERY)).toEqual([101, 102, 103]);
    expect(ids(BOOKINGS_UNSEEN, RULE_B_QUERY)).toEqual([101, 102, 104]);
    expect(RULE_B_SHOWN).toEqual([101, 102, 103]);
    expect(RULE_B_UNSEEN).toEqual([101, 102, 104]);
    expect(passed(checkTopN(RULE_B_QUERY))).toBe(true);
    expect(checkTopN(RULE_B_QUERY)).toHaveLength(6);
    expect(RULE_B_QUERY.length).toBeLessThan(MAX_TOPN_QUERY);
  });
  it("gives the same answers however the input rows are shuffled", () => {
    const rows = BOOKINGS_UNSEEN.bookings.rows;
    for (const order of [[0, 1, 2, 3, 4], [4, 3, 2, 1, 0], [3, 0, 4, 1, 2], [1, 3, 0, 2, 4], [2, 4, 1, 0, 3]]) {
      const shuffled: Database = { bookings: { columns: BOOKINGS_UNSEEN.bookings.columns, rows: order.map(n => rows[n]) } };
      expect(ids(shuffled, RULE_B_QUERY)).toEqual([101, 102, 104]);
      expect(ids(shuffled, RULE_A_QUERY)).toEqual([101, 102, 103, 104]);
    }
  });
});

describe("equivalent safe ways to write rule B", () => {
  const W = "ROW_NUMBER() OVER (ORDER BY booking_count DESC, booking_value DESC, customer_id)";
  it.each([
    ["a WITH query", `WITH ranked AS (${inner(W)}) SELECT customer_id, booking_count, booking_value FROM ranked WHERE rn <= 3 ORDER BY rn`],
    ["lower case, new lines and tabs", `select customer_id, booking_count, booking_value\nfrom (\n\tselect customer_id, booking_count, booking_value,\n\t\trow_number() over (order by booking_count desc, booking_value desc, customer_id asc) as rn\n\tfrom bookings\n) as t\nwhere rn <= 3\norder by rn;`],
    ["alias without AS and qualified names", `SELECT r.customer_id, r.booking_count, r.booking_value FROM (SELECT b.customer_id, b.booking_count, b.booking_value, ROW_NUMBER() OVER (ORDER BY b.booking_count DESC, b.booking_value DESC, b.customer_id) place_no FROM dbo.bookings b) r WHERE r.place_no <= 3 ORDER BY r.place_no`],
    ["square brackets", `SELECT [customer_id], [booking_count], [booking_value] FROM (${inner(W)}) AS [ranked] WHERE [rn] <= 3 ORDER BY [rn]`],
    ["less than four", wrap(W, "WHERE rn < 4 ORDER BY rn")],
    ["number on the left", wrap(W, "WHERE 3 >= rn ORDER BY rn")],
    ["BETWEEN 1 AND 3", wrap(W, "WHERE rn BETWEEN 1 AND 3 ORDER BY rn")],
    ["final ORDER BY spelled out with the unique key", wrap(W, "WHERE rn <= 3 ORDER BY booking_count DESC, booking_value DESC, customer_id")],
    ["row number also shown, with outer aliases", `SELECT customer_id AS id, booking_count, booking_value, rn AS award FROM (${inner(W)}) AS ranked WHERE rn <= 3 ORDER BY award`],
    ["WITH query read through an alias", `WITH top_list AS (${inner(W)}) SELECT x.customer_id, x.booking_count, x.booking_value FROM top_list AS x WHERE x.rn <= 3 ORDER BY x.rn ASC;`],
  ])("accepts %s", (_, query) => {
    expect(failing(query)).toEqual([]);
    expect(ids(BOOKINGS_DB, query)).toEqual([101, 102, 103]);
    expect(ids(BOOKINGS_UNSEEN, query)).toEqual([101, 102, 104]);
  });
});

describe("targeted explanations for wrong repairs", () => {
  it("treats RANK on booking count as a different business rule, not a broken function", () => {
    const checks = failing(wrap("RANK() OVER (ORDER BY booking_count DESC)"));
    expect(checks[0].detail).toMatch(/This is rule A.*101, 102, 103, 104.*RANK is not broken.*exactly three, which is rule B/);
    expect(checks[1].detail).toMatch(/Returned 101, 102, 103, 104/);
    expect(failing(wrap("RANK() OVER (ORDER BY booking_count DESC, booking_value DESC, customer_id)"))[0].detail).toMatch(/cannot promise exactly three/);
  });
  it("catches a missing secondary value only because the second rows change it", () => {
    const query = wrap("ROW_NUMBER() OVER (ORDER BY booking_count DESC, customer_id)");
    expect(ids(BOOKINGS_DB, query)).toEqual([101, 102, 103]);
    expect(ids(BOOKINGS_UNSEEN, query)).toEqual([101, 102, 103]);
    expect(names(query)).toEqual(["Numbers customers by bookings", "Still right on a second set of rows", "A final ORDER BY shows first to third"]);
    expect(failing(query)[0].detail).toMatch(/booking_value is missing as the second key/);
    expect(failing(query)[1].detail).toMatch(/returned 101, 102, 103\. Expected 101, 102, 104, because 104 now beats 103/);
  });
  it("catches each wrong sign", () => {
    const value = wrap("ROW_NUMBER() OVER (ORDER BY booking_count DESC, booking_value ASC, customer_id)");
    expect(ids(BOOKINGS_DB, value)).toEqual([101, 102, 103]);
    expect(ids(BOOKINGS_UNSEEN, value)).toEqual([101, 102, 103]);
    expect(failing(value)[0].detail).toMatch(/Wrong direction on booking_value/);
    const id = wrap("ROW_NUMBER() OVER (ORDER BY booking_count DESC, booking_value DESC, customer_id DESC)");
    expect(ids(BOOKINGS_DB, id)).toEqual([101, 102, 104]);
    expect(failing(id)[0].detail).toMatch(/Wrong direction on customer_id.*104 ahead of 103/);
    expect(names(id)).toContain("Awards exactly three on the rows shown");
    const count = wrap("ROW_NUMBER() OVER (ORDER BY booking_count, booking_value DESC, customer_id)");
    expect(failing(count)[0].detail).toMatch(/Wrong direction on booking_count/);
    expect(ids(BOOKINGS_DB, count)).toEqual([105, 103, 104]);
  });
  it("catches a wrong or missing key and an unsettled tie", () => {
    expect(failing(wrap("ROW_NUMBER() OVER (ORDER BY booking_value DESC, booking_count DESC, customer_id)"))[0].detail).toMatch(/order by booking_count first, not booking_value/);
    const tied = failing(wrap("ROW_NUMBER() OVER (ORDER BY booking_count DESC)"));
    expect(tied[0].detail).toMatch(/still ties: 103 and 104/);
    expect(tied[1].detail).toMatch(/depends on the order the database happens to read them in/);
    expect(failing(wrap("ROW_NUMBER() OVER (ORDER BY booking_count DESC, booking_value DESC)"))[0].detail).toMatch(/End the window's ORDER BY with a key no two rows share: customer_id/);
    expect(failing(wrap("ROW_NUMBER() OVER (PARTITION BY booking_count ORDER BY booking_count DESC, booking_value DESC, customer_id)"))[0].detail).toMatch(/remove PARTITION BY/);
  });
  it("catches a wrong filter and an unstable display", () => {
    const W = "ROW_NUMBER() OVER (ORDER BY booking_count DESC, booking_value DESC, customer_id)";
    expect(failing(wrap(W, "WHERE rn <= 4 ORDER BY rn"))[0].detail).toMatch(/keeps 4 rows\. Keep numbers 1 to 3/);
    expect(failing(wrap(W, "ORDER BY rn"))[0].detail).toMatch(/no outer WHERE, so every customer is listed/);
    expect(failing(wrap(W, "WHERE booking_count <= 3 ORDER BY rn"))[0].detail).toMatch(/plain column/);
    expect(failing(wrap(W, "WHERE rn <= 3"))).toMatchObject([{ detail: expect.stringMatching(/No final ORDER BY.*any order/) }]);
    expect(failing(wrap(W, "WHERE rn <= 3 ORDER BY booking_count DESC"))).toMatchObject([{ detail: expect.stringMatching(/could still tie on other data/) }]);
    expect(failing(wrap(W, "WHERE rn <= 3 ORDER BY rn DESC"))).toMatchObject([{ detail: expect.stringMatching(/not first to third/) }]);
    expect(failing(`SELECT customer_id FROM (${inner(W)}) AS r WHERE rn <= 3 ORDER BY rn`)[0].detail).toMatch(/Add booking_count, booking_value/);
  });
});

describe("the reader is narrow, read-only and never runs learner text", () => {
  const W = "ROW_NUMBER() OVER (ORDER BY booking_count DESC, booking_value DESC, customer_id)";
  it.each([
    ["DELETE FROM bookings", /read-only, so DELETE/],
    [`${RULE_B_QUERY}; DROP TABLE bookings`, /One statement only/],
    [`${RULE_B_QUERY} -- note`, /Comments are not supported/],
    [`SELECT customer_id, ${W} AS rn FROM bookings WHERE rn <= 3`, /WHERE runs before window functions are numbered/],
    ["SELECT customer_id, booking_count FROM bookings WHERE rn <= 3", /cannot be filtered in the SELECT that creates it/],
    [wrap(W, `WHERE ${W} <= 3 ORDER BY rn`), /cannot be written inside WHERE/],
    [`SELECT TOP 3 customer_id FROM bookings ORDER BY booking_count DESC`, /TOP is a row-limiting shortcut/],
    [`${wrap(W, "ORDER BY rn")} FETCH FIRST 3 ROWS ONLY`, /FETCH is a row-limiting shortcut/],
    [`SELECT customer_id FROM (${inner(W)}) WHERE rn <= 3`, /SQL Server needs a name for a derived table/],
    [`SELECT customer_id FROM (${inner(W)} ORDER BY rn) AS r WHERE rn <= 3`, /ORDER BY inside a derived table or WITH query is not allowed/],
    [`SELECT customer_id FROM (SELECT customer_id, ${W} FROM bookings) AS r WHERE rn <= 3`, /Give the window function a name/],
    [wrap(W, "WHERE rn <= 3 AND rn >= 1 ORDER BY rn"), /One condition only/],
    [wrap(W, "WHERE rn <= '3' ORDER BY rn"), /Quoted text is not needed/],
    [wrap(W, "WHERE rn <= 3.5 ORDER BY rn"), /whole number/],
    [wrap(W, "WHERE rn <= 99999 ORDER BY rn"), /whole number/],
    [wrap(W, "WHERE rn <= 3 OR rn = 5 ORDER BY rn"), /OR is not supported/],
    [wrap(W, "WHERE missing <= 3 ORDER BY rn"), /Unknown column missing\. The numbered SELECT provides: customer_id, booking_count, booking_value, rn/],
    [wrap(W, "WHERE other.rn <= 3 ORDER BY rn"), /"other" is not a name in the outer query\. Use ranked/],
    [`SELECT customer_id FROM (SELECT customer_id, DENSE_RANK() OVER (ORDER BY booking_count DESC) AS d FROM bookings) AS r WHERE d <= 3`, /Inside the brackets: DENSE_RANK\(\) is not modelled/],
    [`SELECT customer_id FROM (SELECT customer_id FROM payments) AS r`, /Inside the brackets: Unknown table/],
    [`SELECT customer_id FROM (SELECT customer_id FROM (SELECT customer_id FROM bookings) AS a) AS b`, /Inside the brackets/],
    [`WITH a AS (${inner(W)}) SELECT customer_id FROM bookings`, /must read FROM a/],
    [`SELECT * FROM (${inner(W)}) AS r WHERE rn <= 3`, /instead of \*/],
    [`SELECT customer_id FROM (${inner(W)}`, /bracket is still open/],
    ["", /Start with SELECT or WITH/],
    [`${RULE_B_QUERY}${" ".repeat(MAX_TOPN_QUERY)}`, /under 400 characters/],
    ["SELECT customer_id\u0000 FROM (x) AS y", /is not allowed here/],
  ])("refuses %s", (query, message) => {
    expect(error(query)).toMatch(message);
    expect(checkTopN(query)).toMatchObject([{ pass: false }]);
  });
  it("leaves the rows untouched and reads a draft without saying what it returns", () => {
    const before = JSON.stringify([BOOKINGS_DB, BOOKINGS_UNSEEN]);
    for (const query of [RULE_B_QUERY, RULE_A_QUERY, "DELETE FROM bookings", "x"]) { runTopNQuery(BOOKINGS_DB, query); checkTopN(query); }
    expect(JSON.stringify([BOOKINGS_DB, BOOKINGS_UNSEEN])).toBe(before);
    expect(readTopNDraft(BOOKINGS_DB, "  ")).toMatchObject({ state: "empty" });
    expect(readTopNDraft(BOOKINGS_DB, "SELECT customer_id FROM (")).toMatchObject({ state: "partial" });
    for (const query of [RULE_B_QUERY, RULE_A_QUERY]) {
      const draft = readTopNDraft(BOOKINGS_DB, query);
      expect(draft.state).toBe("ready");
      expect(draft.message).toMatch(/derived table with 1 window function, an outer WHERE and a final ORDER BY/);
      expect(draft.message).not.toMatch(/10[1-5]|correct|right|wrong/i);
    }
    expect(error(`${"\n".repeat(120)}${RULE_B_QUERY}`)).toBe("accepted");
  });
});

describe("the later stage inside the existing review", () => {
  const predict = TOPN_TRANSFER.predict[0];
  it("is a second stage of the ranking mission, not a twelfth mission", () => {
    expect(MISSIONS).toHaveLength(22);
    expect(MISSIONS[10]).toBe(windowMission);
    expect(TYPED_TRANSFERS).toEqual([WINDOW_TRANSFER, TOPN_TRANSFER]);
    expect(typedStages(ID)).toHaveLength(2);
    expect(typedTransferFor(ID)).toBe(WINDOW_TRANSFER);
    expect(typedTransferFor(ID, 0)).toBe(WINDOW_TRANSFER);
    expect(typedTransferFor(ID, 1)).toBe(TOPN_TRANSFER);
    expect(typedTransferFor(ID, 7)).toBe(TOPN_TRANSFER);
    expect(typedStage(ID, -3)).toBe(0);
    expect(typedTransferFor("web-signup", 3)).toBeUndefined();
    expect(hasTransfer(ID)).toBe(true);
    expect([PRACTICE_KEY, MEMORY_KEY, INTERVALS]).toEqual(["aiblty.practice-hub.v1", "aiblty.practice-memory.v1", [1, 3, 7, 14]]);
    expect(TOPN_REFERENCES.map(item => item.url)).toContain("https://docs.oracle.com/en/database/oracle/oracle-database/26/sqlrf/ROW_NUMBER.html");
    expect(TOPN_TRANSFER.note).toMatch(/Dialect: SQL Server \(T-SQL\)/);
  });
  it("arrives only after the two-division stage is applied, at least 11 days after learning", () => {
    const { memory, day, days } = laterStageDue();
    expect(days).toEqual([addDays(D, 1), addDays(D, 4), addDays(D, 11)]);
    expect(day).toBe(addDays(D, 25));
    expect(memory.topics[ID]).toMatchObject({ reviews: 3, recalled: 2, applied: 1, stage: 3 });
    expect(reviewKind(memory.topics[ID], ID)).toBe("transfer");
    expect(typedTransferFor(ID, memory.topics[ID].applied)).toBe(TOPN_TRANSFER);
    // Missing the two-division problem keeps it as the stage: the later one stays locked.
    const recalled = gradeReview(enrol(freshMemory(), ID, D), ID, true, addDays(D, 1)).memory;
    const missed = gradeReview(recalled, ID, false, addDays(D, 4)).memory;
    const again = gradeReview(missed, ID, true, addDays(D, 5)).memory;
    expect(reviewKind(again.topics[ID], ID)).toBe("transfer");
    expect(typedTransferFor(ID, again.topics[ID].applied)).toBe(WINDOW_TRANSFER);
  });
  it("asks for one consequence of rule A without giving it away", () => {
    expect(TOPN_TRANSFER.predict).toHaveLength(1);
    expect(predict.choices.filter(choice => choice.wrong === undefined).map(choice => choice.label)).toEqual([`4 customers: ${RULE_A_SHOWN.join(", ")}`]);
    const before = [TOPN_TRANSFER.title, TOPN_TRANSFER.scenario, TOPN_TRANSFER.goal, TOPN_TRANSFER.note, predict.label].join(" ");
    expect(before).not.toMatch(/share|both have|701|ROW_NUMBER|RANK\(|derived table \(|rn <=/);
    expect(new Set(predict.choices.map(choice => choice.wrong)).size).toBe(4);
    for (const choice of predict.choices.filter(item => item.wrong)) expect(choice.wrong).toMatch(/four customers, 101 to 104/);
    expect(predict.good).toMatch(/working as designed, not a fault/);
  });
  it("is not an attempt while the prediction or the query is missing", () => {
    expect(typedAttempt(TOPN_TRANSFER, {}, RULE_B_QUERY)).toBeNull();
    expect(typedAttempt(TOPN_TRANSFER, { "rule-a": "9" }, RULE_B_QUERY)).toBeNull();
    expect(typedAttempt(TOPN_TRANSFER, { "rule-a": "4" }, " \n\t ")).toBeNull();
  });
  it("counts a right prediction with a right repair as applied once; repeats change nothing", () => {
    const { memory, day } = laterStageDue();
    const attempt = typedAttempt(TOPN_TRANSFER, { "rule-a": "4" }, RULE_B_QUERY);
    expect(attempt).toMatchObject({ queryPass: true, predictionPass: true, pass: true });
    const graded = gradeReview(memory, ID, attempt.pass, day);
    expect(graded).toMatchObject({ outcome: "advanced", nextDue: addDays(day, 14) });
    expect(graded.memory.topics[ID]).toMatchObject({ applied: 2, recalled: 2, lapses: 0 });
    const twice = gradeReview(graded.memory, ID, true, day);
    expect(twice.outcome).toBe("ignored");
    expect(twice.memory).toBe(graded.memory);
  });
  it("never counts a wrong prediction, a wrong repair or help as independent applied mastery", () => {
    const { memory, day } = laterStageDue();
    for (const value of ["3", "2", "5"]) {
      const attempt = typedAttempt(TOPN_TRANSFER, { "rule-a": value }, RULE_B_QUERY);
      expect(attempt).toMatchObject({ queryPass: true, predictionPass: false, pass: false });
      const graded = gradeReview(memory, ID, attempt.pass, day);
      expect(graded).toMatchObject({ outcome: "relearn", nextDue: addDays(day, 1) });
      expect(graded.memory.topics[ID]).toMatchObject({ applied: 1, lapses: 1, stage: 0 });
      expect(gradeReview(graded.memory, ID, true, day).memory.topics[ID].applied).toBe(1);
    }
    const ruleA = typedAttempt(TOPN_TRANSFER, { "rule-a": "4" }, RULE_A_QUERY);
    expect(ruleA).toMatchObject({ queryPass: false, predictionPass: true, pass: false });
    expect(gradeReview(memory, ID, ruleA.pass, day).memory.topics[ID].applied).toBe(1);
    const helped = restoreMemory(JSON.stringify(markAssisted(memory, ID, day)));
    const assisted = gradeReview(helped, ID, typedAttempt(TOPN_TRANSFER, { "rule-a": "4" }, RULE_B_QUERY).pass, day);
    expect(assisted).toMatchObject({ outcome: "relearn", nextDue: addDays(day, 1) });
    expect(assisted.memory.topics[ID]).toMatchObject({ applied: 1, lapses: 1, assisted: false });
  });
  it("keeps old saves: earlier progress and review entries load unchanged and pick the right stage", () => {
    const oldProgress = JSON.stringify({ version: 1, missions: { [ID]: { solved: true, attempts: 2, hints: 1, input: { query: QUIZ_WORKED } }, "web-signup": { solved: true, attempts: 1, hints: 0, input: { answers: { label: "label", type: "email", alt: "empty", submit: "button" } } } } });
    const progress = restoreProgress(oldProgress);
    expect(progress.missions[ID]).toMatchObject({ solved: true, attempts: 2, hints: 1 });
    expect(progress.missions["web-signup"].solved).toBe(true);
    const topic = (applied: number) => ({ stage: 1, due: D, learnedOn: "2026-12-01", reviews: 3, recalled: 1, applied, lapses: 1, lastGradedOn: "2026-12-16", assisted: false });
    const old: PracticeMemory = { version: 1, topics: { [ID]: topic(1) } };
    const loaded = restoreMemory(JSON.stringify(old));
    expect(loaded).toEqual(old);
    expect(typedTransferFor(ID, loaded.topics[ID].applied)).toBe(TOPN_TRANSFER);
    expect(typedTransferFor(ID, restoreMemory(JSON.stringify({ version: 1, topics: { [ID]: topic(0) } })).topics[ID].applied)).toBe(WINDOW_TRANSFER);
    expect(evidenceFor(progress, loaded, ID)).toEqual({ practised: true, recalled: true, applied: true });
    const after = gradeReview(loaded, ID, true, D).memory;
    const text = createBackup(progress, after, new Date(`${D}T10:00:00Z`));
    expect(Object.keys(JSON.parse(text))).toEqual(["app", "format", "exportedAt", "progress", "memory"]);
    const result = readBackup(text);
    expect(result.ok === true && result.memory).toEqual(after);
    expect(result.ok === true && result.progress).toEqual(progress);
    expect(recordAttempt(freshProgress(), windowMission, { query: QUIZ_WORKED }).progress.missions[ID].solved).toBe(true);
  });
});
