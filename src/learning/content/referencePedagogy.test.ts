import { expect, test } from "vitest";
import { course } from "./adapter";
import { conceptGuide } from "./conceptGuides";
import { firstWorkedVariant, scopedVariants } from "./methodScope";
import { isUniversityTask } from "../../university/catalog";
import { solutionFor } from "../../solutions/model";
import { localizeTask } from "../../locales/catalog";

test("each of the 86 reference paths has an explanatory bridge and a real, distinct practice variant", () => {
  const reference = course.filter(lesson => lesson.mode === "reference");
  expect(reference).toHaveLength(86);
  for (const lesson of reference) {
    const guide = conceptGuide(lesson.id)!;
    const worked = firstWorkedVariant(lesson.practice, lesson.registryLessonId)!;
    expect(worked, lesson.id).toBeDefined();
    for (const locale of ["pl", "en"] as const) {
      expect(guide.foundation[locale].length, lesson.id).toBeGreaterThan(40);
      expect(guide.intuition[locale].length, lesson.id).toBeGreaterThan(40);
      expect(solutionFor(localizeTask(worked, locale)).some(step => step.kind === "working" && step.reason.length > 0), lesson.id).toBe(true);
    }
    const variants = lesson.practice.flatMap(ref => scopedVariants(ref, lesson.registryLessonId));
    expect(variants.some(task => task.contentKey !== worked.contentKey), lesson.id).toBe(true);
  }
});

test("inverse-system and chain placements use verified problem structure", () => {
  const inverse = course.find(lesson => lesson.id === "mathematics.integration-system-inverse")!;
  const chain = course.find(lesson => lesson.id === "mathematics.integration-derivative-chain")!;
  for (const task of inverse.practice.flatMap(ref => scopedVariants(ref, inverse.registryLessonId))) {
    expect(isUniversityTask(task) && task.university.kind === "linear-application" &&
      task.university.method === "ax" && task.university.rhs.every(row => row.length === 1)).toBe(true);
  }
  for (const task of chain.practice.flatMap(ref => scopedVariants(ref, chain.registryLessonId)).filter(task => task.templateId === "derivative-formula")) {
    expect(isUniversityTask(task) && task.university.kind === "derivative" && task.university.formula.kind === "composition").toBe(true);
  }
});
