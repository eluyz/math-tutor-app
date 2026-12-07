import { useEffect, useRef, useState } from "react";
import type { GeneratedTask } from "../../generators";
import type { SkillId } from "../contracts";
import { evidenceKey, type Attempt, type Context } from "./model";
import { commitEvidence } from "./storage";

export function useEvidenceTask(candidates: readonly GeneratedTask[], skillId: SkillId, context: Context, reviewId?: string, enabled = true) {
  const options = useRef(candidates);
  const scope = useRef({ skillId, context, reviewId });
  const [reservation, setReservation] = useState<{ attempt?: Attempt; epoch?: string; failed?: boolean }>();
  const [id, setId] = useState(() => crypto.randomUUID());
  useEffect(() => {
    let current = true;
    const choices = options.current.map(task => ({ taskId: task.id, key: evidenceKey(task.contentKey) }));
    if (!enabled || reservation || !choices.length) return;
    void commitEvidence(id, { kind: "start", attemptId: id, choices, ...scope.current }).then(
      result => { if (current) setReservation({ attempt: result.attempt, epoch: result.state.epoch }); },
      () => { if (current) setReservation({ failed: true }); },
    );
    return () => { current = false; };
  }, [enabled, id, reservation]);

  const next = () => { setReservation(undefined); setId(crypto.randomUUID()); };
  const task = options.current.find(task => task.id === reservation?.attempt?.target.taskId);
  return { ...reservation, task, next, loading: !reservation && options.current.length > 0 };
}
