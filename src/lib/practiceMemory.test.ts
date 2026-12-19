import { describe, expect, it } from "vitest";
import { MISSIONS, PRACTICE_KEY, freshProgress, restoreProgress } from "./practiceMissions";
import { GOAL_MAPS, goalAreas } from "./practiceGoals";
import { TRANSFERS, evaluateVariant, variantFor } from "./practiceTransfers";
import {
  BACKUP_MAX_BYTES, INTERVALS, MEMORY_KEY, addDays, createBackup, daysBetween, enrol, evidenceFor, freshMemory, goalCoverage, gradeReview, isDay, isDue,
  markAssisted, memorySummary, migrateMemory, readBackup, restoreMemory, reviewKind, utcDay, type PracticeMemory,
} from "./practiceMemory";

const D = "2026-12-19";
const learned = (id = "access-rbac", day = D) => enrol(freshMemory(), id, day);
const reload = (memory: PracticeMemory) => restoreMemory(JSON.stringify(memory));
const v1 = JSON.stringify({ version: 1, missions: {
  "web-signup": { solved: true, attempts: 2, hints: 1, input: { answers: { label: "label", type: "email", alt: "empty", submit: "button" } } },
  "sql-overdue": { solved: true, attempts: 3, hints: 2, input: { query: "SELECT member, title FROM loans WHERE returned = false AND days_out > 14 ORDER BY days_out DESC" } },
  "sql-join": { solved: false, attempts: 5, hints: 3, input: { query: "SELECT name FROM customers" } },
} });

describe("UTC days", () => {
  it("uses the UTC calendar day whatever the local offset of the timestamp", () => {
    expect(utcDay(new Date("2026-12-19T23:59:59.999Z"))).toBe("2026-12-19");
    expect(utcDay(new Date("2026-12-20T00:00:00.000Z"))).toBe("2026-12-20");
    expect(utcDay(new Date("2026-12-20T09:30:00+14:00"))).toBe("2026-12-19");
    expect(utcDay(new Date("2026-12-19T20:30:00-08:00"))).toBe("2026-12-20");
  });
  it("adds days across month, year and leap-day boundaries and rejects impossible dates", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2027-03-28", 14)).toBe("2027-04-11");
    expect(daysBetween("2026-12-19", "2027-01-02")).toBe(14);
    expect([isDay("2026-12-19"), isDay("2026-02-30"), isDay("2026-1-5"), isDay("19/12/2026"), isDay(20261219)]).toEqual([true, false, false, false, false]);
  });
});

