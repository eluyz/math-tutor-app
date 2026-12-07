import { readFileSync, writeFileSync } from "node:fs";

const dir = new URL("../../../src/learning/content/", import.meta.url);
const authored = ["beginner-path.json", "matrices-path.json"].flatMap(file => {
  const { lessons } = JSON.parse(readFileSync(new URL(file, dir), "utf8"));
  return lessons.map(({ id, registryLessonId, skillId, subject, title, prerequisites, coverage, practice }) =>
    ({ id, registryLessonId, skillId, subject, title, prerequisites, practice, practiceScope: coverage?.practiceScope }));
});
const manifest = JSON.parse(readFileSync(new URL("existing-content-integration.json", dir), "utf8"));
const source = new Map(authored.map(lesson => [lesson.id, lesson]));
const owners = new Map(manifest.sharedFamilies.map(row => [row.familyId, row.primaryRouteId]));
const result = manifest.routes.map(route => {
  const prior = source.get(route.id);
  if (!prior && route.kind !== "planned-lesson-route") throw new Error(`Missing course source ${route.id}`);
  const lesson = prior ?? {
    id: route.id, registryLessonId: route.id, skillId: route.id, subject: "mathematics",
    title: route.title, prerequisites: route.requires, practiceScope: route.assessment,
  };
  return {
    ...lesson, catalogBacked: !prior || undefined,
    familyRefs: route.practice,
    primaryFamilies: route.practice.map(ref => ref.familyId).filter(id => !owners.has(id) || owners.get(id) === route.id),
    assessment: route.assessment, boundary: route.boundary, labPresetId: route.labPresetId,
  };
});
const target = new URL("catalogue.json", dir);
const output = JSON.stringify(result, null, 2) + "\n";
if (process.argv.includes("--check")) {
  if (readFileSync(target, "utf8") !== output) throw new Error("Course catalogue is out of date");
} else {
  writeFileSync(target, output);
}
