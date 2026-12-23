import { describe, expect, it } from "vitest";
import { MISSIONS, freshProgress, recordAttempt, restoreProgress } from "./practiceMissions";
import { MEMORY_KEY, addDays, createBackup, enrol, freshMemory, gradeReview, markAssisted, readBackup, restoreMemory, reviewKind } from "./practiceMemory";
import { PREDICT_KEY, clearPrediction, commitPrediction, freshPredictions, judgePrediction, restorePredictions, revealed, skipPrediction, typedAttempt } from "./practicePredict";
import { QUIZ_COMPARE, QUIZ_PREDICT, QUIZ_WORKED, WINDOW_TRANSFER, windowMission } from "./practiceWindowMission";
import { runWindowQuery } from "./practiceWindowSql";

const ID = "sql-window-rank";
const D = "2026-12-19";
const RIGHT = { podium: "113", queue: "123" };
const numbers = (query: string, db: typeof windowMission.database, name: string, order: string[], who: string) => {
  const result = runWindowQuery(db, query);
  if (result.ok === false) throw new Error(result.error);
  return order.map(person => result.rows.find(row => row[result.columns.indexOf(who)] === person)[result.columns.indexOf(name)]).join(", ");
};
// A transfer review that is due, reached the honest way: learn, then pass the blank recall.
const transferDue = () => {
  const recalled = gradeReview(enrol(freshMemory(), ID, D), ID, true, addDays(D, 1)).memory;
  expect(reviewKind(recalled.topics[ID], ID)).toBe("transfer");
  return { memory: recalled, day: addDays(D, 4) };
};

