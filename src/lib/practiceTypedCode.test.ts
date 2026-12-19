import { describe, expect, it } from "vitest";
import { runCode, readCode } from "./practiceCode";
import { outline, readHtml } from "./practiceHtml";
import { MISSIONS, PRACTICE_KEY, evaluateMission, freshProgress, passed, recordAttempt, restoreProgress, solvedCount } from "./practiceMissions";
import { addDays, createBackup, enrol, freshMemory, gradeReview, markAssisted, readBackup, reviewKind } from "./practiceMemory";
import { commitPrediction, freshPredictions, judgePrediction, restorePredictions, revealed, skipPrediction, typedAttempt } from "./practicePredict";
import { hasTransfer } from "./practiceTransfers";
import type { TypedMission } from "./practiceTyped";
import { CODE_MISSIONS } from "./practiceTypedCode";
import { TYPED_ANSWERS } from "./practiceTyped.fixtures";

const D = "2027-03-01";
const out = (lang: "python" | "java" | "js", source: string, preset = {}) => { const run = runCode(lang, source, preset); return run.ok === true ? run.output.join("|") : run.error; };
const mission = (id: string) => CODE_MISSIONS.find(item => item.id === id)!;
const failing = (m: TypedMission, text: string, which: "task" | "fresh" = "task") => m[which].evaluate(text).filter(check => !check.pass).map(check => `${check.name}: ${check.detail}`);
const right = (m: TypedMission, which: "task" | "fresh") => Object.fromEntries(m[which].predict.map(q => [q.id, q.choices.find(choice => choice.wrong === undefined)!.value]));
const wrong = (m: TypedMission, which: "task" | "fresh") => Object.fromEntries(m[which].predict.map(q => [q.id, q.choices.find(choice => choice.wrong !== undefined)!.value]));

describe("typed coding catalogue", () => {
  it("mounts 11 typed missions after the original 11, each with a playable entry", () => {
    expect(CODE_MISSIONS.map(m => m.id)).toEqual(["py-variables", "py-lists", "py-conditions", "py-loops", "java-types", "java-conditions", "java-loops", "html-landmarks", "html-form", "js-conditions", "js-loop"]);
    expect(MISSIONS.slice(11).map(m => m.id)).toEqual(CODE_MISSIONS.map(m => m.id));
    expect(Object.keys(TYPED_ANSWERS).sort()).toEqual(CODE_MISSIONS.map(m => m.id).sort());
    expect(new Set(CODE_MISSIONS.map(m => m.lang))).toEqual(new Set(["Python 3", "Java", "HTML", "JavaScript"]));
  });
  it("gives every mission a prediction, a memory picture, a worked example on different data, three hints and a fresh problem", () => {
    for (const m of CODE_MISSIONS) {
      for (const task of [m.task, m.fresh]) {
        expect(task.predict, m.id).toHaveLength(1);
        expect(task.predict[0].choices.filter(choice => choice.wrong === undefined), m.id).toHaveLength(1);
        expect(task.predict[0].choices.length, m.id).toBeGreaterThanOrEqual(3);
        for (const choice of task.predict[0].choices) if (choice.wrong !== undefined) expect(choice.wrong.length, m.id).toBeGreaterThan(20);
      }
      expect(m.hints).toHaveLength(3);
      expect(m.picture.parts.length).toBeGreaterThanOrEqual(3);
      expect(m.worked.notes.length).toBeGreaterThanOrEqual(2);
      expect(m.fresh.title).not.toBe(m.task.title);
      expect(m.fresh.scenario).not.toBe(m.task.scenario);
      // The worked example is a parallel problem: on its own it must not solve the mission or its fresh problem.
      expect(passed(m.task.evaluate(m.worked.code)), m.id).toBe(false);
      expect(passed(m.fresh.evaluate(m.worked.code)), m.id).toBe(false);
      expect(hasTransfer(m.id)).toBe(true);
    }
  });
  it("grades the reference answer as solved, and an answer for the other problem as not solved", () => {
    for (const m of CODE_MISSIONS) {
      const answer = TYPED_ANSWERS[m.id];
      expect(failing(m, answer.task), m.id).toEqual([]);
      expect(failing(m, answer.fresh, "fresh"), m.id).toEqual([]);
      expect(passed(m.task.evaluate(answer.fresh)), m.id).toBe(false);
      expect(passed(m.fresh.evaluate(answer.task)), m.id).toBe(false);
      expect(m.task.run(answer.task)?.caption, m.id).toBeTruthy();
      expect(m.task.read(answer.task).state, m.id).toBe("ready");
      expect(m.task.read("").state).toBe("empty");
    }
  });
});

