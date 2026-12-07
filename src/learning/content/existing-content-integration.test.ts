import { describe, expect, it } from "vitest";
import data from "./existing-content-integration.json";
import beginner from "./beginner-path.json";
import { allTemplates, taskPool } from "../../generators";
import { competencyIndex } from "../../competencyIndex";
import { difficulties, type Difficulty } from "../../difficulty";
import { getAnswerSpec } from "../../exercises";
import { localizeTask } from "../../locales/catalog";
import { solutionFor } from "../../solutions/model";
import { isPracticeAvailable, learningRegistry } from "../registry";
import { course, courseByContent } from "./adapter";
import { catalogueByLesson, practiceFor, primaryRouteByFamily } from "./courseCatalogue";
import { stageIds } from "../contracts";
import { statisticsCurriculum, type StatisticsLesson } from "../../statistics/curriculum";
import { statisticsPracticeCopy } from "../../locales/statistics";
import { createStatisticsPracticeTask } from "../../statistics/practiceModel";
import { createFrequencyPracticeTask } from "../../statistics/frequencyPractice";
import { createModePracticeTask } from "../../statistics/modePractice";
import { createInterpretationPracticeTask } from "../../statistics/interpretationPractice";
import { meanCopy } from "../../statistics/st101Copy";
import { medianCopy } from "../../statistics/st102Copy";
import { varianceCopy } from "../../statistics/st103Copy";
import { interpretationCopy } from "../../statistics/st104Copy";
import { modeCopy } from "../../statistics/st105Copy";
import { frequencyCopy } from "../../statistics/st106Copy";

type Route = {
  id: string;
  artifact?: "beginner" | "matrices";
  registryLessonId?: string;
  skillId?: string;
  requires: string[];
  practice: { familyId: string; levels?: Difficulty[] }[];
};
type StatRoute = {
  id: string;
  topicId: string;
  trackId: string;
  practice: { lessonId: StatisticsLesson; levels: Difficulty[] } | null;
};
const routes = data.routes as unknown as Route[];
const statistics = data.statistics as unknown as StatRoute[];
const refs = routes.flatMap(route => route.practice);
const mapped = new Set(refs.map(ref => ref.familyId));
const actual = new Map(allTemplates.map(template => [template.id, template]));
const existing = new Map(routes.map(route => [route.id, route]));
const sorted = (values: Iterable<string>) => [...values].sort();