describe("guided prediction on the 90, 90, 80 leaderboard", () => {
  it("keeps all eleven missions and adds no new storage to the two existing saves", () => {
    expect(MISSIONS).toHaveLength(31);
    expect(MISSIONS[10].id).toBe(ID);
    expect(PREDICT_KEY).toBe("aiblty.practice-predictions.v1");
    expect(MEMORY_KEY).toBe("aiblty.practice-memory.v1");
  });
  it("withholds the result before a prediction: nothing shown first states a place or a rule", () => {
    const shownFirst = [windowMission.title, windowMission.window.intro, ...QUIZ_PREDICT.map(question => question.label)].join(" ");
    expect(shownFirst).not.toMatch(/1, 1, 3|1, 2, 3|share|skip|empty|gap|never repeat/i);
    expect(revealed(freshPredictions(), ID, undefined)).toBe(false);
    expect(revealed(freshPredictions(), ID, { solved: false, attempts: 0 })).toBe(false);
    // Every option is offered for both pictures, so the option list itself does not point at the answer.
    for (const question of QUIZ_PREDICT) expect(question.choices.map(choice => choice.label).sort()).toEqual(["1, 1, 2", "1, 1, 3", "1, 2, 3"]);
  });
  it("marks as right exactly the numbers the fixed rows produce", () => {
    const order = ["Ravi", "Suki", "Tomas"];
    const right = (id: string) => QUIZ_PREDICT.find(question => question.id === id).choices.filter(choice => choice.wrong === undefined).map(choice => choice.label);
    expect(right("podium")).toEqual([numbers(QUIZ_COMPARE, windowMission.database, "rank_score_only", order, "player")]);
    expect(right("queue")).toEqual([numbers(QUIZ_COMPARE, windowMission.database, "row_number_with_key", order, "player")]);
    expect(right("podium")).toEqual(["1, 1, 3"]);
    expect(right("queue")).toEqual(["1, 2, 3"]);
  });
  it("does not judge or reveal on a partial prediction", () => {
    expect(judgePrediction(QUIZ_PREDICT, {})).toBeNull();
    expect(judgePrediction(QUIZ_PREDICT, { podium: "113" })).toBeNull();
    expect(judgePrediction(QUIZ_PREDICT, { podium: "113", queue: "nonsense" })).toBeNull();
    const state = commitPrediction(freshPredictions(), windowMission, { podium: "113" });
    expect(state).toEqual(freshPredictions());
    expect(revealed(state, ID, undefined)).toBe(false);
  });
  it("explains a correct prediction", () => {
    const verdicts = judgePrediction(QUIZ_PREDICT, RIGHT);
    expect(verdicts.map(item => item.pass)).toEqual([true, true]);
    expect(verdicts[0].detail).toMatch(/second step stays empty.*1, 1, 3/);
    expect(verdicts[1].detail).toMatch(/never repeats and never skips.*1, 2, 3/);
  });
  it("explains each incorrect prediction with its own misconception and the right numbers", () => {
    const noGap = judgePrediction(QUIZ_PREDICT, { podium: "112", queue: "123" });
    expect(noGap.map(item => item.pass)).toEqual([false, true]);
    expect(noGap[0]).toMatchObject({ chosen: "1, 1, 2" });
    expect(noGap[0].detail).toMatch(/does not hand out the next number.*1, 1, 3.*DENSE_RANK/);
    expect(judgePrediction(QUIZ_PREDICT, { podium: "123", queue: "123" })[0].detail).toMatch(/worse place than Ravi for the same score.*1, 1, 3/);
    expect(judgePrediction(QUIZ_PREDICT, { podium: "113", queue: "113" })[1].detail).toMatch(/never shares a number.*1, 2, 3/);
    expect(judgePrediction(QUIZ_PREDICT, { podium: "113", queue: "112" })[1].detail).toMatch(/never repeats a number.*1, 2, 3/);
    const details = QUIZ_PREDICT.flatMap(question => question.choices.map(choice => choice.wrong).filter(Boolean));
    expect(new Set(details).size).toBe(4);
  });
  it("keeps the first commitment, allows an explicit skip, and never touches progress or reviews", () => {
    const wrong = commitPrediction(freshPredictions(), windowMission, { podium: "112", queue: "113", extra: "x" });
    expect(wrong.missions[ID]).toEqual({ skipped: false, answers: { podium: "112", queue: "113" } });
    expect(revealed(wrong, ID, undefined)).toBe(true);
    expect(commitPrediction(wrong, windowMission, RIGHT)).toBe(wrong);
    expect(skipPrediction(wrong, windowMission)).toBe(wrong);
    const skipped = skipPrediction(freshPredictions(), windowMission);
    expect(skipped.missions[ID]).toEqual({ skipped: true, answers: {} });
    expect(revealed(skipped, ID, undefined)).toBe(true);
    expect(clearPrediction(skipped, ID)).toEqual(freshPredictions());
    // A wrong or skipped prediction costs nothing: the typed query still solves the mission on its first attempt.
    const solved = recordAttempt(freshProgress(), windowMission, { query: QUIZ_WORKED });
    expect(solved.progress.missions[ID]).toMatchObject({ solved: true, attempts: 1, hints: 0 });
    expect(commitPrediction(freshPredictions(), MISSIONS[0], RIGHT)).toEqual(freshPredictions());
  });
  it("survives a reload and drops anything malformed", () => {
    const state = commitPrediction(freshPredictions(), windowMission, { podium: "123", queue: "123" });
    expect(restorePredictions(JSON.stringify(state), MISSIONS)).toEqual(state);
    expect(restorePredictions(JSON.stringify(skipPrediction(freshPredictions(), windowMission)), MISSIONS).missions[ID].skipped).toBe(true);
    for (const raw of [null, "", "{", "[]", JSON.stringify({ version: 2, missions: state.missions }), JSON.stringify({ version: 1, missions: { [ID]: { skipped: false, answers: { podium: "113" } } } }), JSON.stringify({ version: 1, missions: { "web-signup": { skipped: true, answers: {} }, __proto__: {} } })]) {
      expect(restorePredictions(raw, MISSIONS)).toEqual(freshPredictions());
    }
  });
  it("leaves work saved before predictions existed open, and asks again after a reset", () => {
    const old = restoreProgress(JSON.stringify({ version: 1, missions: { [ID]: { solved: false, attempts: 2, hints: 1, input: { query: "SELECT player FROM scores" } } } }));
    expect(revealed(freshPredictions(), ID, old.missions[ID])).toBe(true);
    const solved = recordAttempt(freshProgress(), windowMission, { query: QUIZ_WORKED }).progress;
    expect(revealed(freshPredictions(), ID, solved.missions[ID])).toBe(true);
    expect(revealed(freshPredictions(), ID, freshProgress().missions[ID])).toBe(false);
  });
});

