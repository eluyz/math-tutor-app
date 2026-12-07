import { courseCatalogue as course, practiceFor } from "./content/courseCatalogue";
import { lessonPractice, type MathPractice } from "./lessonPractice";
import { competencyIndex } from "../competencyIndex";
import { legacyDifficulties, type Difficulty } from "../difficulty";
import type { CategoryId } from "../exercises";
import { allTemplates } from "../generators";
import { statisticsPracticeCopy } from "../locales/statistics";
import { uiCopy } from "../locales/ui";
import type { Locale } from "../locales/types";
import { statisticsCurriculum, type StatisticsTopic } from "../statistics/curriculum";
import { subjectStatus } from "../subjectRoadmap";
import {
  stageIds, type LabPresetId, type LessonDefinition, type LocalizedText,
  type PracticeReference, type SkillDefinition, type SkillId,
} from "./contracts";

const courseByContent = new Map(course.map(lesson => [lesson.id, lesson]));

export const mathematicsPractice = allTemplates.map(family => ({
  subject: "mathematics" as const,
  familyId: family.id,
  category: family.category,
  difficulties: family.supportedDifficulties,
}));

const statisticsDifficulties: readonly Difficulty[] = legacyDifficulties;

export const statisticsTopics = statisticsCurriculum.flatMap(track =>
  track.topics.map(topic => ({
    topicId: topic.id,
    trackId: track.id,
    title: {
      pl: statisticsPracticeCopy.pl.topicLabels[topic.id],
      en: statisticsPracticeCopy.en.topicLabels[topic.id],
    },
    practice: "lesson" in topic
      ? { subject: "statistics" as const, lessonId: topic.lesson, difficulties: statisticsDifficulties }
      : null,
  })),
);

type MathSkillId = `mathematics.${CategoryId | "number-sense" | "sequence-notation" | "finite-rational-limit"}`;
const mathPrerequisites = {
  order: ["mathematics.number-sense"],
  signed: ["mathematics.number-sense"],
  fractions: ["mathematics.order"],
  algebra: ["mathematics.signed", "mathematics.fractions"],
  equations: ["mathematics.algebra"],
  quadratics: ["mathematics.equations"],
  matrices: ["mathematics.signed", "mathematics.order"],
  determinants: ["mathematics.matrices"],
  systems: ["mathematics.equations"],
  functions: ["mathematics.equations"],
  "sequence-limits": ["mathematics.finite-rational-limit"],
  "function-limits": ["mathematics.functions"],
  derivatives: ["mathematics.function-limits"],
  integrals: ["mathematics.functions"],
} as const satisfies Record<CategoryId, readonly MathSkillId[]>;

function categoryLabel(category: CategoryId, locale: Locale): string {
  const { categories, studyCategories } = uiCopy[locale];
  return [...categories, ...studyCategories].find(item => item.id === category)?.label ?? "";
}

const mathCategorySkills = (Object.keys(mathPrerequisites) as CategoryId[]).map(
  (category): SkillDefinition => ({
    id: `mathematics.${category}`,
    subject: "mathematics",
    title: { pl: categoryLabel(category, "pl"), en: categoryLabel(category, "en") },
    prerequisites: mathPrerequisites[category],
    practice: mathematicsPractice.filter(family => family.category === category)
      .map(({ subject, familyId }) => ({ subject, familyId })),
  }),
);

function prerequisitesFor(lesson: typeof course[number]): SkillId[] {
  return lesson.prerequisites.map(id => {
    const prerequisite = courseByContent.get(id);
    if (!prerequisite) throw new Error(`Unknown prerequisite: ${id}`);
    return prerequisite.skillId;
  });
}

function scoredPractice(lesson: typeof course[number]): readonly MathPractice[] {
  if (lesson.practiceScope === "related-only") return [];
  if (lesson.catalogBacked) return practiceFor(lesson.familyRefs);
  const original = lessonPractice[lesson.registryLessonId];
  return lesson.practice ?? (original ? [original] : []);
}
const courseSkills = course.map((lesson): SkillDefinition => ({
  id: lesson.skillId,
  subject: lesson.subject,
  title: lesson.title,
  prerequisites: prerequisitesFor(lesson),
  practice: scoredPractice(lesson),
}));

const statisticsPrerequisites: Partial<Record<StatisticsTopic, readonly SkillId[]>> = {
  "data-tables": ["mathematics.fractions"],
  mean: ["mathematics.fractions"],
  median: ["mathematics.number-sense"],
  mode: ["statistics.data-tables"],
  dispersion: ["statistics.mean", "mathematics.signed"],
  interpretation: ["statistics.mean", "statistics.median", "statistics.dispersion"],
};

const statisticsSkills = statisticsTopics.flatMap(({ topicId, title, practice }): SkillDefinition[] =>
  practice ? [{
    id: `statistics.${topicId}`,
    subject: "statistics",
    title,
    prerequisites: statisticsPrerequisites[topicId] ?? [],
    practice: [{ subject: practice.subject, lessonId: practice.lessonId }],
  }] : [],
);

const sequenceStageTitles = {
  foundations: { pl: "Podstawy", en: "Foundations" },
  intuition: { pl: "Intuicja", en: "Intuition" },
  example: { pl: "Przykład", en: "Example" },
  guided: { pl: "Z prowadzeniem", en: "Guided practice" },
  independent: { pl: "Samodzielnie", en: "Independent practice" },
  retention: { pl: "Utrwalenie", en: "Retention" },
} satisfies Record<(typeof stageIds)[number], LocalizedText>;

const extraLabs: Readonly<Record<string, LabPresetId>> = {
  "mathematics.matrix-path-determinant-two": "determinant-orientation",
  "mathematics.integration-system-classification": "line-intersections",
  "mathematics.beginner-functions": "graph-domain-range",
  "mathematics.integration-function-domain": "graph-domain-range",
  "mathematics.integration-limit-continuity": "one-sided-hole",
  "mathematics.integration-multivar-extrema": "bowl-saddle-slices",
};

export const learningRegistry = {
  subjects: subjectStatus,
  skills: [...courseSkills, ...mathCategorySkills, ...statisticsSkills] as readonly SkillDefinition[],
  lessons: course.map((lesson): LessonDefinition => ({
    id: lesson.registryLessonId,
    subject: lesson.subject,
    title: lesson.title,
    availability: "published",
    teaches: [lesson.skillId],
    prerequisites: prerequisitesFor(lesson),
    stages: stageIds.map(id => ({
      id,
      title: sequenceStageTitles[id],
      ...(id === "intuition" && ["mathematics.beginner-limit-meaning", "mathematics.first-sequence-limit"].includes(lesson.registryLessonId)
        && { labPresetId: "sequence-approach" }),
      ...(id === "intuition" && (lesson.labPresetId || extraLabs[lesson.id]) && { labPresetId: lesson.labPresetId ?? extraLabs[lesson.id] }),
      ...(id === "independent" && { practice: scoredPractice(lesson)[0] }),
    })),
  })),
  competencies: competencyIndex,
  mathematicsPractice,
  statisticsTopics,
} as const;

export type LearningRegistry = typeof learningRegistry;

export function isPracticeAvailable(reference: PracticeReference): boolean {
  const { difficulty } = reference;
  return reference.subject === "mathematics"
    ? mathematicsPractice.some(family => family.familyId === reference.familyId && family.difficulties.includes(difficulty))
    : statisticsTopics.some(({ practice }) => practice?.lessonId === reference.lessonId && practice.difficulties.includes(difficulty));
}