describe("review schedule", () => {
  it("queues the first review for the next UTC day and does not re-queue on repeat solves", () => {
    const memory = learned();
    expect(memory.topics["access-rbac"]).toMatchObject({ stage: 0, due: "2026-12-20", learnedOn: D, reviews: 0 });
    expect(enrol(memory, "access-rbac", "2027-01-01")).toBe(memory);
    expect(enrol(memory, "ghost", D)).toBe(memory);
    expect(isDue(memory.topics["access-rbac"], D)).toBe(false);
    expect(isDue(memory.topics["access-rbac"], "2026-12-20")).toBe(true);
  });
  it("advances 1, 3, 7, 14 days on unaided first-try passes, then stays at 14", () => {
    let memory = learned();
    let today = "2026-12-20";
    const gaps: number[] = [];
    for (let i = 0; i < 5; i++) {
      const grade = gradeReview(memory, "access-rbac", true, today);
      expect(grade.outcome).toBe("advanced");
      gaps.push(daysBetween(today, grade.nextDue!));
      memory = grade.memory;
      today = grade.nextDue!;
    }
    expect(INTERVALS).toEqual([1, 3, 7, 14]);
    expect(gaps).toEqual([3, 7, 14, 14, 14]);
    expect(memory.topics["access-rbac"]).toMatchObject({ stage: 3, reviews: 5, recalled: 3, applied: 2, lapses: 0 });
  });
  it("alternates blank recall with the transfer problem, and stays on recall where no transfer exists", () => {
    let memory = learned();
    expect(reviewKind(memory.topics["access-rbac"], "access-rbac")).toBe("recall");
    memory = gradeReview(memory, "access-rbac", true, "2026-12-20").memory;
    expect(reviewKind(memory.topics["access-rbac"], "access-rbac")).toBe("transfer");
    let sql = gradeReview(learned("sql-join"), "sql-join", true, "2026-12-20").memory;
    expect(reviewKind(sql.topics["sql-join"], "sql-join")).toBe("recall");
    sql = gradeReview(sql, "sql-join", true, "2026-12-23").memory;
    expect(sql.topics["sql-join"]).toMatchObject({ recalled: 2, applied: 0 });
  });
  it("a wrong first try resets to tomorrow and counts as a lapse, not as recalled", () => {
    const up = gradeReview(gradeReview(learned(), "access-rbac", true, "2026-12-20").memory, "access-rbac", true, "2026-12-23").memory;
    expect(up.topics["access-rbac"]).toMatchObject({ stage: 2, due: "2026-12-30" });
    const grade = gradeReview(up, "access-rbac", false, "2026-12-30");
    expect(grade).toMatchObject({ outcome: "relearn", nextDue: "2026-12-31" });
    expect(grade.memory.topics["access-rbac"]).toMatchObject({ stage: 0, recalled: 1, applied: 1, lapses: 1, reviews: 3 });
  });
  it("an overdue review moves one step from the day it is done, not from the day it was due", () => {
    const grade = gradeReview(learned(), "access-rbac", true, "2027-02-01");
    expect(grade).toMatchObject({ outcome: "advanced", nextDue: "2027-02-04" });
    expect(grade.memory.topics["access-rbac"].stage).toBe(1);
  });
  it("ignores grading when nothing is due, so double submissions and repeated clicks change nothing", () => {
    expect(gradeReview(learned(), "access-rbac", true, D).outcome).toBe("ignored");
    expect(gradeReview(freshMemory(), "access-rbac", true, D)).toMatchObject({ outcome: "ignored", nextDue: null });
    const first = gradeReview(learned(), "access-rbac", false, "2026-12-20");
    let memory = first.memory;
    for (let i = 0; i < 10; i++) {
      const again = gradeReview(memory, "access-rbac", true, "2026-12-20");
      expect(again.outcome).toBe("ignored");
      memory = again.memory;
    }
    expect(memory).toEqual(first.memory);
    const passed = gradeReview(learned(), "access-rbac", true, "2026-12-20").memory;
    expect(gradeReview(passed, "access-rbac", true, "2026-12-20").memory).toBe(passed);
    expect(gradeReview(reload(passed), "access-rbac", true, "2026-12-22").outcome).toBe("ignored");
  });
  it("a hint blocks advancing even after a reload, and the block clears once graded", () => {
    const hinted = markAssisted(learned(), "access-rbac", "2026-12-20");
    expect(hinted.topics["access-rbac"].assisted).toBe(true);
    const grade = gradeReview(reload(hinted), "access-rbac", true, "2026-12-21");
    expect(grade).toMatchObject({ outcome: "relearn", nextDue: "2026-12-22" });
    expect(grade.memory.topics["access-rbac"]).toMatchObject({ stage: 0, recalled: 0, lapses: 1, assisted: false });
    expect(gradeReview(grade.memory, "access-rbac", true, "2026-12-22").outcome).toBe("advanced");
    expect(markAssisted(learned(), "access-rbac", D)).toEqual(learned());
  });
  it("gives the same schedule after a save and reload at any point", () => {
    let live = learned(), reloaded = learned();
    const days = ["2026-12-20", "2026-12-23", "2026-12-30", "2026-12-31", "2027-01-03"];
    const results = [true, true, false, true, true];
    days.forEach((day, i) => {
      live = gradeReview(live, "access-rbac", results[i], day).memory;
      reloaded = reload(gradeReview(reload(reloaded), "access-rbac", results[i], day).memory);
    });
    expect(reloaded).toEqual(live);
    expect(live.topics["access-rbac"]).toMatchObject({ stage: 2, due: "2027-01-10", lapses: 1 });
  });
});

