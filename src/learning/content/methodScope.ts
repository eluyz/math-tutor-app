import { variantsFor, type MathPractice } from "../lessonPractice";
import type { GeneratedTask } from "../../generators";
import { isUniversityTask } from "../../university/catalog";
import { polynomialValue } from "../../university/polynomial";
import type { LessonId } from "../contracts";

/** Active scope restrictions for families whose variants cross a teaching boundary. */
export function matchesLessonScope(lesson: LessonId, task: GeneratedTask): boolean {
  if (!isUniversityTask(task)) return true;
  const p = task.university;
  if (p.kind === "integral" && lesson.startsWith("mathematics.integration-integral-")) {
    const route = lesson.replace("mathematics.integration-integral-", "");
    return (route === "recurring" ? "recurrence" : route) === p.method;
  }
  switch (lesson) {
    case "mathematics.integration-system-inverse":
      return p.kind === "linear-application" && p.method === "ax" && p.rhs.every(row => row.length === 1);
    case "mathematics.integration-system-substitution":
      return p.kind === "system" && p.method === "substitution";
    case "mathematics.integration-system-elimination":
      return p.kind === "system" && p.method === "elimination";
    case "mathematics.integration-limit-cancellation":
      return p.kind !== "limit-point" || polynomialValue(p.denominator, p.at).numerator === 0n;
    case "mathematics.integration-derivative-product-quotient":
      // A general formula resource remains available in Exercises, but is too broad for this method-specific route.
      return task.templateId !== "derivative-formula" || (p.kind === "derivative" && p.formula.kind === "product");
    case "mathematics.integration-derivative-chain":
      return task.templateId !== "derivative-formula" || (p.kind === "derivative" && p.formula.kind === "composition");
    default:
      return true;
  }
}


export function scopedVariants(ref: MathPractice, lesson: LessonId) {
  return variantsFor(ref).filter(task => matchesLessonScope(lesson, task));
}

export function firstWorkedVariant(references: readonly MathPractice[], lesson: LessonId) {
  for (const reference of references) {
    const task = scopedVariants(reference, lesson)[0];
    if (task) return task;
  }
}
