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
  stageIds, type LessonDefinition, type LocalizedText,
  type PracticeReference, type SkillDefinition, type SkillId,
} from "./contracts";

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

const introductorySkills = [
  {
    id: "mathematics.number-sense",
    subject: "mathematics",
    title: { pl: "Liczenie i porównywanie liczb", en: "Counting and comparing numbers" },
    prerequisites: [],
    practice: [],
  },
  {
    id: "mathematics.sequence-notation",
    subject: "mathematics",
    title: { pl: "Numer i wartość wyrazu ciągu", en: "Term index and value" },
    prerequisites: ["mathematics.number-sense", "mathematics.fractions"],
    practice: [],
  },
  {
    id: "mathematics.finite-rational-limit",
    subject: "mathematics",
    title: { pl: "Skończona granica ilorazu liniowego", en: "Finite limit of a linear ratio" },
    prerequisites: ["mathematics.sequence-notation", "mathematics.algebra"],
    practice: [{ subject: "mathematics", familyId: "sequence-rational", difficulty: "easy" }],
  },
] as const satisfies readonly SkillDefinition[];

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

export const learningRegistry = {
  subjects: subjectStatus,
  skills: [...introductorySkills, ...mathCategorySkills, ...statisticsSkills] as readonly SkillDefinition[],
  lessons: [
    {
      id: "mathematics.first-numbers",
      subject: "mathematics",
      title: { pl: "Pierwsze liczby", en: "First numbers" },
      availability: "planned",
      teaches: ["mathematics.number-sense"],
      prerequisites: [],
      stages: [],
    },
    {
      id: "mathematics.first-fractions",
      subject: "mathematics",
      title: { pl: "Pierwsze ułamki", en: "First fractions" },
      availability: "planned",
      teaches: ["mathematics.fractions"],
      prerequisites: mathPrerequisites.fractions,
      stages: [],
    },
    {
      id: "mathematics.first-sequence-limit",
      subject: "mathematics",
      title: { pl: "Granice ciągów", en: "Sequence limits" },
      availability: "prototype",
      teaches: ["mathematics.sequence-notation", "mathematics.finite-rational-limit"],
      prerequisites: ["mathematics.fractions", "mathematics.algebra"],
      stages: stageIds.map(id => ({
        id,
        title: sequenceStageTitles[id],
        ...(id === "intuition" && { labPresetId: "sequence-approach" }),
        ...(id === "independent" && {
          practice: { subject: "mathematics", familyId: "sequence-rational", difficulty: "easy" },
        }),
      })),
    },
  ] as readonly LessonDefinition[],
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
