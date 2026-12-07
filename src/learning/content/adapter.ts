import { beginnerLessons } from "./beginner";
import { matrixLessons } from "./matrices";
import { lessonPractice } from "../lessonPractice";

const beginner = beginnerLessons.map(lesson => {
  const binding = lessonPractice[lesson.registryLessonId];
  return { ...lesson, mode: "authored" as const, practice: binding ? [binding] : [] };
});
const matrices = matrixLessons.map(lesson => ({ ...lesson, mode: "reference" as const }));
export const course = [...beginner, ...matrices];
export type CourseLesson = typeof course[number];
export const courseByContent = new Map(course.map(lesson => [lesson.id, lesson]));
export const courseByLesson = new Map(course.map(lesson => [lesson.registryLessonId, lesson]));
