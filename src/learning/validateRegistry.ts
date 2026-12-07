import { difficulties, type Difficulty } from "../difficulty";
import { subjectOrder, type SubjectId } from "../subjectRoadmap";
import {
  labPresetIds, stageIds, type LocalizedText, type PracticeTarget, type SkillId,
} from "./contracts";
import type { LearningRegistry } from "./registry";

export type RegistryIssue = Readonly<{
  code: "duplicate" | "missing-reference" | "cycle" | "translation" | "difficulty" | "availability" | "identity";
  path: string;
}>;

export function validateRegistry(registry: LearningRegistry): RegistryIssue[] {
  const issues: RegistryIssue[] = [];
  const report = (code: RegistryIssue["code"], path: string) => issues.push({ code, path });
  function checkUnique(ids: readonly string[], path: string) {
    const seen = new Set<string>();
    for (const id of ids) {
      if (seen.has(id)) report("duplicate", `${path}/${id}`);
      seen.add(id);
    }
  }
  function checkTitle(title: LocalizedText, path: string) {
    for (const locale of ["pl", "en"] as const) {
      if (!title?.[locale]?.trim()) report("translation", `${path}/${locale}`);
    }
  }
  function checkLevels(levels: readonly Difficulty[], path: string) {
    checkUnique(levels, path);
    if (!levels.length || levels.some(level => !difficulties.includes(level))) report("difficulty", path);
  }

  const math = new Map(registry.mathematicsPractice.map(family => [family.familyId, family]));
  const statistics = registry.statisticsTopics.flatMap(topic => topic.practice ? [topic.practice] : []);
  const stats = new Map(statistics.map(lesson => [lesson.lessonId, lesson]));
  const skills = new Map(registry.skills.map(skill => [skill.id, skill]));

  checkUnique(registry.skills.map(skill => skill.id), "skills");
  checkUnique(registry.lessons.map(lesson => lesson.id), "lessons");
  checkUnique(registry.mathematicsPractice.map(family => family.familyId), "mathematics");
  checkUnique(registry.statisticsTopics.map(topic => topic.topicId), "statistics/topics");
  checkUnique(statistics.map(lesson => lesson.lessonId), "statistics/practice");

  for (const family of registry.mathematicsPractice) checkLevels(family.difficulties, family.familyId);
  for (const topic of registry.statisticsTopics) {
    checkTitle(topic.title, `statistics/${topic.topicId}`);
    if (topic.practice) checkLevels(topic.practice.difficulties, `statistics/${topic.topicId}`);
  }
  for (const [id, competency] of Object.entries(registry.competencies)) {
    checkUnique(competency.familyIds, id);
    for (const familyId of competency.familyIds) {
      if (!math.has(familyId)) report("missing-reference", `${id}/${familyId}`);
    }
  }

  function checkOwner(id: string, subject: SubjectId, title: LocalizedText) {
    if (!subjectOrder.includes(subject) || !id.startsWith(`${subject}.`) ||
        !/^[a-z-]+\.[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) report("identity", id);
    checkTitle(title, id);
  }
  function checkSkills(ids: readonly SkillId[], path: string) {
    checkUnique(ids, path);
    for (const id of ids) if (!skills.has(id)) report("missing-reference", `${path}/${id}`);
  }
  function checkPractice(
    target: PracticeTarget & { readonly difficulty?: Difficulty }, owner: SubjectId, path: string,
  ) {
    const practice = target.subject === "mathematics" ? math.get(target.familyId) : stats.get(target.lessonId);
    if (!practice || target.subject !== owner) report("missing-reference", path);
    else if (target.difficulty !== undefined && !practice.difficulties.includes(target.difficulty)) {
      report("difficulty", path);
    }
  }

  for (const skill of registry.skills) {
    checkOwner(skill.id, skill.subject, skill.title);
    checkSkills(skill.prerequisites, `${skill.id}/prerequisites`);
    checkUnique(skill.practice.map(target => {
      const id = target.subject === "mathematics" ? target.familyId : target.lessonId;
      return target.difficulty ? `${id}/${target.difficulty}` : id;
    }),
      `${skill.id}/practice`);
    for (const target of skill.practice) checkPractice(target, skill.subject, `${skill.id}/practice`);
  }

  const visiting = new Set<SkillId>();
  const visited = new Set<SkillId>();
  function visit(id: SkillId) {
    if (visiting.has(id)) {
      report("cycle", id);
      return;
    }
    if (visited.has(id)) return;
    visiting.add(id);
    for (const prerequisite of skills.get(id)?.prerequisites ?? []) visit(prerequisite);
    visiting.delete(id);
    visited.add(id);
  }
  for (const id of skills.keys()) visit(id);

  for (const lesson of registry.lessons) {
    checkOwner(lesson.id, lesson.subject, lesson.title);
    checkSkills(lesson.prerequisites, `${lesson.id}/prerequisites`);
    checkSkills(lesson.teaches, `${lesson.id}/teaches`);
    if (!lesson.teaches.length || lesson.teaches.some(id => skills.get(id)?.subject !== lesson.subject)) {
      report("missing-reference", `${lesson.id}/teaches`);
    }
    if (lesson.prerequisites.some(id => lesson.teaches.includes(id))) report("cycle", lesson.id);
    if (lesson.availability !== "planned" &&
        (registry.subjects[lesson.subject] === "planned" ||
          lesson.stages.length !== stageIds.length ||
          lesson.stages.some((stage, index) => stage.id !== stageIds[index]))) {
      report("availability", lesson.id);
    }
    checkUnique(lesson.stages.map(stage => stage.id), `${lesson.id}/stages`);
    for (const stage of lesson.stages) {
      const path = `${lesson.id}/${stage.id}`;
      checkTitle(stage.title, path);
      if (!stageIds.includes(stage.id) || (stage.labPresetId && !labPresetIds.includes(stage.labPresetId))) {
        report("missing-reference", path);
      }
      if (stage.practice) checkPractice(stage.practice, lesson.subject, path);
    }
  }
  return issues;
}