describe("bounded code reader", () => {
  it("follows each language's own rules for numbers and printing", () => {
    expect(out("python", "print(24 / 4, 7 // 2, 7 % 2, 3 * 4.5)")).toBe("6.0 3 1 13.5");
    expect(out("python", "print(bag[-1], len(bag), bag)", { bag: ["map", "torch"] })).toBe("torch 2 ['map', 'torch']");
    expect(out("java", "int half = 7 / 2; double d = 7 / 2; System.out.println(half); System.out.println(d); System.out.println(12 * 2.5);")).toBe("3|3.0|30.0");
    expect(out("js", 'console.log("5" === 5, 0.1 + 0.2, 7 / 2, 6 / 3)')).toBe("false 0.3 3.5 2");
  });
  it("explains common slips in plain words", () => {
    expect(out("python", "print('a' + 1)")).toMatch(/cannot join text and a number/);
    expect(out("python", "x = 1\nx++")).toMatch(/no \+\+/);
    expect(out("python", "if True:\nprint(1)")).toMatch(/indented/);
    expect(out("python", "if x == 1 && y:\n    print(1)", { x: 1, y: true })).toMatch(/and \/ or/);
    expect(out("python", "print(q[3])", { q: [1, 2, 3] })).toMatch(/numbered 0 to 2/);
    expect(out("java", "int x = 2.5;")).toMatch(/incompatible types/);
    expect(out("java", "int x = 1")).toMatch(/semicolon/);
    expect(out("java", "String s = 'pens';")).toMatch(/double quotes/);
    expect(out("java", "x = 3;")).toMatch(/needs a type/);
    expect(out("js", "const total = 0; total += 2")).toMatch(/const, so its value cannot be changed/);
    expect(out("js", "if (x == 1) { }", { x: 1 })).toMatch(/===/);
    expect(out("js", "total = 1")).toMatch(/let or const/);
  });
  it("refuses anything outside the small language and stops runaway loops", () => {
    for (const source of ["import os", "eval('1')", "open('x')", "def f():\n    x = 1", "__import__('os')", "x = input()"]) expect(runCode("python", source).ok, source).toBe(false);
    for (const source of ["fetch('/x')", "window.location = 1", "let f = () => 1", "function f() { }", "document.cookie", "let x = new Date()", "require('fs')", "while (true) { let y = 1 }"]) expect(runCode("js", source).ok, source).toBe(false);
    for (const source of ["Runtime.getRuntime();", "new java.io.File(\"x\");", "import java.io.File;"]) expect(runCode("java", source).ok, source).toBe(false);
    expect(out("python", "while True:\n    x = 1")).toMatch(/more than 2,000 steps/);
    expect(out("python", "for i in range(100000):\n    x = 1")).toMatch(/limited to 500/);
    expect(runCode("python", "x = 1\n".repeat(200)).ok).toBe(false);
    expect(out("python", "for i in range(60):\n    print(i)")).toMatch(/More than 40 lines/);
  });
  it("reads a draft without revealing what it prints", () => {
    expect(readCode("python", "print(3 * 4.5)")).toEqual({ state: "ready", message: "Reads as Python 3: 1 top-level statement. Check to see what it does." });
    expect(readCode("python", "if x").state).toBe("partial");
  });
});