describe("MT-V2-EDU-ALL integration manifest (read-only contracts)", () => {
  it("matches the complete real catalog, not only indexed competencies", () => {
    expect(allTemplates.length).toBe(actual.size);
    expect(actual.size).toBe(data.inventory.reportedMathFamilies);
    expect(sorted(actual.keys())).toEqual(sorted(mapped));
    const counts: Record<string, number> = {};
    for (const template of allTemplates) counts[template.category] = (counts[template.category] ?? 0) + 1;
    expect(counts).toEqual(data.inventory.reportedCategoryCounts);
    for (const ref of refs) {
      const family = actual.get(ref.familyId);
      expect(family, ref.familyId).toBeDefined();
      for (const difficulty of ref.levels ?? family!.supportedDifficulties) {
        expect(family!.supportedDifficulties.includes(difficulty), ref.familyId + "/" + difficulty).toBe(true);
        expect(isPracticeAvailable({ subject: "mathematics", familyId: ref.familyId, difficulty })).toBe(true);
      }
    }
  });

  it("covers every competency-family association without promoting syllabus status", () => {
    expect(sorted(data.competencies.map(row => row.id))).toEqual(sorted(Object.keys(competencyIndex)));
    for (const row of data.competencies) {
      const source = competencyIndex[row.id];
      expect(row.indexCoverage).toBe(source.coverage);
      expect(row.practiceDecision).toBe("REUSE");
      expect(row.integrationStatus).toBe("candidate");
      expect(sorted(row.bindings.map(binding => binding.familyId))).toEqual(sorted(source.familyIds));
      for (const binding of row.bindings) {
        expect(binding.routeIds.length).toBeGreaterThan(0);
        for (const id of binding.routeIds) {
          expect(existing.get(id)?.practice.some(p => p.familyId === binding.familyId), row.id + "/" + id).toBe(true);
        }
      }
    }
  });

  it("keeps the existing beginner IDs, V2 stages and registered availability intact", () => {
    expect(data.stageContract.ids).toEqual(stageIds);
    expect(data.status).toBe("integration-plan-not-published");
    const imported = routes.filter(route => route.artifact === "beginner");
    expect(sorted(imported.map(route => route.id))).toEqual(sorted(beginner.lessons.map(lesson => lesson.id)));
    for (const lesson of beginner.lessons) {
      const route = existing.get(lesson.id)!;
      expect(route.registryLessonId).toBe(lesson.registryLessonId);
      expect(route.skillId).toBe(lesson.skillId);
      expect(route.requires).toEqual(lesson.prerequisites);
    }
    const seen = new Set<string>();
    for (const route of routes) {
      expect(seen.has(route.id)).toBe(false);
      for (const dependency of route.requires) expect(seen.has(dependency), route.id + "/" + dependency).toBe(true);
      seen.add(route.id);
      if (!route.artifact) {
        expect(learningRegistry.lessons.some(lesson => lesson.id === route.id && lesson.availability === "published")).toBe(true);
      }
    }
    expect(course).toHaveLength(112);
    expect(learningRegistry.lessons).toHaveLength(112);
    expect(primaryRouteByFamily.size).toBe(266);
    for (const route of routes) {
      const lesson = courseByContent.get(route.id as `mathematics.${string}`)!;
      expect(lesson.stages.map(stage => stage.id)).toEqual(stageIds);
      const entry = catalogueByLesson.get(lesson.registryLessonId)!;
      expect(practiceFor(entry.familyRefs).map(ref => ref.familyId)).toEqual(
        route.practice.flatMap(ref => (ref.levels ?? actual.get(ref.familyId)!.supportedDifficulties).map(() => ref.familyId)));
    }
  });

  it("resolves actual variants and their native bilingual explanations and answer contracts", () => {
    const categories = [...new Set(allTemplates.map(family => family.category))];
    let actualPoolCount = 0;
    const sampled = new Set<string>();
    for (const category of categories) {
      for (const difficulty of difficulties) {
        const pool = taskPool(category, difficulty);
        actualPoolCount += pool.length;
        const expected = allTemplates.filter(family => family.category === category && family.supportedDifficulties.includes(difficulty));
        const firstByFamily = new Map<string, (typeof pool)[number]>();
        for (const task of pool) if (!firstByFamily.has(task.templateId)) firstByFamily.set(task.templateId, task);
        expect(sorted(firstByFamily.keys()), category + "/" + difficulty).toEqual(sorted(expected.map(family => family.id)));
        for (const [familyId, task] of firstByFamily) {

          for (const locale of ["pl", "en"] as const) {
            const presented = localizeTask(task, locale);
            expect(presented).toMatchObject({ id: task.id, templateId: familyId, contentKey: task.contentKey, difficulty });
            for (const value of [presented.question, presented.hint, presented.nextHint]) expect(value.trim()).not.toBe("");
            const solution = solutionFor(presented);
            expect(solution.length).toBeGreaterThan(0);
            const final = solution[solution.length - 1];
            expect(final.kind).toBe("answer");
            if (final.kind === "answer") expect(final.answer).toEqual(getAnswerSpec(presented));
          }
          sampled.add(familyId);
        }
      }
    }
    expect(sorted(sampled)).toEqual(sorted(mapped));
    // The historical README variant total is not an independent mathematical audit.
    // Report the fresh runtime sum for review rather than silently updating the baseline.
    console.info("MT-V2-EDU-ALL runtime taskPool entries:", actualPoolCount, "README baseline:", data.inventory.reportedVariants);
  }, 120_000);

  it("preserves all statistics topic bindings and uses their existing native PL/EN presenters", () => {
    const topics = statisticsCurriculum.flatMap(track => track.topics.map(topic => ({
      topicId: topic.id, trackId: track.id,
      lessonId: "lesson" in topic ? topic.lesson : null,
    })));
    expect(statistics.map(route => ({
      topicId: route.topicId, trackId: route.trackId, lessonId: route.practice?.lessonId ?? null,
    })).sort((a,b) => a.topicId.localeCompare(b.topicId))).toEqual(
      topics.sort((a,b) => a.topicId.localeCompare(b.topicId)));
    for (const route of statistics) {
      for (const locale of ["pl", "en"] as const) {
        const labels = statisticsPracticeCopy[locale].topicLabels as Readonly<Record<string, string>>;
        expect(labels[route.topicId]?.trim(), route.topicId + "/" + locale).toBeTruthy();
      }
      if (!route.practice) continue;
      const lessonId = route.practice.lessonId;
      for (const difficulty of difficulties) {
        const available = route.practice.levels.includes(difficulty);
        expect(isPracticeAvailable({ subject: "statistics", lessonId, difficulty })).toBe(available);
        if (!available) continue;
        for (const locale of ["pl", "en"] as const) {
          const seed = 42;
          const copy = lessonId === "frequency-tables"
            ? frequencyCopy(createFrequencyPracticeTask(difficulty, seed), locale)
            : lessonId === "mode"
            ? modeCopy(createModePracticeTask(difficulty, seed), locale)
            : lessonId === "interpretation"
            ? interpretationCopy(createInterpretationPracticeTask(difficulty, seed).engine, locale)
            : lessonId === "mean"
            ? meanCopy(createStatisticsPracticeTask(lessonId, difficulty, seed).values, locale)
            : lessonId === "median"
            ? medianCopy(createStatisticsPracticeTask(lessonId, difficulty, seed).values, locale)
            : varianceCopy(createStatisticsPracticeTask(lessonId, difficulty, seed).values, locale);
          expect(copy.hints).toHaveLength(2);
          expect(copy.hints.every(hint => hint.trim().length > 0)).toBe(true);
          expect(copy.steps.length).toBeGreaterThan(0);
          expect(copy.conclusion.trim()).not.toBe("");
        }
      }
    }
  });
});
