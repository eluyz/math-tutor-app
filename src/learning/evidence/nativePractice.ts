import type { GeneratedTask } from "../../generators";
import { evidenceKey, type Command, type Outcome } from "./model";
import { eligibleReviewTask, reviewSkill } from "./reviewPolicy";
import { commitEvidence, quarantineExposure } from "./storage";

export type NativeReservation = { kind: "ready" | "offline" | "blocked" } & {
  answer?: (outcome: Outcome) => void;
  help?: () => void;
};

export function prepareNativePractice(task: GeneratedTask, onSaveFailure: () => void) {
  let protectedInMemory = false;
  if (!eligibleReviewTask(task)) {
    // Unassessed practice can render immediately once the local safety marker is written.
    try { quarantineExposure([evidenceKey(task.contentKey)]); protectedInMemory = true; }
    catch { /* Wait for the durable reservation when the marker is unavailable. */ }
  }
  const pending = reserveNativeTasks("practice", [task], onSaveFailure).then(result =>
    protectedInMemory && result.kind === "blocked" ? { kind: "offline" } as const : result);
  return { protectedInMemory, pending };
}

export async function reserveNativeTasks(source: "practice" | "exam", tasks: readonly GeneratedTask[], onSaveFailure: () => void = () => {}): Promise<NativeReservation> {
  const keys = tasks.map(task => evidenceKey(task.contentKey));
  const task = tasks[0];
  try {
    const id = crypto.randomUUID();
    if (source !== "practice" || !eligibleReviewTask(task)) {
      await commitEvidence(id, { kind: "exposed", source, keys });
      return { kind: "ready" };
    }
    const saved = await commitEvidence(id, {
      kind: "start", attemptId: id, skillId: reviewSkill, context: "practice-assessment", choices: [{ taskId: task.id, key: keys[0] }],
    });
    if (!saved.attempt?.fresh) return { kind: "ready" };
    let tail: Promise<unknown> = Promise.resolve();
    const send = (command: Command) => {
      const eventId = crypto.randomUUID();
      const at = Date.now();
      tail = tail.then(() => commitEvidence(eventId, command, at, saved.state.epoch));
      void tail.catch(onSaveFailure);
    };
    const help = () => send({ kind: "help", attemptId: id });
    return { kind: "ready", help, answer: outcome => send({ kind: "answer", attemptId: id, outcome, method: "unassessed" }) };
  } catch {
    try { quarantineExposure(keys); return { kind: "offline" }; }
    catch { return { kind: "blocked" }; }
  }
}