describe("memory state and migration", () => {
  it("uses its own versioned key and never the version 1 progress key", () => {
    expect(MEMORY_KEY).toBe("aiblty.practice-memory.v1");
    expect(MEMORY_KEY).not.toBe(PRACTICE_KEY);
  });
  it("migrates a version 1 save: solved missions become due today, unsolved ones are not queued, progress is untouched", () => {
    const progress = restoreProgress(v1);
    const memory = migrateMemory(restoreMemory(null), progress, D);
    expect(Object.keys(memory.topics)).toEqual(["web-signup", "sql-overdue"]);
    expect(memory.topics["web-signup"]).toMatchObject({ due: D, stage: 0, reviews: 0 });
    expect(progress).toEqual(JSON.parse(v1));
    expect(migrateMemory(memory, progress, "2027-01-01")).toEqual(memory);
  });
  it("discards corrupt or wrong-version state and drops malformed or unknown topics", () => {
    expect(restoreMemory(null)).toEqual(freshMemory());
    expect(restoreMemory("{oops")).toEqual(freshMemory());
    expect(restoreMemory(JSON.stringify({ version: 2, topics: {} }))).toEqual(freshMemory());
    const good = learned().topics["access-rbac"];
    const mixed = restoreMemory(JSON.stringify({ version: 1, topics: { "access-rbac": good, "web-signup": { ...good, stage: 9 }, "web-basket": { ...good, due: "2026-02-31" }, "sql-join": { ...good, recalled: 5 }, ghost: good, __proto__: good } }));
    expect(mixed).toEqual(learned());
  });
  it("separates practised, recalled and applied, and reports due now and the next review", () => {
    const progress = restoreProgress(v1);
    let memory = migrateMemory(freshMemory(), progress, D);
    expect(memorySummary(progress, memory, D)).toMatchObject({ dueNow: ["web-signup", "sql-overdue"], nextReview: null, total: 31, practised: 2, recalled: 0, applied: 0 });
    memory = gradeReview(memory, "web-signup", true, D).memory;
    expect(evidenceFor(progress, memory, "web-signup")).toEqual({ practised: true, recalled: true, applied: false });
    memory = gradeReview(memory, "web-signup", true, "2026-12-22").memory;
    expect(evidenceFor(progress, memory, "web-signup")).toEqual({ practised: true, recalled: true, applied: true });
    expect(evidenceFor(progress, memory, "sql-join")).toEqual({ practised: false, recalled: false, applied: false });
    expect(memorySummary(progress, memory, "2026-12-22")).toMatchObject({ dueNow: ["sql-overdue"], nextReview: "2026-12-29", practised: 2, recalled: 1, applied: 1 });
  });
});

describe("transfer problems", () => {
  it("offers 8 original variants, two in each of four tracks, each tied to a different mission", () => {
    expect(TRANSFERS).toHaveLength(8);
    expect(new Set(TRANSFERS.map(item => item.missionId)).size).toBe(8);
    const tracks = TRANSFERS.map(item => MISSIONS.find(mission => mission.id === item.missionId)!.track);
    expect(Object.fromEntries(["web", "erd", "ops", "access"].map(track => [track, tracks.filter(item => item === track).length]))).toEqual({ web: 2, erd: 2, ops: 2, access: 2 });
    expect(variantFor("sql-join")).toBeUndefined();
  });
  it("has exactly one right option per question and a misconception explanation for every wrong one", () => {
    for (const item of TRANSFERS) for (const question of item.questions) {
      expect(question.choices.filter(choice => choice[2] === undefined), `${item.id}/${question.id}`).toHaveLength(1);
      for (const choice of question.choices) if (choice[2] !== undefined) expect(choice[2].length, `${item.id}/${question.id}/${choice[0]}`).toBeGreaterThan(20);
    }
  });
  it("passes the right answers, explains a wrong one and gives no verdict for incomplete or unknown input", () => {
    for (const item of TRANSFERS) {
      const right = Object.fromEntries(item.questions.map(question => [question.id, question.choices.find(choice => choice[2] === undefined)![0]]));
      expect(evaluateVariant(item, right).every(check => check.pass), item.id).toBe(true);
      for (const question of item.questions) for (const choice of question.choices.filter(entry => entry[2] !== undefined)) {
        const checks = evaluateVariant(item, { ...right, [question.id]: choice[0] });
        expect(checks.filter(check => !check.pass).map(check => check.detail), `${item.id}/${choice[0]}`).toEqual([choice[2]]);
      }
      expect(evaluateVariant(item, {})).toEqual([]);
      expect(evaluateVariant(item, { ...right, [item.questions[0].id]: "nope" })).toEqual([]);
    }
  });
  it("uses different data and context from the mission it reviews", () => {
    const handbook = variantFor("ops-team-folder")!;
    expect(handbook.scenario).toContain("/srv/handbook");
    expect(handbook.questions.find(question => question.id === "mode")!.choices.find(choice => choice[2] === undefined)![0]).toBe("775");
    expect(variantFor("access-rbac")!.questions[0].choices.find(choice => choice[2] === undefined)![0]).toBe("contributor");
  });
});

