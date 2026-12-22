import type { LessonData, LessonStep } from "../data/lessons";

export const PRACTICE_SWITCH = "aiblty.practice-preview";
export const REVIEW_KEY = "aiblty.lesson-practice-reviews.v1";
export function isDraftPracticeHost(host: string): boolean {
  return host === "localhost" || host === "127.0.0.1" || /^id-preview-\d+--[^.]+\.lovable\.app$/.test(host);
}
export function practiceEnabled(host: string, search: string, draftSwitch: string | null, flag?: string): boolean {
  return flag === "true" || (isDraftPracticeHost(host) && (new URLSearchParams(search).get("practice") === "1" || draftSwitch === "on"));
}
export function currentPracticeEnabled(): boolean {
  let setting: string | null = null;
  try { setting = sessionStorage.getItem(PRACTICE_SWITCH); } catch { /* Preview query still works. */ }
  return practiceEnabled(window.location.hostname, window.location.search, setting, import.meta.env.VITE_LESSON_PRACTICE_ENABLED);
}
export interface RetrievalItem {
  index: number;
  title: string;
  question: string;
  options: { label: string; text: string }[];
  answer: string;
  why: string;
}
// Do not disguise generic metadata scaffolds as subject-specific retrieval.
const generic = /clarify the outcome and constraints|i can define it simply, create or configure|recall the pattern you drilled|write clear code and test it|understanding .*—|the opposite of |a tool you must memorise without understanding|that five-part recall test|professionals reduce uncertainty before change|you now know the pattern|building websites, apps, games, or data systems|this demonstrates .* in (?:html|css|javascript)/i;
export function retrievalItems(lesson: LessonData, taughtThrough = lesson.steps.length - 1): RetrievalItem[] {
  // These profiles reuse one domain-wide template for every topic. Exclude them
  // until their own substantive subject knowledge has been authored.
  if (lesson.steps.some(step => step.title === "60-second mastery check" && step.explanation.includes("five-part recall test"))) return [];
  return lesson.steps.flatMap((step: LessonStep, index) => {
    if (index > taughtThrough || step.type !== "quiz" || !step.question?.trim() || !step.explanation?.trim() || !step.options || step.options.length < 2) return [];
    const labels = step.options.map(option => option.label);
    const answer = step.options.find(option => option.label === step.correctAnswer);
    if (!answer || new Set(labels).size !== labels.length || step.options.some(option => !option.text.trim()) || generic.test(`${step.question} ${answer.text} ${step.explanation}`)) return [];
    if (answer.text.length > 30 && step.question.toLowerCase().includes(answer.text.toLowerCase())) return [];
    return [{ index, title: step.title, question: step.question, options: step.options, answer: answer.label, why: step.explanation }];
  });
}
export type ReviewInterval = 1 | 3 | 7;
export interface PracticeReview {
  moduleId: string;
  lessonId: string;
  due: string;
  interval: ReviewInterval;
}
export function recommendedInterval(previous?: ReviewInterval): ReviewInterval { return previous === 1 ? 3 : previous === 3 ? 7 : previous === 7 ? 7 : 1; }
export function scheduleReview(queue: PracticeReview[], moduleId: string, lessonId: string, interval: ReviewInterval, now = new Date()): PracticeReview[] {
  if (![1, 3, 7].includes(interval)) return queue;
  const due = new Date(now);
  due.setDate(due.getDate() + interval);
  return [...queue.filter(item => item.moduleId !== moduleId || item.lessonId !== lessonId), { moduleId, lessonId, interval, due: due.toISOString() }];
}
export function restoreReviews(raw: string | null): PracticeReview[] {
  try {
    const data = JSON.parse(raw || "[]");
    if (!Array.isArray(data)) return [];
    return data.filter(item => typeof item.moduleId === "string" && typeof item.lessonId === "string" && [1, 3, 7].includes(item.interval) && typeof item.due === "string" && Number.isFinite(Date.parse(item.due)));
  } catch { return []; }
}
export function dueReviews(queue: PracticeReview[], now = Date.now()): PracticeReview[] {
  return queue.filter(item => Date.parse(item.due) <= now).sort((a, b) => Date.parse(a.due) - Date.parse(b.due));
}
export function loadReviews(): PracticeReview[] {
  try { return restoreReviews(localStorage.getItem(REVIEW_KEY)); } catch { return []; }
}
export function saveReviews(queue: PracticeReview[]): boolean {
  try { localStorage.setItem(REVIEW_KEY, JSON.stringify(queue)); window.dispatchEvent(new Event("practice-reviews-changed")); return true; } catch { return false; }
}