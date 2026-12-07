import { expect, test } from "vitest";
import { assessAnswer } from "../../answers";
import { getAnswerSpec } from "../../exercises";
import { isUniversityTask } from "../../university/catalog";
import { addCalendarDays, calendarDate, nextReview } from "./calendar";
import { applyEvidence, initialEvidence, type Command, type Snapshot } from "./model";
import { canApplyReview, updateReview } from "./review";
import { reviewSkill, reviewVariants } from "./reviewPolicy";

const time = (date: string) => Date.parse(date + "T12:00:00Z");
const zone = "Europe/Warsaw";
const start = (id: string, reviewId?: string): Command => ({
  kind: "start", attemptId: id, skillId: reviewSkill, context: reviewId ? "review" : "independent",
  reviewId, choices: [{ taskId: id, key: "key-" + id }],
});
const solve = (id: string, outcome: "correct" | "incorrect" | "invalid" = "correct"): Command =>
  ({ kind: "answer", attemptId: id, outcome, method: "justified" });
function commit(state: Snapshot, cmd: Command, at: number) {
  if (!canApplyReview(state, cmd, at)) return false;
  const previous = "attemptId" in cmd && state.attempts[cmd.attemptId] ? { ...state.attempts[cmd.attemptId] } : undefined;
  const attempt = applyEvidence(state, cmd, at);
  updateReview(state, cmd, attempt, at, zone, previous);
  state.lastAt = Math.max(state.lastAt, at);
  return true;
}

test("civil offsets survive DST, leap day, late catch-up and a changed device zone", () => {
  expect(calendarDate(Date.parse("2026-12-07T23:30:00Z"), zone)).toBe("2026-12-08");
  expect(calendarDate(Date.parse("2026-12-07T23:30:00Z"), "America/New_York")).toBe("2026-12-07");
  expect(calendarDate(Date.parse("2026-12-07T23:30:00Z"), "Asia/Kolkata")).toBe("2026-12-08");
  expect(addCalendarDays("2028-02-28", 1)).toBe("2028-02-29");
  expect(addCalendarDays("2026-12-31", 1)).toBe("2027-01-01");
  expect(addCalendarDays("2027-03-27", 1)).toBe("2027-03-28");
  expect(addCalendarDays("2027-10-30", 1)).toBe("2027-10-31");
  expect(() => addCalendarDays("2027-02-29", 1)).toThrow();
  expect(nextReview({ id: "c", zone, anchor: "2026-12-07", next: 1, completed: ["2026-12-12"] })).toMatchObject({
    nominal: "2026-12-10", eligible: "2026-12-13",
  });
});

test("one current review wins, early attempts and rollback are blocked and late dates do not stack", () => {
  const state = initialEvidence("epoch");
  const anchor = time("2026-12-07");
  commit(state, start("anchor"), anchor);
  commit(state, solve("anchor"), anchor);
  expect(commit(state, start("early", "anchor:1"), anchor)).toBe(false);
  for (const [index, day] of [22, 23, 24, 25].entries()) {
    const current = nextReview(state.cycle!)!;
    expect(current.eligible <= `2026-12-${day}`).toBe(true);
    const at = time(`2026-12-${day}`);
    expect(commit(state, start("winner-" + index, current.id), at)).toBe(true);
    expect(commit(state, start("stale-" + index, current.id), at)).toBe(true);
    expect(commit(state, solve("winner-" + index), at - 1)).toBe(false);
    expect(commit(state, solve("winner-" + index), at)).toBe(true);
    expect(commit(state, solve("stale-" + index), at)).toBe(false);
    if (index < 3) expect(nextReview(state.cycle!)?.eligible).toBe(`2026-12-${day + 1}`);
  }
  expect(state.cycle?.completed).toEqual(["2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25"]);
  expect(nextReview(state.cycle!)).toBeUndefined();
  expect(state.skills[reviewSkill]!.independent).toBe(5);
});

test("invalid responses preserve an offset and wrong, wrong justification or help lapse once", () => {
  const failures: Command[] = [solve("review", "incorrect"),
    { kind: "answer", attemptId: "review", outcome: "correct", method: "needs-work" },
    { kind: "help", attemptId: "review" }];
  for (const failure of failures) {
    const state = initialEvidence("epoch");
    commit(state, start("anchor"), time("2026-12-07"));
    commit(state, solve("anchor"), time("2026-12-07"));
    commit(state, start("review", "anchor:1"), time("2026-12-08"));
    commit(state, solve("review", "invalid"), time("2026-12-08"));
    expect(state.cycle?.next).toBe(0);
    commit(state, failure, time("2026-12-08"));
    expect(state.cycle).toBeUndefined();
    expect(commit(state, solve("review"), time("2026-12-08"))).toBe(false);
  }
});

test("each pilot task independently reduces to the leading coefficient quotient", () => {
  const variants = reviewVariants();
  expect(new Set(variants.map(task => task.contentKey)).size).toBeGreaterThanOrEqual(10);
  for (const task of variants) {
    if (!isUniversityTask(task) || task.university.kind !== "sequence-rational" || task.university.expression.kind !== "ratio") {
      throw new Error("Unreviewed task in review pool");
    }
    const { numerator, denominator } = task.university.expression;
    const a = numerator[1];
    const b = denominator[1];
    const value = `${a.numerator * b.denominator}/${a.denominator * b.numerator}`;
    expect(assessAnswer(getAnswerSpec(task), { kind: "limit", classification: "finite", value })).toEqual({ kind: "correct" });
  }
});

test("an ordinary assisted wrong answer leaves the scheduled cycle intact", () => {
  const state = initialEvidence("epoch");
  const at = time("2026-12-07");
  commit(state, start("anchor"), at);
  commit(state, solve("anchor"), at);
  commit(state, start("assisted"), at);
  commit(state, { kind: "help", attemptId: "assisted" }, at);
  commit(state, solve("assisted", "incorrect"), at);
  expect(state.cycle?.id).toBe("anchor");
});
