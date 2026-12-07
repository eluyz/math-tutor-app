import { assessAnswer, formatRational } from "../../../src/answers";
import { getAnswerSpec } from "../../../src/exercises";
import { evidenceKey } from "../../../src/learning/evidence/model";
import { reviewLesson, reviewSkill, reviewVariants } from "../../../src/learning/evidence/reviewPolicy";
import { commitEvidence, readEvidence } from "../../../src/learning/evidence/storage";

const button = document.querySelector<HTMLButtonElement>("#seed")!;
const status = document.querySelector("#status")!;
const isolated = import.meta.env.DEV && isSecureContext && Boolean(location.port) && localStorage.length === 0;
button.disabled = !isolated;
status.textContent = isolated ? "Ready to create test records." : "Open this page first on a fresh, secure private preview origin.";

button.addEventListener("click", async () => {
  button.disabled = true;
  try {
    const snapshot = await readEvidence();
    if (snapshot.seq || snapshot.lastAt || localStorage.length) throw new Error("This origin already contains activity.");
    // Sample dates create an overdue first review without changing the device clock.
    const at = Date.now() - 3 * 24 * 60 * 60 * 1000;
    const tasks = reviewVariants().slice(0, 3);
    if (tasks.length !== 3 || new Set(tasks.map(task => task.contentKey)).size !== 3) throw new Error("The pilot requires three distinct sample variants.");
    await commitEvidence(crypto.randomUUID(), { kind: "viewed", lessonId: reviewLesson, stageId: "independent" }, at, snapshot.epoch);
    for (const [index, task] of tasks.slice(0, 2).entries()) {
      const attemptId = crypto.randomUUID();
      const spec = getAnswerSpec(task);
      if (spec.kind !== "limit" || spec.value.kind !== "finite" || assessAnswer(spec, {
        kind: "limit", classification: "finite", value: formatRational(spec.value.value),
      }).kind !== "correct") throw new Error("The native answer contract has changed.");
      await commitEvidence(attemptId, {
        kind: "start", attemptId, context: index ? "guided" : "independent", skillId: reviewSkill,
        choices: [{ taskId: task.id, key: evidenceKey(task.contentKey) }],
      }, at, snapshot.epoch);
      await commitEvidence(crypto.randomUUID(), { kind: "answer", attemptId, outcome: "correct", method: "unassessed" }, at, snapshot.epoch);
    }
    status.textContent = "Test records created. Review and Progress are ready.";
  } catch (error) {
    status.textContent = `Sample activity unavailable. ${error instanceof Error ? error.message : "Use a fresh preview origin."}`;
  }
});
