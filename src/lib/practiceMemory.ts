// Pure rules for Review Today: a spaced schedule in UTC days, evidence levels and
// local backup. Additive to the version 1 progress save, which this never rewrites.
import { MAX_TYPED_INPUT, MISSIONS, PRACTICE_VERSION, restoreProgress, type PracticeProgress } from "./practiceMissions";
import { GOAL_MAPS, goalAreas, type GoalMap } from "./practiceGoals";
import { hasTransfer } from "./practiceTransfers";

export const MEMORY_KEY = "aiblty.practice-memory.v1";
export const MEMORY_VERSION = 1;
export const INTERVALS = [1, 3, 7, 14];
export type TopicMemory = { stage: number; due: string; learnedOn: string; reviews: number; recalled: number; applied: number; lapses: number; lastGradedOn: string | null; assisted: boolean };
export type PracticeMemory = { version: number; topics: Record<string, TopicMemory> };
export type ReviewKind = "recall" | "transfer";

// ---------- UTC days ----------
export const utcDay = (date: Date) => date.toISOString().slice(0, 10);
export function isDay(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  return !Number.isNaN(time) && utcDay(new Date(time)) === value;
}
export const addDays = (day: string, days: number) => utcDay(new Date(Date.parse(`${day}T00:00:00Z`) + days * 86_400_000));
export const showDay = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);

// ---------- Schedule ----------
export const freshMemory = (): PracticeMemory => ({ version: MEMORY_VERSION, topics: {} });
const topic = (learnedOn: string, due: string): TopicMemory => ({ stage: 0, due, learnedOn, reviews: 0, recalled: 0, applied: 0, lapses: 0, lastGradedOn: null, assisted: false });
const known = (id: string) => MISSIONS.some(mission => mission.id === id);

// Learning a mission queues its first review for the next UTC day. Already-queued topics are left alone.
export function enrol(memory: PracticeMemory, id: string, today: string): PracticeMemory {
  if (!known(id) || memory.topics[id]) return memory;
  return { ...memory, topics: { ...memory.topics, [id]: topic(today, addDays(today, 1)) } };
}
// Missions solved before reviews existed were learned on an unknown earlier day, so they are due straight away.
export function migrateMemory(memory: PracticeMemory, progress: PracticeProgress, today: string): PracticeMemory {
  const topics = { ...memory.topics };
  for (const mission of MISSIONS) if (progress.missions[mission.id]?.solved && !topics[mission.id]) topics[mission.id] = topic(today, today);
  return { ...memory, topics };
}
export const isDue = (item: TopicMemory | undefined, today: string) => !!item && item.due <= today;
// First review is a blank recall of the mission; reviews then alternate with its transfer problem when one exists.
export const reviewKind = (item: TopicMemory, id: string): ReviewKind => (item.reviews % 2 === 1 && hasTransfer(id) ? "transfer" : "recall");

export function markAssisted(memory: PracticeMemory, id: string, today: string): PracticeMemory {
  const item = memory.topics[id];
  if (!isDue(item, today) || item.assisted) return memory;
  return { ...memory, topics: { ...memory.topics, [id]: { ...item, assisted: true } } };
}

export type Grade = { memory: PracticeMemory; outcome: "advanced" | "relearn" | "ignored"; nextDue: string | null };
// Grades the first attempt of a due review. Anything not due is ignored, so repeat submissions cannot move the schedule.
export function gradeReview(memory: PracticeMemory, id: string, passedFirstTry: boolean, today: string): Grade {
  const item = memory.topics[id];
  if (!isDue(item, today)) return { memory, outcome: "ignored", nextDue: item?.due ?? null };
  const kind = reviewKind(item, id);
  const advanced = passedFirstTry && !item.assisted;
  const stage = advanced ? Math.min(item.stage + 1, INTERVALS.length - 1) : 0;
  const due = addDays(today, INTERVALS[stage]);
  const next: TopicMemory = {
    ...item, stage, due, reviews: Math.min(item.reviews + 1, 9999), lastGradedOn: today, assisted: false,
    recalled: item.recalled + (advanced && kind === "recall" ? 1 : 0), applied: item.applied + (advanced && kind === "transfer" ? 1 : 0), lapses: item.lapses + (advanced ? 0 : 1),
  };
  return { memory: { ...memory, topics: { ...memory.topics, [id]: next } }, outcome: advanced ? "advanced" : "relearn", nextDue: due };
}

// ---------- Restore ----------
const plain = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const whole = (value: unknown, max: number): value is number => Number.isInteger(value) && (value as number) >= 0 && (value as number) <= max;
function cleanTopic(value: unknown): TopicMemory | null {
  if (!plain(value)) return null;
  const { stage, due, learnedOn, reviews, recalled, applied, lapses, lastGradedOn, assisted } = value;
  if (!whole(stage, INTERVALS.length - 1) || !isDay(due) || !isDay(learnedOn) || !whole(reviews, 9999) || !whole(recalled, 9999) || !whole(applied, 9999) || !whole(lapses, 9999)) return null;
  if (!(lastGradedOn === null || isDay(lastGradedOn)) || typeof assisted !== "boolean" || recalled + applied + lapses > reviews) return null;
  return { stage, due, learnedOn, reviews, recalled, applied, lapses, lastGradedOn: lastGradedOn as string | null, assisted };
}
// Returns null when the top level is not a version 1 memory state; unknown or malformed topics are dropped.
function cleanMemory(data: unknown): PracticeMemory | null {
  if (!plain(data) || data.version !== MEMORY_VERSION || !plain(data.topics)) return null;
  const result = freshMemory();
  for (const mission of MISSIONS) {
    if (!Object.prototype.hasOwnProperty.call(data.topics, mission.id)) continue;
    const item = cleanTopic(data.topics[mission.id]);
    if (item) result.topics[mission.id] = item;
  }
  return result;
}
export function restoreMemory(raw: string | null): PracticeMemory {
  try { return cleanMemory(JSON.parse(raw ?? "")) ?? freshMemory(); } catch { return freshMemory(); }
}

