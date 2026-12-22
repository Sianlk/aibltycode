// Predict-before-reveal rules for the typed window mission. Pure and local-only.
// Guided predictions are never scored; they only decide when the worked result may be shown.
import type { Check } from "./practiceMissions";

export type PredictChoice = { value: string; label: string; wrong?: string };
// Exactly one choice has no "wrong" text: that is the right one.
export type PredictQuestion = { id: string; label: string; good: string; choices: PredictChoice[] };
export type Verdict = { id: string; label: string; chosen: string; pass: boolean; detail: string };

// Returns null until every question has one of its own choices, so a partial prediction is never judged.
export function judgePrediction(questions: PredictQuestion[], answers: Record<string, string>): Verdict[] | null {
  const picked = questions.map(question => question.choices.find(choice => choice.value === answers?.[question.id]));
  if (picked.some(choice => !choice)) return null;
  return questions.map((question, at) => ({ id: question.id, label: question.label, chosen: picked[at].label, pass: picked[at].wrong === undefined, detail: picked[at].wrong ?? question.good }));
}

// ---------- Guided practice: has the learner predicted (or explicitly skipped) yet? ----------
export const PREDICT_KEY = "aiblty.practice-predictions.v1";
export const PREDICT_VERSION = 1;
export type PredictEntry = { skipped: boolean; answers: Record<string, string> };
export type PredictState = { version: number; missions: Record<string, PredictEntry> };
// The window mission keeps its questions under "window"; typed missions carry them directly.
type Lesson = { id: string; window?: { predict: PredictQuestion[] }; predict?: PredictQuestion[] };
const questionsOf = (mission: Lesson): PredictQuestion[] | undefined => mission.window?.predict ?? mission.predict;

export const freshPredictions = (): PredictState => ({ version: PREDICT_VERSION, missions: {} });
// The first commitment stands: repeat clicks cannot rewrite a prediction after the answer is on screen.
export function commitPrediction(state: PredictState, mission: Lesson, answers: Record<string, string>): PredictState {
  const questions = questionsOf(mission);
  if (!questions || state.missions[mission.id] || !judgePrediction(questions, answers)) return state;
  const kept = Object.fromEntries(questions.map(question => [question.id, answers[question.id]]));
  return { ...state, missions: { ...state.missions, [mission.id]: { skipped: false, answers: kept } } };
}
export function skipPrediction(state: PredictState, mission: Lesson): PredictState {
  if (!questionsOf(mission) || state.missions[mission.id]) return state;
  return { ...state, missions: { ...state.missions, [mission.id]: { skipped: true, answers: {} } } };
}
export function clearPrediction(state: PredictState, id: string): PredictState {
  if (!state.missions[id]) return state;
  const missions = { ...state.missions };
  delete missions[id];
  return { ...state, missions };
}
// Saves from before predictions existed already showed the worked table, so started or solved work stays open.
export const revealed = (state: PredictState, id: string, saved?: { solved: boolean; attempts: number }) => !!state.missions[id] || !!saved?.solved || (saved?.attempts ?? 0) > 0;

export function restorePredictions(raw: string | null, missions: Lesson[]): PredictState {
  const result = freshPredictions();
  try {
    const data = JSON.parse(raw ?? "");
    if (typeof data !== "object" || data === null || data.version !== PREDICT_VERSION || typeof data.missions !== "object" || data.missions === null) return result;
    for (const mission of missions) {
      const entry = Object.prototype.hasOwnProperty.call(data.missions, mission.id) ? data.missions[mission.id] : null;
      const questions = questionsOf(mission);
      if (!questions || typeof entry !== "object" || entry === null) continue;
      if (entry.skipped === true) result.missions[mission.id] = { skipped: true, answers: {} };
      else if (typeof entry.answers === "object" && entry.answers !== null && judgePrediction(questions, entry.answers)) {
        result.missions[mission.id] = { skipped: false, answers: Object.fromEntries(questions.map(question => [question.id, String(entry.answers[question.id])])) };
      }
    }
  } catch { /* unreadable: start without predictions */ }
  return result;
}

// ---------- Review: the prediction and the typed query are one first attempt ----------
export type TypedAttempt = { checks: Check[]; verdicts: Verdict[]; queryPass: boolean; predictionPass: boolean; pass: boolean };
// Null means "not an attempt": an incomplete prediction or an empty query must not use up the first try.
export function typedAttempt(item: { predict: PredictQuestion[]; evaluate: (query: string) => Check[] }, answers: Record<string, string>, query: string): TypedAttempt | null {
  const verdicts = judgePrediction(item.predict, answers);
  if (!verdicts || !query.trim()) return null;
  const checks = item.evaluate(query);
  const queryPass = checks.length > 0 && checks.every(check => check.pass);
  const predictionPass = verdicts.every(verdict => verdict.pass);
  return { checks, verdicts, queryPass, predictionPass, pass: queryPass && predictionPass };
}