describe("targeted feedback", () => {
  it("catches hard-coded answers with the second, different data", () => {
    expect(failing(mission("py-variables"), "total = 13.5\nprint(total)")).toEqual(["Different order: 2 tickets at 2.25: Expected 4.5, but it printed 13.5."]);
    expect(failing(mission("py-loops"), "total = 0\nfor s in steps:\n    total = s\nprint(total)")[0]).toMatch(/Three days: Expected 13500, but it printed 3000/);
    expect(failing(mission("java-loops"), 'System.out.println(3);System.out.println(2);System.out.println(1);System.out.println("go");')).toEqual(["Uses a loop: Printing each number by hand only works for one start value. Use for or while.", "Different start: 5: Expected 5, 4, 3, 2, 1, go, but it printed 3, 2, 1, go."]);
  });
  it("catches boundary and type mistakes", () => {
    expect(failing(mission("py-conditions"), 'if age <= 12:\n    print("child")\nelif age < 18:\n    print("teen")\nelse:\n    print("adult")')).toEqual(["Age 12 (the boundary): Expected teen, but it printed child."]);
    expect(failing(mission("java-conditions"), 'if (age > 12 && hasCard) { System.out.println("enter"); } else { System.out.println("wait"); }')).toEqual(["Exactly 12 with a card: Expected enter, but it printed wait."]);
    expect(failing(mission("java-types"), 'int boxes = 12; int price = 2; String item = "pens"; boolean inStock = true; System.out.println(boxes * price);')).toEqual(["price is declared as double: price was declared as int, and the brief needs double.", "Prints the stock value: Expected 30.0, but it printed 24."]);
    expect(failing(mission("java-types"), "double share = fare / riders;\nSystem.out.println(share);", "fresh")[0]).toMatch(/Expected 22.5, but it printed 22.0/);
    expect(failing(mission("py-variables"), "print(tickets * price)")[0]).toMatch(/stored in total/);
  });
  it("inspects HTML structure without rendering it", () => {
    expect(failing(mission("html-landmarks"), '<div>Kite Corner</div><div><a href="/">Home</a></div><div><h1>Fly with us</h1></div>')).toHaveLength(4);
    expect(failing(mission("html-form"), '<form>Email address <input type="text" id="email"><button>Subscribe</button></form>')).toEqual(["The box is announced with its name: Add a <label> for the box.", "A phone shows the email keyboard: Set the input's type to email."]);
    expect(failing(mission("html-landmarks"), '<article><h2>Seeded loaf</h2><img src="loaf.jpg" alt="loaf.jpg"><ul><li>a</li><li>b</li><li>c</li></ul></article>', "fresh")).toHaveLength(2);
    for (const text of ["<script>alert(1)</script>", '<a href="javascript:alert(1)">x</a>', '<button onclick="x()">Go</button>', '<img src="x" onerror="x()">', "<iframe></iframe>", "<main><h1>x</main>"]) expect(readHtml(text).ok, text).toBe(false);
    const read = readHtml(TYPED_ANSWERS["html-form"].task);
    expect(read.ok === true && outline(read)).toEqual(["form", "  edit box (email keyboard): Email address", "  button: Subscribe"]);
  });
});

