/** Bounded demonstration mathematics; not a practice evaluator. */
export const sequenceRange = { min: 1, max: 120, step: 1, initial: 6 } as const;
export const tangentRange = { min: -2, max: 2, step: 0.25, initial: 1 } as const;
export const riemannRange = { min: 1, max: 32, step: 1, initial: 4 } as const;
function positiveInteger(n: number) {
  if (!Number.isSafeInteger(n) || n < 1) throw new RangeError("Expected a positive integer");
}
export function sequenceAt(n: number) {
  positiveInteger(n);
  if (n > sequenceRange.max) throw new RangeError("Sequence index outside the demonstration");
  return { n, term: 2 + 1 / n, limit: 2, distance: 1 / n };
}
export function tangentAt(x: number) {
  if (!Number.isFinite(x) || Math.abs(x) > 2) throw new RangeError("Expected x in [-2, 2]");
  return { x, y: x * x, slope: 2 * x, intercept: -x * x };
}
export function secantSlope(x: number, h: number) {
  tangentAt(x);
  if (!Number.isFinite(h) || h === 0 || Math.abs(h) > 1) throw new RangeError("Expected 0 < |h| <= 1");
  return 2 * x + h;
}
export function tangentValue(x: number, at: number) {
  const { slope, intercept } = tangentAt(at);
  return slope * x + intercept;
}
export type RiemannMethod = "left" | "right" | "midpoint";
export function riemannAt(n: number, method: RiemannMethod) {
  positiveInteger(n);
  if (n > riemannRange.max) throw new RangeError("Too many rectangles");
  if (method !== "left" && method !== "right" && method !== "midpoint") throw new RangeError("Unknown method");
  const width = 2 / n;
  const offset = method === "left" ? 0 : method === "right" ? 1 : 0.5;
  const rectangles = Array.from({ length: n }, (_, k) => ({
    left: k * width, right: (k + 1) * width, height: (k + offset) * width,
  }));
  const sum = rectangles.reduce((s, r) => s + r.height * width, 0);
  return { n, width, rectangles, sum, exact: 2, error: method === "left" ? -2 / n : method === "right" ? 2 / n : 0 };
}
