import { describe, expect, it } from "vitest";
import { checkAnswer, lessons, tracks } from "./skillsWorkbench";
describe("Skills Workbench", () => {
  it("provides unique lessons for every track and valid game choices", () => {
    expect(lessons).toHaveLength(32);
    expect(new Set(lessons.map(item => item.id)).size).toBe(lessons.length);
    for (const [track] of tracks) expect(lessons.filter(item => item.track === track).length).toBeGreaterThan(1);
    for (const lesson of lessons) {
      expect(lesson.choices.length).toBeGreaterThanOrEqual(2);
      expect(new Set(lesson.choices).size).toBe(lesson.choices.length);
      expect(lesson.choices[lesson.correct]).toBeTruthy();
      expect(lesson.transfer.length).toBeGreaterThan(30);
    }
  });
  it.each(lessons)("checks an independent answer for $id", lesson => {
    expect(checkAnswer(lesson, lesson.answer)).toBe(true);
    expect(checkAnswer(lesson, "")).toBe(false);
    expect(checkAnswer(lesson, "<script>")).toBe(false);
    expect(checkAnswer(lesson, "x".repeat(241))).toBe(false);
  });
  it("accepts bounded SQL alternatives and rejects extra statements and wrong predicates", () => {
    const sql = lessons[4];
    expect(checkAnswer(sql, "SELECT COUNT ( 1 ) AS open_count FROM tickets WHERE status='OPEN';")).toBe(true);
    expect(checkAnswer(sql, "SELECT COUNT(*) FROM tickets WHERE status='open'")).toBe(false);
    expect(checkAnswer(sql, "SELECT COUNT(*) FROM tickets WHERE status='OPEN' OR 1=1")).toBe(false);
    expect(checkAnswer(sql, "SELECT COUNT(*) FROM tickets WHERE status='OPEN'; SELECT 1")).toBe(false);
  });
});
