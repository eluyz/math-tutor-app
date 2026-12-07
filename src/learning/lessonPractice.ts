import { allTemplates, taskPool } from "../generators";
import type { LessonId, PracticeReference } from "./contracts";

export type MathPractice = Extract<PracticeReference, { subject: "mathematics" }>;

type Binding = Extract<PracticeReference, { subject: "mathematics" }> & { taskId: string };

function practice(familyId: string, difficulty: Binding["difficulty"], variant: string | number): Binding {
  return { subject: "mathematics", familyId, difficulty, taskId: `${familyId}:${difficulty}:${variant}` };
}

/** One reviewed task from the existing pool for each partial skill match. */
export const lessonPractice: Readonly<Partial<Record<LessonId, Binding>>> = {
  "mathematics.beginner-signed": practice("signed-product", "easy", '{"a":3,"b":2,"c":1}'),
  "mathematics.beginner-order": practice("order-add-product", "easy", '{"a":2,"b":3,"c":2}'),
  "mathematics.beginner-fraction-operations": practice("fraction-add", "medium", '{"p":1,"q":1,"a":3,"b":6}'),
  "mathematics.beginner-symbols": practice("algebra-substitute", "easy", '{"x":3,"k":3}'),
  "mathematics.beginner-brackets": practice("algebra-distribute", "easy", '{"a":2,"b":2,"x":3}'),
  "mathematics.beginner-like-terms": practice("algebra-like-terms", "easy", '{"a":2,"b":3,"x":3}'),
  "mathematics.beginner-equations": practice("equation-add", "easy", '{"a":2,"b":3,"x":2}'),
  "mathematics.beginner-functions": practice("function-value", "easy", 3),
  "mathematics.beginner-sequence-properties": practice("sequence-monotonic-bounded", "medium", 0),
  "mathematics.first-sequence-limit": practice("sequence-rational", "easy", 16),
  "mathematics.beginner-polynomial-limits": practice("sequence-rational", "medium", 3),
  "mathematics.beginner-radical-ratio": practice("sequence-radical-ratio", "medium", 2),
  "mathematics.beginner-conjugate": practice("sequence-conjugate", "medium", 3),
  "mathematics.beginner-geometric-exponential": practice("sequence-geometric", "easy", 4),
  "mathematics.beginner-logarithms": practice("analysis-power-law", "easy", 4),
  "mathematics.beginner-euler": practice("analysis-euler-sequence", "medium", 3),
};

export function variantsFor(binding: MathPractice) {
  const family = allTemplates.find(template => template.id === binding.familyId);
  if (!family?.supportedDifficulties.includes(binding.difficulty)) return [];
  return taskPool(family.category, binding.difficulty).filter(task => task.templateId === family.id);
}

export function lessonTask(binding: Binding) {
  return variantsFor(binding).find(task => task.id === binding.taskId);
}


/** Rotate reviewed references while keeping the original pilot item as the first choice. */
export function lessonVariants(references: readonly MathPractice[], preferredId?: string) {
  const pools = references.map(variantsFor);
  const length = Math.max(0, ...pools.map(pool => pool.length));
  const result = Array.from({ length }, (_, row) => pools.flatMap(pool => pool[row] ? [pool[row]] : [])).flat();
  const preferred = result.find(task => task.id === preferredId);
  return preferred ? [preferred, ...result.filter(task => task.id !== preferredId)] : result;
}