describe("progress, predictions, review and backup", () => {
  const m = mission("py-loops");
  it("keeps a version 1 save from before the typed missions and adds typed progress beside it", () => {
    const old = JSON.stringify({ version: 1, missions: { "web-signup": { solved: true, attempts: 2, hints: 1, input: { answers: { label: "label", type: "email", alt: "empty", submit: "button" } } }, "sql-overdue": { solved: true, attempts: 1, hints: 0, input: { query: "SELECT member, title FROM loans WHERE returned = false AND days_out > 14 ORDER BY days_out DESC" } } } });
    const restored = restoreProgress(old);
    expect(solvedCount(restored)).toBe(2);
    expect(restored.missions["web-signup"]).toMatchObject({ solved: true, attempts: 2, hints: 1 });
    const { progress, checks } = recordAttempt(restored, m, { query: TYPED_ANSWERS[m.id].task });
    expect(passed(checks)).toBe(true);
    const reloaded = restoreProgress(JSON.stringify(progress));
    expect(solvedCount(reloaded)).toBe(3);
    expect(solvedCount(reloaded, "python")).toBe(1);
    expect(reloaded.missions[m.id].input.query).toBe(TYPED_ANSWERS[m.id].task);
    expect(PRACTICE_KEY).toBe("aiblty.practice-hub.v1");
  });
  it("does not trust a forged solved flag or count an empty answer as an attempt at grading", () => {
    expect(restoreProgress(JSON.stringify({ version: 1, missions: { [m.id]: { solved: true, attempts: 1, hints: 0, input: { query: "print(1)" } } } })).missions[m.id].solved).toBe(false);
    expect(evaluateMission(m, { query: "   " })).toEqual([]);
    expect(recordAttempt(freshProgress(), m, { query: "total = 0" }).progress.missions[m.id].solved).toBe(false);
  });
  it("withholds the reveal until a full prediction is committed or skipped, and keeps the first commitment", () => {
    let state = freshPredictions();
    expect(revealed(state, m.id)).toBe(false);
    state = commitPrediction(state, m, {});
    expect(revealed(state, m.id)).toBe(false);
    state = commitPrediction(state, m, wrong(m, "task"));
    expect(revealed(state, m.id)).toBe(true);
    expect(commitPrediction(state, m, right(m, "task"))).toBe(state);
    expect(judgePrediction(m.predict, state.missions[m.id].answers)![0].pass).toBe(false);
    expect(restorePredictions(JSON.stringify(state), MISSIONS)).toEqual(state);
    expect(revealed(skipPrediction(freshPredictions(), m), m.id)).toBe(true);
  });
  it("reviews as blank recall first, then the fresh problem, on the 1, 3, 7, 14 day schedule", () => {
    let memory = enrol(freshMemory(), m.id, D);
    expect(memory.topics[m.id].due).toBe(addDays(D, 1));
    expect(reviewKind(memory.topics[m.id], m.id)).toBe("recall");
    let grade = gradeReview(memory, m.id, passed(m.task.evaluate(TYPED_ANSWERS[m.id].task)), addDays(D, 1));
    expect(grade).toMatchObject({ outcome: "advanced", nextDue: addDays(D, 4) });
    memory = grade.memory;
    expect(reviewKind(memory.topics[m.id], m.id)).toBe("transfer");
    const attempt = typedAttempt(m.fresh, right(m, "fresh"), TYPED_ANSWERS[m.id].fresh)!;
    expect(attempt.pass).toBe(true);
    grade = gradeReview(memory, m.id, attempt.pass, addDays(D, 4));
    expect(grade).toMatchObject({ outcome: "advanced", nextDue: addDays(D, 11) });
    expect(grade.memory.topics[m.id]).toMatchObject({ recalled: 1, applied: 1, lapses: 0, stage: 2 });
    expect(gradeReview(grade.memory, m.id, true, addDays(D, 4))).toMatchObject({ outcome: "ignored" });
  });
  it("does not count help, a wrong prediction or an incomplete attempt as independent mastery", () => {
    const due = { ...enrol(freshMemory(), m.id, D) };
    const day = addDays(D, 1);
    expect(gradeReview(markAssisted(due, m.id, day), m.id, true, day)).toMatchObject({ outcome: "relearn", nextDue: addDays(day, 1) });
    expect(typedAttempt(m.fresh, {}, TYPED_ANSWERS[m.id].fresh)).toBeNull();
    expect(typedAttempt(m.fresh, right(m, "fresh"), "  ")).toBeNull();
    const missed = typedAttempt(m.fresh, wrong(m, "fresh"), TYPED_ANSWERS[m.id].fresh)!;
    expect(missed).toMatchObject({ queryPass: true, predictionPass: false, pass: false });
    const advanced = gradeReview(due, m.id, true, day).memory;
    const after = gradeReview(advanced, m.id, missed.pass, addDays(day, 3));
    expect(after.memory.topics[m.id]).toMatchObject({ applied: 0, lapses: 1, stage: 0 });
  });
  it("round-trips typed progress through a backup and still loads a backup made before typed missions", () => {
    const progress = recordAttempt(freshProgress(), m, { query: TYPED_ANSWERS[m.id].task }).progress;
    const memory = enrol(freshMemory(), m.id, D);
    const back = readBackup(createBackup(progress, memory, new Date("2027-03-01T10:00:00Z")));
    expect(back.ok === true && back.progress).toEqual(progress);
    expect(back.ok === true && back.memory).toEqual(memory);
    const older = JSON.stringify({ app: "aiblty-practice", format: 1, exportedAt: "2026-12-19T10:00:00.000Z", progress: { version: 1, missions: { "web-basket": { solved: true, attempts: 1, hints: 0, input: { answers: { start: "0", comparison: "<", operator: "+=" } } } } }, memory: { version: 1, topics: {} } });
    expect(readBackup(older)).toMatchObject({ ok: true, solved: 1 });
    const long = JSON.parse(createBackup(progress, memory, new Date("2027-03-01T10:00:00Z")));
    long.progress.missions[m.id].input.query = "x".repeat(701);
    expect(readBackup(JSON.stringify(long))).toMatchObject({ ok: false });
  });
});
