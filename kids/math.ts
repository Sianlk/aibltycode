type Puzzle = {
  id: string; story: string; question: string; picture: string; answers: readonly string[];
  correct: string; cue: string; explain: string;
};

const puzzle = (id: string, story: string, question: string, picture: string, answers: readonly string[], correct: string, cue: string, explain: string): Puzzle =>
  ({ id, story, question, picture, answers, correct, cue, explain });

export const ISLAND_STOPS = [
  { id: "numbers", icon: "✦", title: "Number Garden", skill: "Count, add and subtract", puzzles: [
    puzzle("seeds", "Mara plants 3 red seeds and 4 blue seeds.", "How many seeds altogether?", "● ● ●   +   ● ● ● ●", ["6", "7", "8"], "7", "Start at 4 and count on 3.", "4, then 5, 6, 7. There are 7 seeds."),
    puzzle("pond", "Nine ducks are on the pond. Two waddle away.", "How many stay?", "● ● ● ● ● ● ●   −2 from 9", ["6", "8", "7"], "7", "Subtraction counts what’s left.", "9 minus 2 is 7."),
  ] },
  { id: "groups", icon: "▦", title: "Market Crates", skill: "Multiply and divide in equal groups", puzzles: [
    puzzle("baskets", "Three baskets hold four pears each.", "How many pears altogether?", "[●●●●]  [●●●●]  [●●●●]", ["7", "12", "16"], "12", "Groups × in each = altogether.", "3 groups of 4 make 12."),
    puzzle("sharing", "Share 15 apples equally between 3 stalls.", "How many apples does each stall get?", "15 apples → □   □   □", ["3", "4", "5"], "5", "Divide means share into equal groups.", "Three equal groups of 5 use all 15 apples."),
  ] },
  { id: "fractions", icon: "◐", title: "Pizza Dock", skill: "Fractions and equivalent parts", puzzles: [
    puzzle("pizza", "A pizza has 8 equal slices. Three are topped with corn.", "What fraction is topped with corn?", "■ ■ ■ □ □ □ □ □", ["3/5", "3/8", "5/8"], "3/8", "Bottom is all equal parts. Top is the parts you picked.", "3 chosen slices out of 8 equal slices make 3/8."),
    puzzle("half", "One raft carries half an orange. Another carries exactly the same amount, cut into quarters.", "How many quarters are equal to half?", "■ □    =    ■ ■ □ □", ["1 quarter", "2 quarters", "3 quarters"], "2 quarters", "Equal fractions cover the same amount.", "Two quarters, or 2/4, cover the same share as 1/2."),
  ] },
  { id: "measure", icon: "▱", title: "Tile Workshop", skill: "Area and perimeter", puzzles: [
    puzzle("area", "A floor has 4 rows of 3 square tiles, with no gaps.", "How many tiles cover the floor?", "▦  4 rows × 3 tiles", ["7", "12", "14"], "12", "Area fills the space inside.", "4 rows of 3 tiles give an area of 12 square tiles."),
    puzzle("fence", "A rectangular garden is 4 metres long and 3 metres wide.", "How much fence goes all the way round?", "▭  4 m × 3 m", ["12 m", "7 m", "14 m"], "14 m", "Perimeter is the path around.", "Walk all four sides: 4 + 3 + 4 + 3 = 14 metres."),
  ] },
  { id: "patterns", icon: "➜", title: "Robot Path", skill: "Patterns and missing numbers", puzzles: [
    puzzle("route", "A robot lights up stepping stones numbered 2, 5, 8, 11.", "Which number should light next?", "2 → 5 → 8 → 11 → ?", ["13", "15", "14"], "14", "Find the jump, then repeat it.", "Each step adds 3, so 11 + 3 = 14."),
    puzzle("box", "A number goes into a box. The box doubles it and then adds 1. Out comes 13.", "What number went in?", "? → ×2 → +1 → 13", ["7", "6", "5"], "6", "Work backwards and undo the last step first.", "13 − 1 = 12; 12 ÷ 2 = 6."),
  ] },
  { id: "data", icon: "▥", title: "Weather Tower", skill: "Charts and chance", puzzles: [
    puzzle("tally", "The island log counts 4 sunny days, 2 rainy days and 1 windy day. Each day has one label.", "What is the most common kind of day?", "Sun ■■■■   Rain ■■   Wind ■", ["Windy", "Sunny", "Rainy"], "Sunny", "The biggest count is the most common.", "Sunny days have a count of 4, higher than both other counts."),
    puzzle("chance", "A bag holds 3 blue shells and 1 pink shell. You pick one without looking; each shell is equally likely.", "What is the chance of picking pink?", "● ● ● ○", ["1/3", "1/2", "1/4"], "1/4", "Favourable outcomes over all equally likely outcomes.", "There is 1 pink shell out of 4 shells, so the chance is 1/4."),
  ] },
] as const;

export function checkPuzzle(item: Puzzle, answer: string): { solved: boolean; feedback: string } {
  return answer === item.correct
    ? { solved: true, feedback: item.explain }
    : { solved: false, feedback: `Not yet. ${item.cue} Have another go.` };
}
