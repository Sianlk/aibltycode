import { describe, expect, it } from "vitest";
import { ISLAND_STOPS, checkPuzzle } from "../../kids/math";
describe("original kids maths puzzles", () => {
  it("has six stops, two distinct well-formed puzzles each", () => {
    const puzzles = ISLAND_STOPS.flatMap(item => [...item.puzzles]);
    expect(ISLAND_STOPS).toHaveLength(6);
    expect(new Set(puzzles.map(item => item.id)).size).toBe(12);
    for (const item of puzzles) {
      expect(item.answers).toHaveLength(3);
      expect(new Set(item.answers).size).toBe(3);
      expect(item.answers.filter(answer => checkPuzzle(item, answer).solved)).toEqual([item.correct]);
      expect(checkPuzzle(item, "invalid").feedback).toContain(item.cue);
    }
  });
  it("checks the authored arithmetic and changed-topic transfer cases", () => {
    const actual = ISLAND_STOPS.flatMap(item => [...item.puzzles]).map(item => item.correct);
    expect(actual).toEqual([String(3 + 4), String(9 - 2), String(3 * 4), String(15 / 3), "3/8", "2 quarters", String(4 * 3), `${2*(4+3)} m`, String(11 + 3), String((13 - 1) / 2), "Sunny", "1/4"]);
  });
});
