import data from "./catalogue.json";
import { allTemplates } from "../../generators";
import type { Difficulty } from "../../difficulty";
import type { LessonId, LocalizedText, SkillId, LabPresetId } from "../contracts";
import type { MathPractice } from "../lessonPractice";

type FamilyRef = { familyId: string; levels?: readonly Difficulty[] };
export type CourseRecord = {
  id: LessonId; registryLessonId: LessonId; skillId: SkillId; subject: "mathematics";
  title: LocalizedText; prerequisites: readonly LessonId[];
  practice?: readonly MathPractice[]; practiceScope?: string; catalogBacked?: boolean;
  familyRefs: readonly FamilyRef[]; primaryFamilies: readonly string[];
  assessment: string; boundary?: LocalizedText; labPresetId?: LabPresetId;
};
export const courseCatalogue = data as readonly CourseRecord[];
export const catalogueByLesson = new Map(courseCatalogue.map(entry => [entry.registryLessonId, entry]));
export const primaryRouteByFamily = new Map(courseCatalogue.flatMap(entry =>
  entry.primaryFamilies.map(id => [id, entry.registryLessonId] as const)));

export function practiceFor(refs: readonly FamilyRef[]): MathPractice[] {
  return refs.flatMap(ref => {
    const family = allTemplates.find(item => item.id === ref.familyId);
    if (!family) return [];
    return family.supportedDifficulties.filter(difficulty => !ref.levels || ref.levels.includes(difficulty))
      .map(difficulty => ({ subject: "mathematics", familyId: family.id, difficulty }));
  });
}

export function courseGroup(entry: CourseRecord) {
  if (entry.id.startsWith("mathematics.matrix-path-")) return "matrices-and-determinants";
  if (entry.id.startsWith("mathematics.integration-multivar-")) return "multivariable";
  const family = allTemplates.find(template => template.id === entry.familyRefs[0]?.familyId);
  if (family && (entry.catalogBacked || family.category === "sequence-limits")) return family.category;
  if (/(?:^|-)(?:sequence|ratio|limits?|conjugate|euler|geometric|convergence)(?:-|$)/.test(entry.id)) return "sequence-limits";
  return "foundations";
}
export const courseGroups = new Map<string, CourseRecord[]>();
for (const item of courseCatalogue) {
  const name = courseGroup(item);
  const group = courseGroups.get(name);
  if (group) group.push(item);
  else courseGroups.set(name, [item]);
}
