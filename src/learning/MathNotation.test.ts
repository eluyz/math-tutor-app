import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { MathNotation, TaskNotation } from "./MathNotation";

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

test("uses native MathML tables, fenced absolute values and definite integral bounds", () => {
  const format = (text: string) => renderToStaticMarkup(createElement(MathNotation, { text, display: true }));
  expect(format("A=[[1,2];[3,4]]")).toContain("<mtable><mtr><mtd>");
  expect(format("|x−1|≤2")).toContain("<mo>|</mo><mrow><mi>x</mi><mo>−</mo><mn>1</mn></mrow><mo>|</mo>");
  expect(format("∫₀² x² dx")).toContain("<msubsup><mo>∫</mo><mtext>0</mtext><mtext>2</mtext></msubsup>");
  expect(format("aₙ^2")).toContain("<msubsup><mi>a</mi><mtext>n</mtext><mn>2</mn></msubsup>");
  expect(format("2n/(n+1)")).toContain("<mfrac><mrow><mn>2</mn><mi>n</mi></mrow>");
  expect(format("[0,1)")).toContain("<mo>[</mo><mrow><mn>0</mn><mo>,</mo><mn>1</mn></mrow><mo>)</mo>");
});

const task = (text: string) => renderToStaticMarkup(createElement(TaskNotation, { text }));

test("renders both compact matrices in prose and a determinant without losing the product sign", () => {
  const markup = task("Pomnóż [[1,2],[3,4]] · [[2,0],[1,1]].");
  expect(markup.match(/<mtable>/g)).toHaveLength(2);
  expect(markup.match(/<mtr>/g)).toHaveLength(4);
  expect(markup).toContain("<mo>·</mo>");
  expect(markup).not.toContain("data-math-fallback");
  const determinant = task("det [1,2;3,4]=−2");
  expect(determinant).toMatch(/<mo[^>]*>\|<\/mo><mtable>.*<\/mtable><mo[^>]*>\|<\/mo>/);
});

test("stacks simultaneous equations and leaves successive transformations independent", () => {
  for (const text of ["x+y=5; x−y=1", "Wyznacz niewiadome.\nx+y=5\nx−y=1"]) {
    const markup = task(text);
    expect(markup).toContain('<mo fence="true" stretchy="true" symmetric="true" style="font-size:2.8em">{</mo><mtable columnalign="right left">');
    expect(markup.match(/<mtr>/g)).toHaveLength(2);
    expect(markup).not.toContain("<mo>;</mo>");
  }
  const transformations = task("2x+1=5\n2x=4\nx=2");
  expect(transformations).not.toContain("{</mo>");
  expect(transformations).toContain('<mtable columnalign="right left">');
  expect(transformations.match(/<mtr>/g)).toHaveLength(3);
});

test("keeps grouping and scopes both definite-integral bounds and a summation range", () => {
  const markup = task("∫_{−1}^{2} √((x+1)/(x−1)) dx");
  expect(markup).toContain("<msubsup><mo>∫</mo><mrow><mo>−</mo><mn>1</mn></mrow><mrow><mn>2</mn></mrow></msubsup>");
  expect(markup).toMatch(/<msqrt>.*<mfrac>.*<mi>x<\/mi><mo>\+<\/mo><mn>1<\/mn>.*<mi>x<\/mi><mo>−<\/mo><mn>1<\/mn>.*<\/mfrac>.*<\/msqrt>/);
  expect(task("∑_{k=1}^{n} k")).toContain("<munderover><mo>∑</mo>");
  expect(task("lim[x→0⁺] sin(x)/x=1")).toMatch(/<munder><mi>lim<\/mi>.*<\/munder><mfrac><mrow><mi>sin<\/mi>/);
  expect(task("f′(x)=2x")).toContain("<msup><mi>f</mi><mo>′</mo></msup>");
  expect(task("Find ∫ from −1 to 2 of (x²+1) dx.")).toContain("<msubsup><mo>∫</mo>");
});

test("preserves prose and reports a malformed explicit formula as a visible fallback", () => {
  expect(task("Find the answer.")).toBe("Find the answer.");
  const inline = task("Oblicz 1/2 oraz √(x²+1).");
  expect(inline).toContain("Oblicz ");
  expect(inline).toContain(" oraz ");
  expect(inline).toContain("<mfrac>");
  expect(inline).toContain("<msqrt>");
  expect(inline).not.toContain("data-math-fallback");
  expect(task("√(x+1")).toContain("data-math-fallback");
});


test("renders two to five matrix rows and the branches of a piecewise function", () => {
  for (const size of [2, 3, 4, 5]) {
    const rows = Array.from({ length: size }, () => `[${Array(size).fill("1/2").join(",")}]`);
    const markup = task(`A=[${rows.join(",")}]`);
    expect(markup.match(/<mtr>/g)).toHaveLength(size);
    expect(markup.match(/<mtd>/g)).toHaveLength(size * size);
    expect(markup.match(/<mfrac>/g)).toHaveLength(size * size);
  }
  const piecewise = task("Oceń ciągłość.\nf(x) = {\nx² dla x≤1\n2x−1 dla x>1\n}");
  expect(piecewise).toContain('<mo fence="true" stretchy="true" symmetric="true" style="font-size:2.8em">{</mo><mtable');
  expect(piecewise.match(/<mtr>/g)).toHaveLength(2);
  expect(piecewise).not.toContain("data-math-fallback");
});
