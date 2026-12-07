import { expect, test } from "vitest";
import { assessAnswer, type AnswerInput } from "../answers";
import { getAnswerSpec } from "../exercises";
import { localizeTask } from "../locales/catalog";
import { beginnerByContentId, beginnerLessons } from "./content/beginner";
import { stageIds, type LessonId } from "./contracts";
import { lessonPractice, lessonTask } from "./lessonPractice";
import { isPracticeAvailable, learningRegistry } from "./registry";
import { validateRegistry } from "./validateRegistry";

test("the 26 audited bilingual lessons preserve IDs, all six stages and prerequisite skill edges", () => {
  expect(validateRegistry(learningRegistry)).toEqual([]);
  expect(learningRegistry.lessons).toHaveLength(112);
  expect(beginnerByContentId.size).toBe(26);
  expect(new Set(beginnerLessons.map(lesson => lesson.skillId)).size).toBe(26);
  for (const lesson of beginnerLessons) {
    const registered = learningRegistry.lessons.find(entry => entry.id === lesson.registryLessonId)!;
    expect(registered.availability).toBe("published");
    expect(registered.teaches).toEqual([lesson.skillId]);
    expect(registered.prerequisites).toEqual(lesson.prerequisites.map(id => beginnerByContentId.get(id)!.skillId));
    expect(registered.stages.map(stage => stage.id)).toEqual(stageIds);
    expect(lesson.stages.map(stage => stage.id)).toEqual(stageIds);
    for (const locale of ["pl", "en"] as const) {
      expect(lesson.objective[locale].trim()).not.toBe("");
      for (const stage of lesson.stages) {
        const questions = "questions" in stage ? stage.questions : "question" in stage ? [stage.question] : [];
        for (const question of questions) {
          expect(question.assessment).toBe("paper-review");
          for (const copy of [question.prompt, question.answer, question.solution, ...question.hints ?? []]) {
            expect(copy[locale].trim()).not.toBe("");
          }
        }
      }
    }
  }
  expect(learningRegistry.lessons.map(lesson => lesson.id)).toEqual(expect.arrayContaining([
    "mathematics.first-numbers", "mathematics.first-fractions", "mathematics.first-sequence-limit",
  ]));
});

const finite = (value: string): AnswerInput => ({ kind: "limit", classification: "finite", value });
const choice = (value: string): AnswerInput => ({ kind: "choice", value });
const oracle = {
  "mathematics.beginner-signed": String(-3 * 2),
  "mathematics.beginner-order": String(2 + 3 * 2),
  "mathematics.beginner-fraction-operations": "3/6", // 1/3 + 1/6
  "mathematics.beginner-symbols": String(3 ** 2 + 3 * 3),
  "mathematics.beginner-brackets": String(2 * 3 + 2 * 2),
  "mathematics.beginner-like-terms": String((2 + 3) * 3),
  "mathematics.beginner-equations": String((7 - 3) / 2),
  "mathematics.beginner-functions": String(-8 + 1),
  "mathematics.beginner-sequence-properties": choice("decreasing-bounded"), // -11 < a_n <= -11 + 1/3
  "mathematics.first-sequence-limit": finite("10/6"), // leading coefficients 5 and 3
  "mathematics.beginner-polynomial-limits": finite("0"), // degree 1 divided by degree 2
  "mathematics.beginner-radical-ratio": finite("5/2"), // (4+1)/2 after division by n
  "mathematics.beginner-conjugate": finite("-8/2"), // (-8n+68)/(sqrt(n²−8n+68)+n) -> -4
  "mathematics.beginner-geometric-exponential": finite("0"), // magnitudes bounded by 7/2^n
  "mathematics.beginner-logarithms": "-7", // logarithm base 2 of 2⁻⁷
  "mathematics.beginner-euler": choice("exp:-8/1"), // n*(-8/n)=-8, base positive for n>8
} satisfies Partial<Record<LessonId, AnswerInput>>;

test("every registered worksheet drill resolves a reviewed existing task and exact answer in both languages", () => {
  expect(Object.keys(lessonPractice)).toEqual(Object.keys(oracle));
  for (const [lessonId, answer] of Object.entries(oracle)) {
    const binding = lessonPractice[lessonId as LessonId]!;
    expect(isPracticeAvailable(binding)).toBe(true);
    const original = lessonTask(binding)!;
    expect(original.id).toBe(binding.taskId);
    for (const locale of ["pl", "en"] as const) {
      const localized = localizeTask(original, locale);
      expect(localized.id).toBe(original.id);
      expect(localized.contentKey).toBe(original.contentKey);
      expect(assessAnswer(getAnswerSpec(localized), answer), `${lessonId}/${locale}`).toEqual({ kind: "correct" });
    }
  }
});
