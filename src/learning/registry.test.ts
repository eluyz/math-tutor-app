import { describe, expect, it } from "vitest";
import { difficulties, type Difficulty } from "../difficulty";
import { taskPool } from "../generators";
import { localizeTask } from "../locales/catalog";
import { createFrequencyPracticeTask } from "../statistics/frequencyPractice";
import { createInterpretationPracticeTask } from "../statistics/interpretationPractice";
import { createModePracticeTask } from "../statistics/modePractice";
import { createStatisticsPracticeTask } from "../statistics/practiceModel";
import type { StatisticsLesson } from "../statistics/curriculum";
import type { LessonDefinition } from "./contracts";
import { isPracticeAvailable, learningRegistry, type LearningRegistry } from "./registry";
import { validateRegistry } from "./validateRegistry";

const registry = learningRegistry;
const [root, next] = registry.skills;
const pilot = registry.lessons.find(lesson => lesson.id === "mathematics.first-sequence-limit")!;

describe("learning registry validation", () => {
  it("accepts the authored registry", () => expect(validateRegistry(registry)).toEqual([]));

  it("rejects duplicate skills, lessons and stages", () => {
    const issues = validateRegistry({
      ...registry,
      skills: [...registry.skills, root],
      lessons: [pilot, { ...pilot, stages: [...pilot.stages, pilot.stages[0]] }],
    });
    expect(issues.filter(issue => issue.code === "duplicate").map(issue => issue.path)).toEqual([
      `skills/${root.id}`, `lessons/${pilot.id}`, `${pilot.id}/stages/foundations`,
    ]);
  });

  it("rejects unresolved skills, competencies, family, statistics and lab references", () => {
    const invalidLesson: LessonDefinition = {
      ...pilot,
      teaches: ["mathematics.absent"],
      stages: [{
        ...pilot.stages[0],
        labPresetId: "absent" as never,
        practice: { subject: "mathematics", familyId: "absent", difficulty: "easy" },
      }],
    };
    const issues = validateRegistry({
      ...registry,
      competencies: { ...registry.competencies, C01: { coverage: "partial", familyIds: ["absent"] } },
      skills: [...registry.skills, {
        id: "statistics.invalid",
        subject: "statistics",
        title: root.title,
        prerequisites: ["statistics.absent"],
        practice: [{ subject: "statistics", lessonId: "charts" as StatisticsLesson }],
      }],
      lessons: [invalidLesson],
    });
    expect(issues.filter(issue => issue.code === "missing-reference").map(issue => issue.path)).toEqual(
      expect.arrayContaining([
        "C01/absent", "statistics.invalid/prerequisites/statistics.absent", "statistics.invalid/practice",
        `${pilot.id}/teaches/mathematics.absent`, `${pilot.id}/foundations`,
      ]),
    );
  });

  it("rejects an indirect cycle in prerequisites", () => {
    const updated: LearningRegistry = {
      ...registry,
      skills: [{ ...root, prerequisites: [next.id] }, { ...next, prerequisites: [root.id] }, ...registry.skills.slice(2)],
    };
    expect(validateRegistry(updated)).toContainEqual({ code: "cycle", path: root.id });
  });

  it("detects blank or missing translations at skill, lesson and stage level", () => {
    const issues = validateRegistry({
      ...registry,
      skills: [{ ...root, title: { pl: " ", en: "Numbers" } }, ...registry.skills.slice(1)],
      lessons: [{ ...pilot, title: { ...pilot.title, en: "" }, stages: [
        { ...pilot.stages[0], title: { pl: "Podstawy" } as LessonDefinition["title"] },
      ] }],
    });
    expect(issues.filter(issue => issue.code === "translation")).toEqual([
      { code: "translation", path: `${root.id}/pl` },
      { code: "translation", path: `${pilot.id}/en` },
      { code: "translation", path: `${pilot.id}/foundations/en` },
    ]);
  });

  it("rejects unsupported levels and available lessons with incomplete stages", () => {
    const issues = validateRegistry({
      ...registry,
      skills: registry.skills.map(skill => skill.id === "statistics.mean"
        ? { ...skill, practice: [{ subject: "statistics", lessonId: "mean", difficulty: "expert" }] }
        : skill),
      lessons: [{ ...pilot, stages: [pilot.stages[0]] }],
    });
    expect(issues).toContainEqual({ code: "difficulty", path: "statistics.mean/practice" });
    expect(issues).toContainEqual({ code: "availability", path: pilot.id });
  });
});

describe("existing practice inventory", () => {
  it("matches the real math pools in both directions and keeps task identity across locales", () => {
    const categories = new Set(registry.mathematicsPractice.map(family => family.category));
    const mapped = new Set(registry.skills.flatMap(skill => skill.practice.flatMap(target =>
      target.subject === "mathematics" ? [target.familyId] : [],
    )));
    expect(mapped).toEqual(new Set(registry.mathematicsPractice.map(family => family.familyId)));
    for (const category of categories) {
      for (const difficulty of difficulties) {
        const sampleByFamily = new Map(taskPool(category, difficulty).map(task => [task.templateId, task]));
        const expected = registry.mathematicsPractice
          .filter(family => family.category === category && family.difficulties.includes(difficulty))
          .map(family => family.familyId).sort();
        expect([...sampleByFamily.keys()].sort(), `${category}/${difficulty}`).toEqual(expected);
        for (const task of sampleByFamily.values()) {
          for (const locale of ["pl", "en"] as const) {
            expect(localizeTask(task, locale)).toMatchObject({
              id: task.id, templateId: task.templateId, contentKey: task.contentKey, difficulty,
            });
          }
        }
      }
    }
  });

  it("matches every published statistics exercise with the existing engine at every supported level", () => {
    const byLesson = {
      "frequency-tables": createFrequencyPracticeTask,
      mean: (level, seed) => createStatisticsPracticeTask("mean", level, seed),
      median: (level, seed) => createStatisticsPracticeTask("median", level, seed),
      mode: createModePracticeTask,
      variance: (level, seed) => createStatisticsPracticeTask("variance", level, seed),
      interpretation: createInterpretationPracticeTask,
    } satisfies Record<StatisticsLesson, (level: Difficulty, seed: number) => { lesson: StatisticsLesson }>;
    const playable = registry.statisticsTopics.flatMap(topic => topic.practice ? [topic.practice] : []);
    expect(playable.map(item => item.lessonId).sort()).toEqual(Object.keys(byLesson).sort());
    for (const { subject, lessonId, difficulties: levels } of playable) {
      for (const difficulty of difficulties) {
        const available = isPracticeAvailable({ subject, lessonId, difficulty });
        expect(available).toBe(levels.includes(difficulty));
        const build = () => byLesson[lessonId](difficulty, 42);
        if (available) {
          expect(build()).toMatchObject({ lesson: lessonId, difficulty });
          expect(build()).toEqual(build());
        } else expect(build).toThrow(RangeError);
      }
    }
  });

  it("keeps unavailable topics and subject roadmaps separate from lessons and mastery", () => {
    expect(registry.statisticsTopics.filter(topic => topic.practice === null)).toHaveLength(10);
    expect(registry.subjects.econometrics).toBe("planned");
    expect(registry.subjects["financial-mathematics"]).toBe("planned");
    expect(registry.lessons.filter(lesson => lesson.availability === "published")).toHaveLength(112);
    expect(pilot.availability).toBe("published");
    expect(pilot).not.toHaveProperty("mastery");
    expect(isPracticeAvailable({ subject: "mathematics", familyId: "absent", difficulty: "easy" })).toBe(false);
  });
});