describe("goal maps", () => {
  it("lists the published areas with official links and only real missions", () => {
    expect(GOAL_MAPS.map(map => [map.id, map.url, goalAreas(map).length])).toEqual([
      ["az-900", "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-900", 11],
      ["psm-1", "https://www.scrum.org/assessments/professional-scrum-master-i-certification", 13],
    ]);
    for (const map of GOAL_MAPS) for (const area of goalAreas(map)) for (const id of area.missions) expect(MISSIONS.some(mission => mission.id === id), id).toBe(true);
  });
  it("reports honest, incomplete coverage", () => {
    const [azure, scrum] = GOAL_MAPS;
    expect(goalCoverage(azure, freshProgress(), freshMemory())).toEqual({ total: 11, available: 1, practised: 0 });
    expect(goalCoverage(azure, freshProgress(), learned("access-rbac"))).toEqual({ total: 11, available: 1, practised: 1 });
    expect(goalCoverage(scrum, freshProgress(), learned("access-rbac"))).toEqual({ total: 13, available: 0, practised: 0 });
  });
});

describe("local backup", () => {
  const progress = restoreProgress(v1);
  const memory = gradeReview(migrateMemory(freshMemory(), progress, D), "web-signup", true, D).memory;
  const text = createBackup(progress, memory, new Date("2026-12-19T12:00:00Z"));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const edit = (change: (data: any) => void) => { const data = JSON.parse(text); change(data); return JSON.stringify(data); };
  const error = (input: string) => { const result = readBackup(input); return result.ok === false ? result.error : "accepted"; };

  it("round-trips local learning data only", () => {
    expect(Object.keys(JSON.parse(text))).toEqual(["app", "format", "exportedAt", "progress", "memory"]);
    expect(readBackup(text)).toEqual({ ok: true, progress, memory, exportedAt: "2026-12-19T12:00:00.000Z", solved: 2, topics: 2 });
  });
  it("rejects oversized, unreadable, foreign and wrong-format files", () => {
    expect(error(" ".repeat(BACKUP_MAX_BYTES + 1))).toMatch(/larger than 100 KB/);
    expect(error(text.slice(0, 80))).toMatch(/not a readable backup/);
    expect(error("[]")).toMatch(/not made by AIblty practice/);
    expect(error(edit(data => { data.app = "other"; }))).toMatch(/not made by AIblty practice/);
    expect(error(edit(data => { data.format = 2; }))).toMatch(/format this version cannot read/);
    expect(error(edit(data => { delete data.exportedAt; }))).toMatch(/export date/);
  });
  it("rejects corrupted sections instead of loading part of them", () => {
    expect(error(edit(data => { data.progress.version = 7; }))).toMatch(/progress section/);
    expect(error(edit(data => { delete data.progress; }))).toMatch(/progress section/);
    expect(error(edit(data => { data.progress.missions.ghost = { solved: true, attempts: 1, hints: 0, input: {} }; }))).toMatch(/does not have \(ghost\)/);
    expect(error(edit(data => { data.progress.missions["web-signup"].attempts = -1; }))).toMatch(/web-signup is malformed/);
    expect(error(edit(data => { data.progress.missions["sql-join"].input.query = "x".repeat(301); }))).toMatch(/saved query/);
    expect(error(edit(data => { data.progress.missions["web-signup"].input.answers.label = { toString: 1 }; }))).toMatch(/saved choices/);
    expect(error(edit(data => { delete data.memory; }))).toMatch(/review section is missing/);
    expect(error(edit(data => { data.memory.topics["web-signup"].due = "soon"; }))).toMatch(/malformed or unknown entry/);
    expect(error(edit(data => { data.memory.topics.ghost = data.memory.topics["web-signup"]; }))).toMatch(/malformed or unknown entry/);
  });
  it("does not trust a forged solved flag inside an otherwise valid backup", () => {
    const result = readBackup(edit(data => { data.progress.missions["sql-join"].solved = true; }));
    expect(result.ok === true && result.progress.missions["sql-join"].solved).toBe(false);
    expect(result.ok === true && result.solved).toBe(2);
  });
});
