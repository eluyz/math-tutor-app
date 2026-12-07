import { isUniversityTask } from "../../university/catalog";
import type { GeneratedTask } from "../../generators";
import { lessonPractice, lessonVariants } from "../lessonPractice";

export const reviewSkill = "mathematics.finite-rational-limit";
export const reviewLesson = "mathematics.first-sequence-limit";
export const reviewVariants = () => lessonVariants([lessonPractice[reviewLesson]!]).filter(eligibleReviewTask);

// The rubric specifically applies to a ratio of two linear polynomials with nonzero leading coefficients.
export function eligibleReviewTask(task: GeneratedTask) {
  if (!isUniversityTask(task) || task.templateId !== "sequence-rational" || task.difficulty !== "easy" ||
      task.university.kind !== "sequence-rational") return false;
  const expr = task.university.expression;
  return expr.kind === "ratio" && expr.numerator.length === 2 && expr.denominator.length === 2 &&
    expr.numerator[1].numerator !== 0n && expr.denominator[1].numerator !== 0n;
}

export const methodCopy = {
  pl: {
    label: "Które uzasadnienie pasuje do tego ilorazu?",
    normalize: "Dzielę licznik i mianownik przez n. Wyrazy stałe podzielone przez n dążą do zera, a granica mianownika jest niezerowa.",
    substitute: "Podstawiam n = 1, bo pierwszy wyraz wyznacza granicę ciągu.",
    drop: "Usuwam mianownik, bo wszystkie mianowniki dążą do nieskończoności.",
    wrong: "Wynik i uzasadnienie muszą być poprawne, aby zaliczyć powtórkę.",
  },
  en: {
    label: "Which justification applies to this ratio?",
    normalize: "Divide numerator and denominator by n. The constant terms divided by n tend to zero, and the denominator has a nonzero limit.",
    substitute: "Substitute n = 1 because the first term determines the limit.",
    drop: "Remove the denominator because all denominators tend to infinity.",
    wrong: "A review requires both the correct result and a valid justification.",
  },
};
