import type { ReviewCycle } from "./calendar";
import type { LessonId, SkillId, StageId } from "../contracts";

export type Outcome = "correct" | "incorrect" | "invalid";
export type Context = "worked" | "guided" | "practice" | "practice-assessment" | "independent" | "review";
export type Method = "unassessed" | "justified" | "needs-work";
export type Target = { taskId: string; key: string };
export type Attempt = {
  id: string;
  skillId: SkillId;
  context: Context;
  target: Target;
  fresh: boolean;
  help: boolean;
  first: Exclude<Outcome, "invalid"> | null;
  credited: "supported" | "independent" | null;
  method: Method;
  at: number;
  reviewId?: string;
};
export type SkillEvidence = { supported: number; independent: number; assessed: boolean };
export type Snapshot = {
  version: 1;
  epoch: string;
  seq: number;
  lastAt: number;
  lastActivity?: number;
  cycle?: ReviewCycle;
  viewed: Record<string, true>;
  seen: Record<string, true>;
  attempts: Record<string, Attempt>;
  skills: Partial<Record<SkillId, SkillEvidence>>;
};

export type Command =
  | { kind: "viewed"; lessonId: LessonId; stageId: StageId }
  | { kind: "paper"; lessonId: LessonId; stageId: StageId }
  | { kind: "exposed"; source: "practice" | "exam"; keys: readonly string[] }
  | { kind: "start"; attemptId: string; skillId: SkillId; context: Context; choices: Target[]; reviewId?: string }
  | { kind: "help"; attemptId: string }
  | { kind: "answer"; attemptId: string; outcome: Outcome; method: Method };

export function initialEvidence(epoch: string): Snapshot {
  return { version: 1, epoch, seq: 0, lastAt: 0, viewed: {}, seen: {}, attempts: {}, skills: {} };
}

export function evidenceKey(contentKey: string) {
  return `mathematics:v1:${contentKey}`;
}

export function applyEvidence(state: Snapshot, command: Command, at: number): Attempt | undefined {
  if (command.kind === "viewed") {
    state.viewed[`${command.lessonId}/${command.stageId}`] = true;
    return;
  }
  if (command.kind === "paper") return;
  if (command.kind === "exposed") {
    for (const key of command.keys) state.seen[key] = true;
    return;
  }
  if (command.kind === "start") {
    if (state.attempts[command.attemptId]) throw new Error("Conflicting attempt");
    const unseen = command.choices.find(target => !Object.hasOwn(state.seen, target.key));
    const target = unseen ?? (command.context === "review" ? undefined : command.choices[0]);
    if (!target) return;
    state.seen[target.key] = true;
    const attempt: Attempt = {
      id: command.attemptId, skillId: command.skillId, context: command.context,
      target, fresh: Boolean(unseen) && at >= state.lastAt, help: false, first: null, credited: null, method: "unassessed", at,
      reviewId: command.reviewId,
    };
    state.attempts[attempt.id] = attempt;
    return attempt;
  }
  const attempt = state.attempts[command.attemptId];
  if (!attempt) throw new Error("Unknown attempt");
  if (command.kind === "help") {
    if (!attempt.credited) attempt.help = true;
    return attempt;
  }
  if (command.outcome === "invalid" || attempt.credited || attempt.context === "worked") return attempt;

  const skill = state.skills[attempt.skillId] ??= { supported: 0, independent: 0, assessed: false };
  skill.assessed = true;
  if (attempt.first === null) {
    attempt.first = command.outcome;
    attempt.method = command.method;
  }
  if (command.outcome === "correct") {
    if (attempt.first === "correct" && !attempt.help && attempt.fresh &&
        (attempt.context === "independent" || attempt.context === "review" || attempt.context === "practice-assessment") && at >= state.lastAt) {
      attempt.credited = "independent";
      skill.independent++;
    } else {
      attempt.credited = "supported";
      skill.supported++;
    }
  }
  return attempt;
}
