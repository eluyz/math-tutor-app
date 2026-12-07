import { readFileSync, writeFileSync } from "node:fs";

const dir = new URL("../../../src/learning/content/", import.meta.url);
const result = ["beginner-path.json", "matrices-path.json"].flatMap(file => {
  const { lessons } = JSON.parse(readFileSync(new URL(file, dir), "utf8"));
  return lessons.map(({ id, registryLessonId, skillId, subject, title, prerequisites, coverage, practice }) =>
    ({ id, registryLessonId, skillId, subject, title, prerequisites, practice, practiceScope: coverage?.practiceScope }));
});
const target = new URL("catalogue.json", dir);
const output = JSON.stringify(result, null, 2) + "\n";
if (process.argv.includes("--check")) {
  if (readFileSync(target, "utf8") !== output) throw new Error("Course catalogue is out of date");
} else {
  writeFileSync(target, output);
}