describe("prediction inside the two-division review", () => {
  const good = WINDOW_TRANSFER.solution;
  const pair = WINDOW_TRANSFER.predict[0];
  it("asks about one same-score pair whose answer depends on restarting per division", () => {
    expect(WINDOW_TRANSFER.predict).toHaveLength(1);
    expect(pair.label).toMatch(/Imani and Jonas both have 72/);
    expect(pair.label).not.toMatch(/1, 1, 3|share|skip/i);
    const order = ["Imani", "Jonas", "Keiko"];
    const inDivision = numbers(good, WINDOW_TRANSFER.database, "place", order, "runner");
    const wholeLeague = numbers("SELECT runner, RANK() OVER (ORDER BY points DESC) AS place FROM results ORDER BY points DESC, runner_id", WINDOW_TRANSFER.database, "place", order, "runner");
    expect(inDivision).toBe("1, 1, 3");
    expect(wholeLeague).toBe("4, 4, 6");
    expect(pair.choices.filter(choice => choice.wrong === undefined).map(choice => choice.label)).toEqual([inDivision]);
    expect(pair.choices.find(choice => choice.label === wholeLeague).wrong).toMatch(/whole league.*restart inside each division/);
    expect(pair.choices.find(choice => choice.label === "1, 1, 2").wrong).toMatch(/place 2 is skipped/);
    expect(pair.choices.find(choice => choice.label === "1, 2, 3").wrong).toMatch(/Level runners share a place/);
  });
  it("is not an attempt while the prediction or the query is missing", () => {
    expect(typedAttempt(WINDOW_TRANSFER, {}, good)).toBeNull();
    expect(typedAttempt(WINDOW_TRANSFER, { pair: "not-an-option" }, good)).toBeNull();
    expect(typedAttempt(WINDOW_TRANSFER, { pair: "113" }, "   \n\t")).toBeNull();
  });
  it("counts a right prediction with a right query as applied, once", () => {
    const { memory, day } = transferDue();
    const attempt = typedAttempt(WINDOW_TRANSFER, { pair: "113" }, good);
    expect(attempt).toMatchObject({ queryPass: true, predictionPass: true, pass: true });
    const graded = gradeReview(memory, ID, attempt.pass, day);
    expect(graded.outcome).toBe("advanced");
    expect(graded.memory.topics[ID]).toMatchObject({ stage: 2, due: addDays(day, 7), recalled: 1, applied: 1, lapses: 0 });
    const again = gradeReview(graded.memory, ID, true, day);
    expect(again.outcome).toBe("ignored");
    expect(again.memory).toBe(graded.memory);
    expect(again.memory.topics[ID].applied).toBe(1);
  });
  it("sends a wrong prediction to relearning without adding to applied, even with a perfect query", () => {
    const { memory, day } = transferDue();
    for (const value of ["112", "446", "123"]) {
      const attempt = typedAttempt(WINDOW_TRANSFER, { pair: value }, good);
      expect(attempt).toMatchObject({ queryPass: true, predictionPass: false, pass: false });
      expect(attempt.verdicts[0].detail).toMatch(/1, 1, 3/);
      const graded = gradeReview(memory, ID, attempt.pass, day);
      expect(graded).toMatchObject({ outcome: "relearn", nextDue: addDays(day, 1) });
      expect(graded.memory.topics[ID]).toMatchObject({ stage: 0, applied: 0, recalled: 1, lapses: 1 });
      // Fixing it afterwards on the same day cannot earn the credit back.
      expect(gradeReview(graded.memory, ID, true, day).memory.topics[ID].applied).toBe(0);
    }
  });
  it("sends a right prediction with a wrong query to relearning", () => {
    const { memory, day } = transferDue();
    const attempt = typedAttempt(WINDOW_TRANSFER, { pair: "113" }, "SELECT runner, division, points, RANK() OVER (ORDER BY points DESC) AS place FROM results ORDER BY division, points DESC, runner_id");
    expect(attempt).toMatchObject({ queryPass: false, predictionPass: true, pass: false });
    expect(attempt.checks.filter(check => !check.pass)[0].detail).toMatch(/Missing PARTITION BY division/);
    expect(gradeReview(memory, ID, attempt.pass, day).memory.topics[ID]).toMatchObject({ applied: 0, lapses: 1 });
  });
  it("never counts help as unaided: hint, copy or paste before a fully right attempt still relearns", () => {
    const { memory, day } = transferDue();
    const helped = restoreMemory(JSON.stringify(markAssisted(memory, ID, day)));
    const attempt = typedAttempt(WINDOW_TRANSFER, { pair: "113" }, good);
    const graded = gradeReview(helped, ID, attempt.pass, day);
    expect(graded).toMatchObject({ outcome: "relearn", nextDue: addDays(day, 1) });
    expect(graded.memory.topics[ID]).toMatchObject({ applied: 0, lapses: 1, assisted: false });
  });
  it("keeps the 1, 3, 7, 14 day cadence and the backup format unchanged", () => {
    const { memory, day } = transferDue();
    expect(memory.topics[ID].due).toBe(addDays(D, 4));
    const progress = recordAttempt(freshProgress(), windowMission, { query: QUIZ_WORKED }).progress;
    const after = gradeReview(memory, ID, typedAttempt(WINDOW_TRANSFER, { pair: "113" }, good).pass, day).memory;
    const text = createBackup(progress, after, new Date(`${D}T10:00:00Z`));
    expect(Object.keys(JSON.parse(text))).toEqual(["app", "format", "exportedAt", "progress", "memory"]);
    const result = readBackup(text);
    expect(result.ok === true && result.memory).toEqual(after);
    expect(result.ok === true && result.progress).toEqual(progress);
  });
});
