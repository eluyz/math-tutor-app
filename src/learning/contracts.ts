import type { Difficulty } from "../difficulty";
import type { Locale } from "../locales/types";
import type { StatisticsLesson } from "../statistics/curriculum";
import type { SubjectId } from "../subjectRoadmap";

export type LocalizedText = Readonly<Record<Locale, string>>;
export type SkillId = `${SubjectId}.${string}`;
export type LessonId = `${SubjectId}.${string}`;

export type PracticeTarget =
  | { readonly subject: "mathematics"; readonly familyId: string }
  | { readonly subject: "statistics"; readonly lessonId: StatisticsLesson };

export type PracticeScope = PracticeTarget & { readonly difficulty?: Difficulty };
export type PracticeReference = PracticeTarget & { readonly difficulty: Difficulty };

export type SkillDefinition = Readonly<{
  id: SkillId;
  subject: SubjectId;
  title: LocalizedText;
  prerequisites: readonly SkillId[];
  practice: readonly PracticeScope[];
}>;

export const stageIds = [
  "foundations", "intuition", "example", "guided", "independent", "retention",
] as const;
export type StageId = (typeof stageIds)[number];

export const labPresetIds = ["sequence-approach", "parabola-tangent", "linear-left-sum", "determinant-orientation", "line-intersections", "graph-domain-range", "one-sided-hole", "bowl-saddle-slices", "outlier-and-frequency"] as const;
export type LabPresetId = (typeof labPresetIds)[number];

export type LessonStage = Readonly<{
  id: StageId;
  title: LocalizedText;
  practice?: PracticeReference;
  labPresetId?: LabPresetId;
}>;

export type LessonDefinition = Readonly<{
  id: LessonId;
  subject: SubjectId;
  title: LocalizedText;
  availability: "planned" | "prototype" | "published";
  teaches: readonly SkillId[];
  prerequisites: readonly SkillId[];
  stages: readonly LessonStage[];
}>;

export type ResumePoint = Readonly<{ lessonId: LessonId; stageId: StageId }>;
export type ReviewTarget = Readonly<{ skillId: SkillId; practice: PracticeReference }>;

export type PracticeInstance =
  | (Extract<PracticeReference, { subject: "mathematics" }> & {
      readonly taskId: string;
      readonly contentKey: string;
    })
  | (Extract<PracticeReference, { subject: "statistics" }> & { readonly seed: number });

/** Learner evidence belongs to a later consumer. Registry entries carry no learner state. */
export type LearningEvidence =
  | { readonly kind: "viewed"; readonly location: ResumePoint }
  | {
      readonly kind: "attempt";
      readonly skillId: SkillId;
      readonly instance: PracticeInstance;
      readonly outcome: "correct" | "incorrect" | "invalid";
      readonly firstResponse: boolean;
      readonly assistance: "none" | "hint" | "solution";
      readonly context: "guided" | "independent" | "delayed-transfer";
      readonly method: "unassessed" | "justified" | "needs-work";
    };

export type MasteryStatus = "unknown" | "developing" | "demonstrated";
