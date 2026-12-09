import { calendarDate, deviceZone, nextReview } from "./calendar";
import type { Attempt, Command, Snapshot } from "./model";
import { reviewSkill } from "./reviewPolicy";

export function canApplyReview(state: Snapshot, command: Command, at: number) {
  if (command.kind === "viewed" || command.kind === "paper" || command.kind === "exposed") return true;
  const attempt = command.kind === "start" ? command : state.attempts[command.attemptId];
  if (!attempt || attempt.context !== "review") return true;
  if (command.kind === "help" && "credited" in attempt && attempt.credited) return true;
  const cycle = state.cycle;
  const due = cycle && nextReview(cycle);
  return Boolean(cycle && due && attempt.skillId === reviewSkill && due.id === attempt.reviewId &&
    at >= state.lastAt && calendarDate(at, cycle.zone) >= due.eligible &&
    (!("at" in attempt) || calendarDate(attempt.at, cycle.zone) >= due.eligible));
}

export function updateReview(
  state: Snapshot, command: Command, attempt: Attempt | undefined, at: number,
  zone = deviceZone(), previous?: Pick<Attempt, "first" | "credited">,
) {
  if (!attempt || attempt.skillId !== reviewSkill || !attempt.fresh || at < state.lastAt ||
      (attempt.context !== "independent" && attempt.context !== "review")) return;

  if (previous?.credited) return;
  if ((command.kind === "help" && attempt.context === "review") ||
      (command.kind === "answer" && !attempt.help && previous?.first === null &&
        (command.outcome === "incorrect" || (command.outcome === "correct" && command.method === "needs-work")))) {
    delete state.cycle;
    return;
  }
  if (command.kind !== "answer" || command.outcome !== "correct" || attempt.credited !== "independent") return;

  if (attempt.context === "independent" && !state.cycle) {
    state.cycle = { id: attempt.id, zone, anchor: calendarDate(at, zone), next: 0, completed: [] };
    return;
  }
  if (attempt.context !== "review" || command.method !== "justified" || !state.cycle) return;
  const due = nextReview(state.cycle);
  if (!due || due.id !== attempt.reviewId) return;
  state.cycle.completed.push(calendarDate(at, state.cycle.zone));
  state.cycle.next++;
}
