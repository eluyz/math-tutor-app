import { expect, test } from "vitest";
import { beginnerLessons } from "./beginner";
import { riemannAt, secantSlope, sequenceAt, tangentValue } from "../labs/math";

const minus = (value: number) => String(value).replace("-", "−");

// A separately calculated witness for each authored lesson. These comparisons
// check reference content only. Learner inputs are never compared this way.
const witness = {
  "number-sense": 8 > 5 ? ">" : "<",
  arithmetic: String(Array(4).fill(7).reduce((sum, term) => sum + term, 0)),
  signed: minus(Math.abs(-4 * -3)),
  order: String(2 + 3 * 4),
  "fraction-meaning": `${2 * (12 / 3)}/12`,
  "fraction-operations": `${2 * 5 / 2}/${3 * 4 / 2}`,
  powers: `${minus(-(2 ** 2))}; ${(-2) ** 2}`,
  roots: String(Math.abs(-7)),
  symbols: minus(4 * -3),
  brackets: `x²${minus(2 * -2)}`,
  "like-terms": `2x²+${4 - 1}x`,
  "factor-cancel": `${6 / 3}x+${9 / 3}`,
  equations: `x=${(14 - 2) / 3}`,
  functions: String((-2) ** 2 - 1),
  "sequence-notation": String(2 * 3 + 1),
  "sequence-properties": "Yes", // successive difference of 3n+1 is 3
  "limit-meaning": String(Math.floor(1 / (1 / 10)) + 1),
  "linear-ratio": String(4 / 2),
  "polynomial-limits": "0", // degrees 1 and 2, divide by n²
  "radical-ratio": String(Math.sqrt(9)),
  conjugate: String(4 / (Math.sqrt(1) + 1)),
  "geometric-exponential": "0", // |q| = 1/3 < 1
  logarithms: String(Math.log2(8)),
  euler: "e^3", // n*(3/n) = 3 and (1+3/n) is positive
  "convergence-theorems": "2", // both bounding sequences 2 ± 1/n tend to 2
  "mixed-limits": "1/3", // leading coefficient quotient
} as const;

test("checks one independently worked exercise in each of the 26 lessons", () => {
  expect(Object.keys(witness)).toHaveLength(beginnerLessons.length);
  for (const lesson of beginnerLessons) {
    const suffix = lesson.id.replace("mathematics.beginner-", "") as keyof typeof witness;
    const guided = lesson.stages.find(stage => stage.id === "guided");
    if (!guided || guided.id !== "guided") throw new Error(`Missing guided stage for ${lesson.id}`);
    expect(guided.question.answer.en, lesson.id).toBe(witness[suffix]);
    expect(guided.question.solution.pl.length, lesson.id).toBeGreaterThan(0);
  }
});

test("recalculates the three lab models using independent distance, slope and area identities", () => {
  for (let n = 1; n <= 120; n++) {
    const sample = sequenceAt(n);
    expect(sample.term * n).toBeCloseTo(2 * n + 1, 11);
    expect(sample.distance < 0.01).toBe(n >= 101);
  }
  for (let x = -2; x <= 2; x += 0.25) {
    for (const h of [-1, -0.5, -0.25, -0.125, 0.125, 0.25, 0.5, 1]) {
      expect(secantSlope(x, h) - ((x + h) ** 2 - x ** 2) / h).toBe(0);
    }
    expect(tangentValue(x, x)).toBe(x ** 2);
    expect(tangentValue(x + 1, x) + 1).toBe((x + 1) ** 2);
  }
  for (let n = 1; n <= 32; n++) {
    const deficit = n * (2 / n) ** 2 / 2;
    expect(riemannAt(n, "left").sum).toBeCloseTo(2 - deficit, 12);
    expect(riemannAt(n, "right").sum).toBeCloseTo(2 + deficit, 12);
    expect(riemannAt(n, "midpoint").sum).toBeCloseTo(2, 12);
  }
});
