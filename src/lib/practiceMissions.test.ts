import { describe, expect, it } from "vitest";
import { runQuery } from "./practiceSql";
import {
  LIBRARY_DB, MISSIONS, SHOP_DB, TRACKS, evaluateMission, freshProgress, missionsFor, passed, practiceHubEnabled, recordAttempt,
  resetMission, restoreProgress, revealHint, simulateTotal, solvedCount, type Mission, type SlotMission,
} from "./practiceMissions";

const byId = (id: string) => MISSIONS.find(mission => mission.id === id) as Mission;
import { TYPED_ANSWERS } from "./practiceTyped.fixtures";
const solutions: Record<string, Record<string, string>> = {
  "web-signup": { label: "label", type: "email", alt: "empty", submit: "button" },
  "web-basket": { start: "0", comparison: "<", operator: "+=" },
  "erd-library": { "member-loan": "one-many", "book-loan": "one-many", keys: "Loan", direct: "via" },
  "ops-change-window": { "job-snapshot": "prepare", "job-patch": "change", "job-validate": "verify", "job-rollback": "recover", step1: "snapshot", step2: "patch", step3: "validate", rollback: "fail" },
  "ops-team-folder": { owner: "mori", group: "tidewatch", mode: "770", setgid: "on" },
  "access-rbac": { role: "reader", scope: "rg-reports", flag: "vendor" },
  "access-signin-triage": { a1: "first", a2: "next", a3: "close", verify: "call", contain: "revoke" },
  "erd-normalise": { order_date: "Order", customer_name: "Customer", customer_email: "Customer", product_name: "Product", unit_price: "Product", quantity: "OrderLine" },
};
const inputFor = (mission: Mission) => (mission.kind === "sql" ? { query: mission.solution } : mission.kind === "typed" ? { query: TYPED_ANSWERS[mission.id].task } : { answers: solutions[mission.id] });

describe("practice catalogue", () => {
  it("has two missions in each of the five tracks plus the typed SQL progression, with layered hints and a memory cue", () => {
    expect(TRACKS.map(track => track.id)).toEqual(["web", "sql", "erd", "ops", "access", "python", "java", "terminal"]);
    expect(TRACKS.map(track => missionsFor(track.id).length)).toEqual([6, 5, 3, 3, 3, 4, 3, 4]);
    // The first eleven missions keep their ids and order, so saves made before the typed missions still load.
    expect(MISSIONS.slice(6, 11).map(mission => mission.id)).toEqual(["ops-change-window", "ops-team-folder", "access-rbac", "access-signin-triage", "sql-window-rank"]);
    expect(new Set(MISSIONS.map(mission => mission.id)).size).toBe(31);
    expect(MISSIONS.slice(0, 6).map(mission => mission.id)).toEqual(["web-signup", "web-basket", "sql-overdue", "sql-join", "erd-library", "erd-normalise"]);
    for (const mission of MISSIONS) { expect(mission.hints.length).toBeGreaterThanOrEqual(3); expect(mission.cue).not.toBe(""); }
  });
  it("every mission is solvable by its reference answer", () => {
    for (const mission of MISSIONS) expect(passed(evaluateMission(mission, inputFor(mission))), mission.id).toBe(true);
  });
  it("each slot mission has exactly one passing combination", () => {
    for (const mission of MISSIONS.filter((item): item is SlotMission => item.kind === "slots")) {
      let combos: Record<string, string>[] = [{}];
      for (const slot of mission.slots) combos = combos.flatMap(combo => slot.options.map(option => ({ ...combo, [slot.id]: option.value })));
      expect(combos.filter(answers => passed(mission.evaluate(answers))), mission.id).toEqual([solutions[mission.id]]);
    }
  });
  it("incomplete or unknown slot answers produce no verdict", () => {
    expect(evaluateMission(byId("web-signup"), { answers: { label: "label" } })).toEqual([]);
    expect(evaluateMission(byId("web-signup"), { answers: { ...solutions["web-signup"], submit: "<script>" } })).toEqual([]);
  });
});

describe("basket loop simulation", () => {
  it("reproduces the common loop bugs", () => {
    expect(simulateTotal("0", "<", "+=", [2, 3, 5])).toBe("10");
    expect(simulateTotal("1", "<", "+=", [2, 3, 5])).toBe("11");
    expect(simulateTotal('""', "<", "+=", [2, 3, 5])).toBe('"235"');
    expect(simulateTotal("0", "<=", "+=", [2, 3, 5])).toBe("NaN");
    expect(simulateTotal("0", "<", "=", [2, 3, 5])).toBe("5");
    expect(simulateTotal("0", "<", "=", [])).toBe("0");
  });
  it("explains a failing test with expected and actual values", () => {
    const checks = evaluateMission(byId("web-basket"), { answers: { start: "1", comparison: "<", operator: "+=" } });
    expect(checks.map(item => item.pass)).toEqual([false, false, false]);
    expect(checks[0].detail).toBe("Expected 10, got 11.");
  });
});

