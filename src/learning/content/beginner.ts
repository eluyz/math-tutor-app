import data from "./beginner-path.json";
import type { LessonId, LocalizedText, SkillId } from "../contracts";

export type WorkedStep = Readonly<{ calculation: string; reason: LocalizedText }>;
export type PaperQuestion = Readonly<{
  id: string;
  prompt: LocalizedText;
  answer: LocalizedText;
  solution: LocalizedText;
  assessment: "paper-review";
  hints?: readonly LocalizedText[];
}>;
export type AuthoredStage =
  | { id: "foundations"; explanation: LocalizedText; typicalError: { incorrect: string; correction: LocalizedText } }
  | { id: "intuition"; prompt: LocalizedText }
  | { id: "example"; prompt: LocalizedText; steps: readonly WorkedStep[] }
  | { id: "guided" | "retention"; question: PaperQuestion }
  | { id: "independent"; questions: readonly PaperQuestion[]; methodPrompt: LocalizedText };

export type BeginnerLesson = Readonly<{
  id: LessonId;
  registryLessonId: LessonId;
  skillId: SkillId;
  subject: "mathematics";
  title: LocalizedText;
  objective: LocalizedText;
  prerequisites: readonly LessonId[];
  stages: readonly AuthoredStage[];
}>;

// The authored JSON contract is validated by the content and registry suites.
export const beginnerLessons = data.lessons as readonly BeginnerLesson[];
export const beginnerByContentId = new Map(beginnerLessons.map(lesson => [lesson.id, lesson]));
export const beginnerByLessonId = new Map(beginnerLessons.map(lesson => [lesson.registryLessonId, lesson]));