// ---------- Evidence and coverage ----------
export type Evidence = { practised: boolean; recalled: boolean; applied: boolean };
export const evidenceFor = (progress: PracticeProgress, memory: PracticeMemory, id: string): Evidence => ({
  practised: !!progress.missions[id]?.solved || !!memory.topics[id], recalled: (memory.topics[id]?.recalled ?? 0) > 0, applied: (memory.topics[id]?.applied ?? 0) > 0,
});
export function memorySummary(progress: PracticeProgress, memory: PracticeMemory, today: string) {
  const ids = MISSIONS.map(mission => mission.id).filter(id => memory.topics[id]);
  const dueNow = ids.filter(id => isDue(memory.topics[id], today)).sort((a, b) => memory.topics[a].due.localeCompare(memory.topics[b].due));
  const upcoming = ids.filter(id => !isDue(memory.topics[id], today)).sort((a, b) => memory.topics[a].due.localeCompare(memory.topics[b].due));
  const evidence = MISSIONS.map(mission => evidenceFor(progress, memory, mission.id));
  return { dueNow, upcoming, nextReview: upcoming.length ? memory.topics[upcoming[0]].due : null, total: MISSIONS.length, practised: evidence.filter(item => item.practised).length, recalled: evidence.filter(item => item.recalled).length, applied: evidence.filter(item => item.applied).length };
}
// Counts published areas only. This is coverage of practice here, never an estimate of an exam result.
export function goalCoverage(map: GoalMap, progress: PracticeProgress, memory: PracticeMemory) {
  const areas = goalAreas(map);
  const practised = (ids: string[]) => ids.some(id => evidenceFor(progress, memory, id).practised);
  return { total: areas.length, available: areas.filter(area => area.missions.length > 0).length, practised: areas.filter(area => practised(area.missions)).length };
}
export { GOAL_MAPS };

// ---------- Local backup ----------
export const BACKUP_APP = "aiblty-practice";
export const BACKUP_FORMAT = 1;
export const BACKUP_MAX_BYTES = 100_000;
export const createBackup = (progress: PracticeProgress, memory: PracticeMemory, now: Date) => JSON.stringify({ app: BACKUP_APP, format: BACKUP_FORMAT, exportedAt: now.toISOString(), progress, memory }, null, 2);

function progressProblem(data: unknown): string | null {
  if (!plain(data) || data.version !== PRACTICE_VERSION || !plain(data.missions)) return "its progress section is missing or from another version";
  for (const [id, entry] of Object.entries(data.missions)) {
    if (!known(id)) return `it names a mission this version does not have (${id.slice(0, 40)})`;
    if (!plain(entry) || typeof entry.solved !== "boolean" || !whole(entry.attempts, 999) || !whole(entry.hints, 3) || !plain(entry.input)) return `the entry for ${id} is malformed`;
    const { answers, query } = entry.input;
    if (query !== undefined && (typeof query !== "string" || query.length > (MISSIONS.find(mission => mission.id === id)?.kind === "typed" ? MAX_TYPED_INPUT : 300))) return `the saved query for ${id} is malformed`;
    if (answers !== undefined && (!plain(answers) || Object.values(answers).some(value => typeof value !== "string" || value.length > 40))) return `the saved choices for ${id} are malformed`;
  }
  return null;
}
export type BackupResult = { ok: true; progress: PracticeProgress; memory: PracticeMemory; exportedAt: string; solved: number; topics: number } | { ok: false; error: string };
// Accepts only a complete, well-formed backup written by this hub. Nothing is merged: the caller replaces or does nothing.
export function readBackup(text: string): BackupResult {
  const reject = (error: string): BackupResult => ({ ok: false, error: `This backup was not loaded: ${error}.` });
  if (typeof text !== "string" || new TextEncoder().encode(text).length > BACKUP_MAX_BYTES) return reject(`the file is larger than ${BACKUP_MAX_BYTES / 1000} KB`);
  let data: unknown;
  try { data = JSON.parse(text); } catch { return reject("it is not a readable backup file"); }
  if (!plain(data) || data.app !== BACKUP_APP) return reject("it was not made by AIblty practice");
  if (data.format !== BACKUP_FORMAT) return reject("it uses a backup format this version cannot read");
  if (typeof data.exportedAt !== "string" || Number.isNaN(Date.parse(data.exportedAt))) return reject("its export date is missing");
  const problem = progressProblem(data.progress);
  if (problem) return reject(problem);
  const memory = cleanMemory(data.memory);
  if (!memory) return reject("its review section is missing or from another version");
  if (Object.keys(memory.topics).length !== Object.keys((data.memory as PracticeMemory).topics).length) return reject("its review section has a malformed or unknown entry");
  const progress = restoreProgress(JSON.stringify(data.progress));
  return { ok: true, progress, memory, exportedAt: data.exportedAt, solved: MISSIONS.filter(mission => progress.missions[mission.id]?.solved).length, topics: Object.keys(memory.topics).length };
}
