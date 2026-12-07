import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { MathNotation } from "./MathNotation";

test("keeps the limit approach separate from the powered base", () => {
  const markup = renderToStaticMarkup(createElement(MathNotation, { text: "lim(n→∞) (1+uₙ)^(vₙ)=e^4" }));
  expect(markup).toContain("<munder><mi>lim</mi><mrow><mi>n</mi><mo>→</mo><mo>∞</mo></mrow></munder>");
  expect(markup).toContain("<msup><mrow><mo>(</mo>");
  expect(renderToStaticMarkup(createElement(MathNotation, { text: "lim (1+uₙ)" }))).not.toContain("<munder>");
});

test("renders roots, quotients and negative exponents without dropping grouping", () => {
  const markup = renderToStaticMarkup(createElement(MathNotation, { text: "√(1/16)=2^-2" }));
  expect(markup).toContain("<mfrac><mn>1</mn><mn>16</mn></mfrac>");
  expect(markup).toContain("<msqrt>");
  expect(markup).toContain("<msup><mn>2</mn><mrow><mo>-</mo><mn>2</mn></mrow></msup>");
});
