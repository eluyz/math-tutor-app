import { lessonPractice } from "./lessonPractice";
import { beginnerByContentId, beginnerLessons, type BeginnerLesson } from "./content/beginner";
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

function prerequisitesFor(lesson: BeginnerLesson): SkillId[] {
  return lesson.prerequisites.map(id => {
    const prerequisite = beginnerByContentId.get(id);
    if (!prerequisite) throw new Error(`Unknown prerequisite: ${id}`);
    return prerequisite.skillId;
  });
}

const beginnerSkills = beginnerLessons.map((lesson): SkillDefinition => {
  const practice = lessonPractice[lesson.registryLessonId];
  return {
  id: lesson.skillId,
  subject: lesson.subject,
  title: lesson.title,
  prerequisites: prerequisitesFor(lesson),
    practice: practice ? [practice] : [],
  };
});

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
  skills: [...beginnerSkills, ...mathCategorySkills, ...statisticsSkills] as readonly SkillDefinition[],
  lessons: beginnerLessons.map((lesson): LessonDefinition => ({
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
      ...(id === "independent" && { practice: lessonPractice[lesson.registryLessonId] }),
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
