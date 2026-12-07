import { determinant } from "../../../matrices";
import { rational, type Rational } from "../../../rational";
import { presentSystem } from "../../../university/systems";

export type Pair = readonly [number, number];
export type Entries = readonly [number, number, number, number];
export const matrixInitial: Entries = [2, 0, 1, 2]; // a,c,b,d: column order
export const systemInitial: Entries = [1, 1, -1, 3]; // m1,b1,m2,b2
export const coefficientMin = -3;
export const coefficientMax = 3;
function validate(values: Entries) {
  if (values.length !== 4 || values.some(v => !Number.isInteger(v) || v < coefficientMin || v > coefficientMax))
    throw new RangeError("Expected four integers in [-3,3]");
}
export function swapColumns(values: Entries): Entries {
  validate(values);
  const [a,c,b,d] = values;
  return [b,d,a,c];
}
export function matrixAt(values: Entries) {
  validate(values);
  const [a,c,b,d] = values;
  const det = determinant([[rational(a), rational(b)], [rational(c), rational(d)]]);
  const signedArea = Number(det.numerator); // integer, bounded by 18
  const u: Pair = [a,c], v: Pair = [b,d], sum: Pair = [a+b,c+d];
  const vertices: readonly Pair[] = [[0,0],u,sum,v];
  const rank = signedArea !== 0 ? 2 : values.every(x => x === 0) ? 0 : 1;
  const sorted = [...vertices].sort((p,q) => p[0]-q[0] || p[1]-q[1]);
  return { u,v,sum,vertices,signedArea,area:Math.abs(signedArea),rank,
    orientation: signedArea > 0 ? "positive" as const : signedArea < 0 ? "negative" as const : "degenerate" as const,
    segment: [sorted[0],sorted[sorted.length-1]] as const };
}
export type SystemReading =
  | { kind: "system-one"; x: Rational; y: Rational }
  | { kind: "system-none" | "system-many" };
/** Reuse the production exact Gauss classifier; no independent grading or solver. */
export function systemAt(values: Entries): SystemReading {
  validate(values);
  const [m1,b1,m2,b2] = values;
  const result = presentSystem({
    kind:"system", method:"classification",
    coefficients:[[rational(-m1),rational(1)],[rational(-m2),rational(1)]],
    rhs:[rational(b1),rational(b2)],
  }, "en").answer;
  if (result.kind !== "system") throw new Error("Unexpected system answer");
  if (result.classification !== "system-one") return {kind:result.classification};
  if (result.values.length !== 2) throw new Error("Expected two coordinates");
  return {kind:"system-one",x:result.values[0],y:result.values[1]};
}
export const asNumber = (r: Rational) => Number(r.numerator)/Number(r.denominator);
export function visiblePoint(p: Pair, extent: number) {
  return Math.abs(p[0]) <= extent && Math.abs(p[1]) <= extent;
}
