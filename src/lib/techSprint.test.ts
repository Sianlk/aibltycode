import { describe, expect, it } from "vitest";
import { advanceSprint, dailyQuestions, firstTryScore, freshSprint, localDay, restoreSprint, submitAnswer, techSprintEnabled } from "./techSprint";

function finish(day: string, previous = freshSprint(day)) {
  return dailyQuestions(day).reduce((state, q) => advanceSprint(submitAnswer(state, q.answer)), previous);
}
describe("private Tech Sprint", () => {
  it("is off by default and cannot be query-enabled on public or main-preview hosts", () => {
    expect(techSprintEnabled(undefined, "aiblty.com", "?preview=1")).toBe(false);
    expect(techSprintEnabled(undefined, "id-preview--abc.lovable.app", "?preview=1")).toBe(false);
    expect(techSprintEnabled(undefined, "localhost", "")).toBe(false);
    expect(techSprintEnabled(undefined, "id-preview-1--abc.lovable.app", "?preview=1")).toBe(true);
    expect(techSprintEnabled("true", "aiblty.com", "")).toBe(true);
  });
  it("rotates one question per topic daily with deterministic refresh results", () => {
    const today = dailyQuestions("2026-12-12");
    expect(today).toHaveLength(3);
    expect(today.map(q => q.topic)).toEqual(["Basic coding", "Safe browsing", "Accessible web design"]);
    expect(dailyQuestions("2026-12-12")).toEqual(today);
    expect(dailyQuestions("2026-12-13").every((q, i) => q.title !== today[i].title)).toBe(true);
    expect(today.every(q => q.explanation.length > 60)).toBe(true);
  });
  it("uses the device's calendar date", () => {
    expect(localDay(new Date(2026, 0, 2, 23, 59))).toBe("2026-01-02");
  });
  it("requires correct answers before advancing and counts retries without first-try credit", () => {
    const day = "2026-12-12";
    const answer = dailyQuestions(day)[0].answer;
    const wrong = submitAnswer(freshSprint(day), (answer + 1) % 3);
    expect(advanceSprint(wrong).step).toBe(0);
    expect(submitAnswer(wrong, answer)).toEqual(wrong);
    const retry = submitAnswer({ ...wrong, selected: null }, answer);
    expect(retry.attempts[0]).toBe(2);
    expect(firstTryScore(retry)).toBe(0);
    expect(advanceSprint(retry).step).toBe(1);
    expect(firstTryScore(finish(day))).toBe(3);
  });
  it("persists answers, attempts and progress through refresh and rejects broken data", () => {
    const state = submitAnswer(freshSprint("2026-12-12"), 0);
    expect(restoreSprint(JSON.stringify(state), state.day)).toEqual(state);
    expect(restoreSprint("broken", state.day)).toEqual(freshSprint(state.day));
    expect(restoreSprint(JSON.stringify({ ...state, attempts: [] }), state.day)).toEqual(freshSprint(state.day));
  });
  it("increments only on completion and at most once per day, including replay", () => {
    const day = "2026-12-12";
    const completed = finish(day);
    expect(completed.step).toBe(3);
    expect(completed.streak).toBe(1);
    const replay = finish(day, { ...freshSprint(day), streak: completed.streak, lastCompleted: day });
    expect(replay.streak).toBe(1);
    expect(advanceSprint(completed)).toEqual(completed);
  });
  it("extends consecutive days and resets after a missed day", () => {
    const completed = finish("2026-12-12");
    expect(finish("2026-12-13", restoreSprint(JSON.stringify(completed), "2026-12-13")).streak).toBe(2);
    const missed = restoreSprint(JSON.stringify(completed), "2026-12-14");
    expect(missed.streak).toBe(0);
    expect(finish("2026-12-14", missed).streak).toBe(1);
  });
  it("does not increment a streak when the clock is moved backwards", () => {
    const completed = finish("2026-12-13");
    expect(finish("2026-12-12", restoreSprint(JSON.stringify(completed), "2026-12-12")).streak).toBe(1);
  });
});