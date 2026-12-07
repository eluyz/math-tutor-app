import { describe, expect, it } from "vitest";
import path from "./matrices-path.json";
import beginner from "./beginner-path.json";
import { allTemplates, taskPool } from "../../generators";
import { competencyIndex } from "../../competencyIndex";
import { getAnswerSpec } from "../../exercises";
import { assessAnswer, emptyAnswer, formatRational, type AnswerInput, type AnswerSpec } from "../../answers";
import { localizeTask } from "../../locales/catalog";
import { solutionFor } from "../../solutions/model";
import { isPracticeAvailable, learningRegistry } from "../registry";
import { stageIds } from "../contracts";
import { difficulties, type Difficulty } from "../../difficulty";

const allRefs = path.lessons.flatMap(lesson => lesson.practice);
const distinct = [...new Map(allRefs.map(ref => [
  [ref.category, ref.familyId, ref.difficulty].join("/"), ref,
])).values()];
function correctInput(spec: AnswerSpec): AnswerInput {
  switch (spec.kind) {
    case "scalar": return formatRational(spec.value);
    case "matrix": return { kind: "matrix", values: spec.values.map(row => row.map(formatRational)) };
    case "list": return { kind: "list", values: spec.values.map(formatRational) };
    case "choice": return { kind: "choice", value: spec.value };
    case "multi-choice": return { kind: "multi-choice", values: Object.fromEntries(spec.fields.map(field => [field.id, field.value])) };
    default: throw Error("Unexpected matrix path answer type: " + spec.kind);
  }
}

describe("MT-V2-EDU-02 reference-only curriculum", () => {
  it("preserves V2 stages, content IDs and backward-only prerequisites across both paths", () => {
    const seen = new Set(beginner.lessons.map(lesson => lesson.id));
    const proposed = new Set<string>();
    const existingSkills = new Set<string>(learningRegistry.skills.map(skill => skill.id));
    const existingLessons = new Set<string>(learningRegistry.lessons.map(lesson => lesson.id));
    expect(path.schemaVersion).toBe(beginner.schemaVersion);
    expect(path.contentMode).toBe("reuse-first");
    expect(path.status).toBe("authored-not-published");
    for (const lesson of path.lessons) {
      expect(proposed.has(lesson.id)).toBe(false);
      expect(existingSkills.has(lesson.skillId)).toBe(true);
      expect(existingLessons.has(lesson.registryLessonId)).toBe(true);
      expect(learningRegistry.lessons.find(item => item.id === lesson.registryLessonId)?.availability).toBe("published");
      expect(lesson.prerequisites.every(id => seen.has(id))).toBe(true);
      expect(lesson.stages.map(stage => stage.id)).toEqual(stageIds);
      expect(lesson.mastery.evidenceStatus).toBe("proposal-paper-review-only");
      expect(lesson.stages.every(stage => stage.reference.source === "lesson.practice")).toBe(true);
      expect(lesson.stages.some(stage => "question" in stage || "questions" in stage || "steps" in stage)).toBe(false);
      if (lesson.coverage.decision === "NEW") {
        expect(lesson.coverage.assessment).toBe("partial");
        expect(lesson.coverage.practiceScope).toBe("related-only");
      }
      proposed.add(lesson.id); seen.add(lesson.id);
    }
  });

  it("references every indexed M01–M14 family without changing its category", () => {
    const indexed = Object.entries(competencyIndex).filter(([id]) => /^M\d{2}$/.test(id));
    expect(indexed).toHaveLength(14);
    const familyIds = new Set(allRefs.map(ref => ref.familyId));
    for (const [id, competency] of indexed) {
      expect(path.lessons.some(lesson => lesson.coverage.competencies.includes(id)), id).toBe(true);
      const scoped = new Set(path.lessons.filter(lesson => lesson.coverage.competencies.includes(id)).flatMap(lesson => lesson.practice.map(ref => ref.familyId)));
      for (const familyId of competency.familyIds) {
        expect(familyIds.has(familyId), id + "/" + familyId).toBe(true);
        expect(scoped.has(familyId), id + " scoped/" + familyId).toBe(true);
      }
    }
    for (const ref of distinct) {
      const family = allTemplates.find(template => template.id === ref.familyId);
      expect(family, ref.familyId).toBeDefined();
      expect(family?.category).toBe(ref.category);
      const difficulty = ref.difficulty as Difficulty;
      expect(difficulties.includes(difficulty)).toBe(true);
      expect(family?.supportedDifficulties.includes(difficulty)).toBe(true);
      expect(isPracticeAvailable({ subject: "mathematics", familyId: ref.familyId, difficulty })).toBe(true);
    }
  });

  it("resolves real variants and their existing PL/EN questions, hints, worked steps and exact answers", () => {
    for (const ref of distinct) {
      const family = allTemplates.find(template => template.id === ref.familyId)!;
      const level = ref.difficulty as Difficulty;
      const variants = taskPool(family.category, level).filter(task => task.templateId === ref.familyId);
      expect(variants.length, ref.familyId + "/" + level).toBeGreaterThan(0);
      // One representative per unique family/level; production regression covers the full catalog.
      const task = variants[0];
      for (const locale of ["pl", "en"] as const) {
        const presented = localizeTask(task, locale);
        expect(presented).toMatchObject({ id: task.id, templateId: task.templateId, contentKey: task.contentKey, difficulty: level });
        for (const value of [presented.question, presented.hint, presented.nextHint]) expect(value.trim()).not.toBe("");
        const solution = solutionFor(presented);
        expect(solution.length).toBeGreaterThan(1);
        for (const step of solution) {
          expect(step.action.trim()).not.toBe("");
          expect(step.reason.trim()).not.toBe("");
        }
        const spec = getAnswerSpec(presented);
        const final = solution[solution.length - 1];
        expect(final.kind).toBe("answer");
        if (final.kind === "answer") expect(final.answer).toEqual(spec);
        expect(assessAnswer(spec, correctInput(spec)).kind).toBe("correct");
        expect(assessAnswer(spec, emptyAnswer(spec)).kind).not.toBe("correct");
      }
    }
  }, 60_000);
});
