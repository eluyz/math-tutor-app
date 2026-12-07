import { beginnerLessons } from "./beginner";
import { matrixLessons, type ReferenceLesson } from "./matrices";
import { lessonPractice } from "../lessonPractice";

import { courseCatalogue, practiceFor } from "./courseCatalogue";
import { stageIds } from "../contracts";

const beginner = beginnerLessons.map(lesson => {
  const binding = lessonPractice[lesson.registryLessonId];
  return { ...lesson, mode: "authored" as const, practice: binding ? [binding] : [] };
});
const matrices = matrixLessons.map(lesson => ({ ...lesson, mode: "reference" as const }));
const catalogBacked = courseCatalogue.filter(item => item.catalogBacked).map((item): ReferenceLesson => ({
  ...item, objective: item.title, stages: stageIds.map(id => ({ id })), practice: practiceFor(item.familyRefs),
  coverage: { practiceScope: item.practiceScope === "supported-subset" ? "supported-subset" : "direct-candidate" },
}));
export const course = [...beginner, ...matrices, ...catalogBacked.map(lesson => ({ ...lesson, mode: "reference" as const }))];
export type CourseLesson = typeof course[number];
export const courseByContent = new Map(course.map(lesson => [lesson.id, lesson]));
export const courseByLesson = new Map(course.map(lesson => [lesson.registryLessonId, lesson]));
