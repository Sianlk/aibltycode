import { moduleInfo, moduleLessons } from "../data/moduleData";
import { getLessonById } from "../data/lessons";
import { retrievalItems } from "./lessonPractice";

export function practiceLesson(moduleId: string, lessonId: string) {
  if (!moduleLessons[moduleId]?.some(meta => meta.id === lessonId)) return undefined;
  const lesson = getLessonById(lessonId);
  return lesson?.moduleId === moduleId ? lesson : undefined;
}
export function practiceCoverage() {
  return Object.entries(moduleLessons).map(([moduleId, entries]) => {
    const lessons = entries.map(meta => {
      const lesson = practiceLesson(moduleId, meta.id);
      const items = lesson ? retrievalItems(lesson) : [];
      return { id: meta.id, title: meta.title, questions: items.length, reason: !lesson ? "Wrong-module or missing lookup" : !items.length ? "No eligible subject-specific quiz; generic/invalid source excluded" : null };
    });
    return { moduleId, title: moduleInfo[moduleId]?.title || moduleId, total: entries.length, eligible: lessons.filter(lesson => lesson.questions > 0).length, questions: lessons.reduce((total, lesson) => total + lesson.questions, 0), lessons };
  });
}