describe("read-only SQL engine", () => {
  const rows = (query: string) => { const result = runQuery(LIBRARY_DB, query); if (result.ok === false) throw new Error(result.error); return result.rows; };
  const error = (query: string, database = LIBRARY_DB) => { const result = runQuery(database, query); return result.ok === false ? result.error : ""; };
  it("filters, sorts, limits and counts synthetic rows", () => {
    expect(rows("select title from loans where days_out > 14 and returned = false order by days_out desc")).toEqual([["The Slow Garden"], ["Maps of Nowhere"], ["Tides and Kites"]]);
    expect(rows("SELECT member FROM loans WHERE member = 'asha'")).toEqual([["Asha"], ["Asha"]]);
    expect(rows("SELECT id FROM loans ORDER BY days_out LIMIT 2")).toEqual([[5], [2]]);
    expect(rows("SELECT COUNT(*) FROM loans WHERE returned = true")).toEqual([[2]]);
    expect(rows("SELECT * FROM loans")).toHaveLength(7);
  });
  it("joins two tables and requires qualified names for ambiguous columns", () => {
    const result = runQuery(SHOP_DB, "SELECT name, total FROM orders JOIN customers ON orders.customer_id = customers.id WHERE city = 'Leeds' AND total > 50 ORDER BY total DESC");
    expect(result.ok === true && result.rows).toEqual([["Hana", 120], ["Farah", 72], ["Farah", 55]]);
    expect(error("SELECT id FROM orders JOIN customers ON orders.customer_id = customers.id", SHOP_DB)).toMatch(/both tables/);
  });
  it("refuses writes, multiple statements, comments and unsupported input", () => {
    for (const query of ["DELETE FROM loans", "DROP TABLE loans", "UPDATE loans SET returned = true", "INSERT INTO loans VALUES (1)", "SELECT * FROM loans WHERE id IN (DELETE FROM loans)"]) expect(error(query), query).toMatch(/read-only/);
    expect(error("SELECT * FROM loans; SELECT * FROM loans")).toMatch(/semicolons/);
    expect(error("SELECT * FROM loans -- hi")).toMatch(/comments/);
    expect(error("SELECT * FROM loans WHERE id = 1 OR 1 = 1")).toMatch(/not supported/);
    expect(error("SELECT * FROM constructor")).toMatch(/Unknown table/);
    expect(error("SELECT * FROM loans WHERE title = \"x\"")).toMatch(/Only names/);
    expect(error("SELECT nope FROM loans")).toMatch(/Unknown column/);
    expect(error("x".repeat(301))).toMatch(/under 300/);
  });
  it("never changes the fixtures", () => {
    const before = JSON.stringify(LIBRARY_DB);
    runQuery(LIBRARY_DB, "SELECT * FROM loans ORDER BY days_out DESC LIMIT 1");
    expect(JSON.stringify(LIBRARY_DB)).toBe(before);
  });
  it("gives targeted feedback for near misses", () => {
    const mission = byId("sql-overdue");
    const loose = evaluateMission(mission, { query: "SELECT member, title FROM loans WHERE days_out > 14 ORDER BY days_out DESC" });
    expect(loose.find(item => item.name === "Returns the right rows")?.detail).toMatch(/too loose/);
    const unsorted = evaluateMission(mission, { query: "SELECT member, title FROM loans WHERE returned = false AND days_out > 14" });
    expect(unsorted.map(item => item.pass)).toEqual([true, true, true, false]);
    const columns = evaluateMission(mission, { query: "SELECT title FROM loans" });
    expect(columns[1].pass).toBe(false);
    expect(passed(evaluateMission(mission, { query: "select loans.member, title from loans where days_out >= 15 and returned <> true order by days_out desc" }))).toBe(true);
  });
});

describe("browser-local progress", () => {
  it("records attempts, keeps a solve, counts by track and resets one mission", () => {
    const mission = byId("web-signup");
    let state = recordAttempt(freshProgress(), mission, { answers: { ...solutions["web-signup"], submit: "div" } }).progress;
    expect(state.missions["web-signup"]).toMatchObject({ solved: false, attempts: 1 });
    state = recordAttempt(state, mission, inputFor(mission)).progress;
    state = revealHint(revealHint(revealHint(revealHint(state, mission), mission), mission), mission);
    expect(state.missions["web-signup"]).toMatchObject({ solved: true, attempts: 2, hints: 3 });
    expect([solvedCount(state), solvedCount(state, "web"), solvedCount(state, "sql")]).toEqual([1, 1, 0]);
    expect(restoreProgress(JSON.stringify(state))).toEqual(state);
    expect(resetMission(state, "web-signup")).toEqual(freshProgress());
  });
  it("discards corrupt, old-version or tampered saves", () => {
    expect(restoreProgress(null)).toEqual(freshProgress());
    expect(restoreProgress("{oops")).toEqual(freshProgress());
    expect(restoreProgress(JSON.stringify({ version: 0, missions: {} }))).toEqual(freshProgress());
    const tampered = restoreProgress(JSON.stringify({ version: 1, missions: { "sql-join": { solved: true, attempts: -4, hints: 99, input: { query: "SELECT * FROM orders" } }, ghost: { solved: true } } }));
    expect(tampered.missions).toEqual({ "sql-join": { solved: false, attempts: 0, hints: 3, input: { query: "SELECT * FROM orders" } } });
  });
});

describe("private beta gate", () => {
  it("is on for local and numbered draft hosts or an explicit flag, and off on public hosts", () => {
    expect(practiceHubEnabled(undefined, "localhost")).toBe(true);
    expect(practiceHubEnabled(undefined, "id-preview-1--abc.lovable.app")).toBe(true);
    expect(practiceHubEnabled(undefined, "id-preview--abc.lovable.app")).toBe(false);
    expect(practiceHubEnabled(undefined, "aiblty.com")).toBe(false);
    expect(practiceHubEnabled("false", "www.aiblty.com")).toBe(false);
    expect(practiceHubEnabled("true", "aiblty.com")).toBe(true);
  });
});
