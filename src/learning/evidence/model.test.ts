import { expect, test } from "vitest";
import { applyEvidence, evidenceKey, initialEvidence, type Command } from "./model";

const skillId = "mathematics.finite-rational-limit";
const choices = [{ taskId: "one", key: evidenceKey("same question") }, { taskId: "two", key: evidenceKey("another question") }];
const start = (attemptId: string): Command => ({ kind: "start", skillId, attemptId, choices, context: "independent" });

test("reservations consume canonical identities and repeated success earns no independent credit", () => {
  const state = initialEvidence("epoch");
  expect(applyEvidence(state, start("tab-a"), 1)?.target).toEqual(choices[0]);
  expect(applyEvidence(state, start("tab-b"), 2)?.target).toEqual(choices[1]);
  expect(applyEvidence(state, start("tab-c"), 3)?.fresh).toBe(false);
  for (const id of ["tab-a", "tab-a", "tab-c"]) {
    applyEvidence(state, { kind: "answer", attemptId: id, outcome: "correct", method: "unassessed" }, 4);
  }
  expect(state.skills[skillId]).toEqual({ independent: 1, supported: 1, assessed: true });
});

test("viewing and paper create no scored evidence, wrong and hints are sticky, syntax errors are neutral", () => {
  const state = initialEvidence("epoch");
  const point = { lessonId: "mathematics.first-sequence-limit", stageId: "independent" } as const;
  applyEvidence(state, { kind: "viewed", ...point }, 0);
  applyEvidence(state, { kind: "paper", ...point }, 0);
  expect(state.skills).toEqual({});
  applyEvidence(state, start("a"), 1);
  applyEvidence(state, start("b"), 1);
  const answer = (attemptId: string, outcome: "correct" | "incorrect" | "invalid") =>
    applyEvidence(state, { kind: "answer", attemptId, outcome, method: "unassessed" }, 2);
  expect(answer("a", "invalid")?.first).toBeNull();
  expect(answer("a", "incorrect")?.first).toBe("incorrect");
  expect(answer("a", "correct")?.credited).toBe("supported");
  applyEvidence(state, { kind: "help", attemptId: "b" }, 2);
  expect(answer("b", "correct")?.credited).toBe("supported");
});
