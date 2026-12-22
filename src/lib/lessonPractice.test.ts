import { describe, expect, it } from "vitest";
import type { LessonData } from "../data/lessons";
import { practiceCoverage, practiceLesson } from "./practiceCatalog";
import { dueReviews, practiceEnabled, recommendedInterval, restoreReviews, retrievalItems, scheduleReview } from "./lessonPractice";

const lesson: LessonData = { id: "test", moduleId: "python-programming", title: "Python", category: "Python", xpReward: 50, steps: [
  { type: "quiz", title: "Output", difficulty: "easy", question: "Which Python function displays text?", options: [{ label: "A", text: "print" }, { label: "B", text: "input" }], correctAnswer: "A", explanation: "print sends a value to the screen; input asks the user for a value." },
  { type: "quiz", title: "Input", difficulty: "easy", question: "Which function asks for a value?", options: [{ label: "A", text: "input" }, { label: "B", text: "print" }], correctAnswer: "A", explanation: "input pauses to read a value typed by the user." },
] };
describe("optional lesson retrieval", () => {
  it("defaults off outside the draft, including persisted draft switch and query", () => {
    expect(practiceEnabled("aiblty.com", "?practice=1", "on")).toBe(false);
    expect(practiceEnabled("id-preview--abc.lovable.app", "?practice=1", "on")).toBe(false);
    expect(practiceEnabled("id-preview-1--abc.lovable.app", "?practice=1", null)).toBe(true);
    expect(practiceEnabled("localhost", "", "on")).toBe(true);
    expect(practiceEnabled("localhost", "", "off")).toBe(false);
  });
  it("only reuses real quiz questions already taught, preserving answer labels and explanations", () => {
    expect(retrievalItems(lesson, 0)).toHaveLength(1);
    expect(retrievalItems(lesson, -1)).toHaveLength(0);
    expect(retrievalItems(lesson)[0]).toMatchObject({ question: lesson.steps[0].question, answer: "A", why: lesson.steps[0].explanation });
  });
  it("rejects invalid labels, repeated labels, generic questions and mismatched modules", () => {
    expect(retrievalItems({ ...lesson, steps: [{ ...lesson.steps[0], correctAnswer: "print" }] })).toEqual([]);
    expect(retrievalItems({ ...lesson, steps: [{ ...lesson.steps[0], options: [{ label: "A", text: "print" }, { label: "A", text: "input" }] }] })).toEqual([]);
    expect(retrievalItems({ ...lesson, steps: [{ ...lesson.steps[0], explanation: "Professionals reduce uncertainty before change." }] })).toEqual([]);
    expect(practiceLesson("systems-analysis", "design-patterns-intro")).toBeUndefined();
    expect(practiceLesson("python-programming", "hello-world")).toBeUndefined();
  });
  it("audits all 18 registered courses without declaring generic profiles covered", () => {
    const coverage = practiceCoverage();
    expect(coverage).toHaveLength(18);
    expect(coverage.reduce((sum, course) => sum + course.total, 0)).toBe(1234);
    expect(coverage.find(course => course.moduleId === "cad-bim")?.eligible).toBe(0);
    expect(coverage.find(course => course.moduleId === "degree-computing-core")?.eligible).toBe(0);
    for (const moduleId of ["python-programming", "cybersecurity", "web-technologies"]) {
      const course = coverage.find(entry => entry.moduleId === moduleId)!;
      expect(course.eligible).toBe(course.total);
      for (const entry of course.lessons) expect(retrievalItems(practiceLesson(moduleId, entry.id)!)).not.toHaveLength(0);
    }
  });
});
describe("learner-controlled reviews", () => {
  it("offers 1, 3, 7 day recommendations without forcing a schedule", () => {
    expect([recommendedInterval(), recommendedInterval(1), recommendedInterval(3), recommendedInterval(7)]).toEqual([1, 3, 7, 7]);
  });
  it("schedules chosen spacing, replaces duplicates and does not affect other lessons", () => {
    const now = new Date("2026-12-13T12:00:00Z");
    const one = scheduleReview([], "python", "a", 1, now);
    expect(one[0].due).toBe("2026-12-14T12:00:00.000Z");
    const three = scheduleReview(one, "python", "a", 3, now);
    expect(three).toHaveLength(1);
    expect(three[0].due).toBe("2026-12-16T12:00:00.000Z");
    const seven = scheduleReview(three, "security", "a", 7, now);
    expect(seven).toHaveLength(2);
    expect(seven[1].due).toBe("2026-12-20T12:00:00.000Z");
  });
  it("restores review dates across refresh and ignores corrupt storage", () => {
    const queue = scheduleReview([], "python", "a", 1, new Date("2026-12-13T12:00:00Z"));
    expect(restoreReviews(JSON.stringify(queue))).toEqual(queue);
    expect(restoreReviews("bad")).toEqual([]);
    expect(restoreReviews(JSON.stringify([{ ...queue[0], due: "bad" }, { ...queue[0], interval: 0 }]))).toEqual([]);
  });
  it("shows due items only when their chosen date arrives, and postponement removes them from due", () => {
    const start = new Date("2026-12-13T12:00:00Z");
    const queue = scheduleReview([], "python", "a", 1, start);
    expect(dueReviews(queue, start.getTime())).toHaveLength(0);
    const tomorrow = new Date("2026-12-14T12:00:00Z");
    expect(dueReviews(queue, tomorrow.getTime())).toHaveLength(1);
    expect(dueReviews(scheduleReview(queue, "python", "a", 1, tomorrow), tomorrow.getTime())).toHaveLength(0);
    expect(dueReviews([])).toEqual([]);
  });
});