import data from "./matrices-path.json";
import type { CategoryId } from "../../exercises";
import type { LessonId, LocalizedText, PracticeReference, SkillId, StageId } from "../contracts";

export type MathPractice = Extract<PracticeReference, { subject: "mathematics" }>;
export type ReferencePractice = MathPractice & { category: CategoryId };
export type ReferenceLesson = Readonly<{
  id: LessonId;
  registryLessonId: LessonId;
  skillId: SkillId;
  subject: "mathematics";
  title: LocalizedText;
  objective: LocalizedText;
  prerequisites: readonly LessonId[];
  stages: readonly { id: StageId; explanation?: LocalizedText; prompt?: LocalizedText }[];
  practice: readonly ReferencePractice[];
  coverage: { practiceScope: "direct-candidate" | "supported-subset" | "related-only" };
}>;

// The source contract and all family/level associations run in the content suite.
export const matrixLessons = data.lessons as readonly ReferenceLesson[];
