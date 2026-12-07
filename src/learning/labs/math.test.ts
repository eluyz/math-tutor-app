import { describe, expect, it } from "vitest";
import { sequenceAt, tangentAt, tangentValue, secantSlope, riemannAt } from "./math";

describe("sequence approach", () => {
  it.each([1, 2, 6, 16, 100, 101, 120])("matches the rational oracle at n=%i", n => {
    const s = sequenceAt(n);
    expect(s.term).toBeCloseTo((2 * n + 1) / n, 13);
    expect(s.distance).toBeCloseTo(s.term - 2, 13);
    expect(s.term).toBeGreaterThan(s.limit);
  });
  it("decreases strictly and crosses the strict 0.01 threshold", () => {
    for (let n = 1; n < 120; n++) expect(sequenceAt(n + 1).term).toBeLessThan(sequenceAt(n).term);
    expect(sequenceAt(100).distance).toBe(0.01);
    expect(sequenceAt(101).distance).toBeLessThan(0.01);
  });
  it.each([0, -1, 1.5, 121, Infinity, NaN])("rejects n=%s", n => expect(() => sequenceAt(n)).toThrow(RangeError));
});

describe("parabola tangent", () => {
  it.each([-2, -1.25, 0, 0.25, 1, 2])("matches symmetric difference and touches at x=%s", x => {
    const t = tangentAt(x);
    const h = 0.125;
    const derivative = ((x + h) ** 2 - (x - h) ** 2) / (2 * h);
    expect(t.slope).toBeCloseTo(derivative, 13);
    expect(tangentValue(x, x)).toBeCloseTo(t.y, 13);
    expect(tangentValue(x + h, x) + h * h).toBeCloseTo((x + h) ** 2, 13);
    for (const delta of [-1, -0.125, 0.125, 1])
      expect(secantSlope(x, delta)).toBeCloseTo(((x + delta) ** 2 - x ** 2) / delta, 13);
  });
  it("has a horizontal tangent only at zero in the control range", () => {
    for (let x = -2; x <= 2; x += 0.25) expect(tangentAt(x).slope === 0).toBe(x === 0);
  });
  it.each([NaN, Infinity, -2.25, 2.25])("rejects invalid x=%s", x => expect(() => tangentAt(x)).toThrow(RangeError));
  it.each([0, NaN, Infinity, -1.1])("rejects invalid h=%s", h => expect(() => secantSlope(0, h)).toThrow(RangeError));
});

describe("Riemann sums", () => {
  it.each([1, 2, 3, 4, 16, 32])("matches triangle and arithmetic series at n=%i", n => {
    const triangle = 2 * 2 / 2;
    const left = riemannAt(n, "left");
    const right = riemannAt(n, "right");
    const mid = riemannAt(n, "midpoint");
    expect(left.sum).toBeCloseTo(2 * (n - 1) / n, 13);
    expect(right.sum).toBeCloseTo(2 * (n + 1) / n, 13);
    expect(mid.sum).toBeCloseTo(triangle, 13);
    for (const r of [left, right, mid]) {
      expect(r.rectangles).toHaveLength(n);
      expect(r.rectangles[0].left).toBe(0);
      expect(r.rectangles[n - 1].right).toBeCloseTo(2, 13);
      expect(r.sum - triangle).toBeCloseTo(r.error, 13);
      for (let i = 1; i < n; i++) expect(r.rectangles[i].left).toBeCloseTo(r.rectangles[i - 1].right, 13);
    }
    expect(left.rectangles[0].height).toBe(0);
    expect(right.rectangles[n - 1].height).toBeCloseTo(2, 13);
  });
  it("bounds and converges monotonically in both directions", () => {
    for (let n = 1; n < 32; n++) {
      expect(riemannAt(n + 1, "left").sum).toBeGreaterThan(riemannAt(n, "left").sum);
      expect(riemannAt(n + 1, "right").sum).toBeLessThan(riemannAt(n, "right").sum);
    }
  });
  it.each([0, -1, 1.5, 33, NaN, Infinity])("rejects invalid partition %s", n => expect(() => riemannAt(n, "left")).toThrow(RangeError));
});
