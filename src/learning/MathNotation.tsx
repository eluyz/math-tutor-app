import { createElement, type ReactNode } from "react";
import "./mathNotation.css";
import { equationRows, isEquationLine, mathSpans, normalizeMath, piecewiseRows, requiresStructure } from "./mathText";

const superscripts = "⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁻⁺ᵀᵐ";
const subscripts = "₀₁₂₃₄₅₆₇₈₉ₙᵥ₋₊ᵢⱼₖₓᵧ";
const groups: Record<string, string> = { "(": ")", "[": "]", "{": "}", "⌊": "⌋", "⌈": "⌉", "|": "|" };
const powers = (text: string, alphabet: string) => [...text].map(char => (
  (alphabet === superscripts ? "0123456789n−+Tm" : "0123456789nv−+ijkxy")[alphabet.indexOf(char)]
)).join("");
const math = (tag: string, ...children: ReactNode[]) => createElement(tag, null, ...children);
const row = (...children: ReactNode[]) => math("mrow", ...children);
const fencedOperator = (symbol: string, lines?: number) => createElement("mo", {
  fence: "true",
  stretchy: "true",
  symmetric: "true",
  ...(lines ? { style: { fontSize: `${lines * 1.65}em` } } : {}),
}, symbol);
const tokenize = (text: string) => normalizeMath(text).match(/RREF|lim|log|ln|sin|cos|tan|cot|det|rank|dist|(?<=\{)\p{L}{2,}(?=\})|(?<!\p{L})[a-ząćęłńóśźż]{3,}(?!\p{L})|\d+(?:\.\d+)?|[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁻⁺ᵀᵐ]+|[₀₁₂₃₄₅₆₇₈₉ₙᵥ₋₊ᵢⱼₖₓᵧ]+|[^\s]/gu) ?? [];

/** Render the authored notation as MathML. This parser has no evaluation semantics. */
function presentation(text: string): ReactNode {
  const tokens = tokenize(text);
  let index = 0;
  function matrix(fence: "brackets" | "determinant"): ReactNode {
    const rows: ReactNode[] = [];
    index++; // outer bracket
    do {
      if (tokens[index++] !== "[") throw new Error("Missing matrix row");
      const cells: ReactNode[] = [];
      while (true) {
        cells.push(math("mtd", expression(new Set([",", ";", "]"]))));
        if (tokens[index] === "]") break;
        if (tokens[index] !== "," && tokens[index] !== ";") throw new Error("Missing matrix cell separator");
        index++;
      }
      index++;
      rows.push(math("mtr", ...cells));
      if (tokens[index] === "]") break;
      if (tokens[index] !== "," && tokens[index] !== ";") throw new Error("Missing matrix row separator");
      index++;
    } while (true);
    index++;
    return row(fencedOperator(fence === "determinant" ? "|" : "["), math("mtable", ...rows), fencedOperator(fence === "determinant" ? "|" : "]"));
  }
  function atom(): ReactNode {
    if (tokens[index] === "det" && tokens[index + 1] === "[" && tokens[index + 2] === "[") { index++; return matrix("determinant"); }
    if (tokens[index] === "[" && tokens[index + 1] === "[") return matrix("brackets");
    const token = tokens[index++];
    if (!token) throw new Error("Missing math operand");
    if (token === "Σ") return math("mo", "∑");
    if (groups[token]) {
      const interval = token === "(" || token === "[";
      const start = index;
      const body = expression(new Set(interval ? [")", "]"] : [groups[token]]));
      const close = tokens[index++];
      if (close !== groups[token] && !(interval && close && [")", "]"].includes(close) && tokens.slice(start, index - 1).some(value => value === "," || value === ";"))) {
        throw new Error("Unbalanced math group");
      }
      return row(math("mo", token), body, math("mo", close));
    }
    if (token === "√" || token === "∛" || token === "∜") {
      const radicand = atom();
      return token === "√" ? math("msqrt", radicand) : math("mroot", radicand, math("mn", token === "∛" ? "3" : "4"));
    }
    if (token === "lim" && tokens[index] === "(" && tokens[index + 2] === "→") {
      index++;
      const approach = expression(new Set([")"]));
      if (tokens[index++] !== ")") throw new Error("Unbalanced limit approach");
      return math("munder", math("mi", "lim"), approach);
    }
    if (/^\p{L}{2,}$/u.test(token) && !/^(?:lim|log|ln|sin|cos|tan|cot|det|rank|RREF|dist)$/.test(token)) return math("mtext", token);
    if (/^\d/.test(token)) return math("mn", token);
    return math(/^\p{L}+$/u.test(token) ? "mi" : "mo", token);
  }
  function decorated(): ReactNode {
    const summation = tokens[index] === "∑" || tokens[index] === "Σ";
    let base = atom();
    let up: ReactNode;
    let down: ReactNode;
    function flush() {
      if (up && down) base = math(summation ? "munderover" : "msubsup", base, down, up);
      else if (up) base = math(summation ? "mover" : "msup", base, up);
      else if (down) base = math(summation ? "munder" : "msub", base, down);
      up = down = undefined;
    }
    while (index < tokens.length) {
      const next = tokens[index];
      const prime = /^[′″']$/.test(next);
      const isSuper = prime || next === "^" || superscripts.includes(next[0]);
      const isSub = next === "_" || subscripts.includes(next[0]);
      if (!isSuper && !isSub) break;
      index++;
      let script: ReactNode;
      if (prime) {
        script = math("mo", next === "'" ? "′" : next);
      } else if (next === "^" || next === "_") {
        const sign = /^[−+-]$/.test(tokens[index] ?? "") ? math("mo", tokens[index++]) : null;
        let operand: ReactNode;
        if (tokens[index] === "{") {
          index++;
          operand = expression(new Set(["}"]));
          if (tokens[index++] !== "}") throw new Error("Missing end of script");
        } else operand = atom();
        script = sign ? row(sign, operand) : operand;
      } else {
        script = math("mtext", powers(next, isSuper ? superscripts : subscripts));
      }
      if ((isSuper && up) || (isSub && down)) flush();
      if (isSuper) up = script;
      else down = script;
    }
    flush();
    return base;
  }
  const separators = new Set(["+", "-", "−", "=", "≠", "≤", "≥", "<", ">", "→", "≈", ",", ";", ":", "⇒", "∈", "×", "·", "*", "÷"]);
  function expression(end = new Set<string>()): ReactNode {
    const nodes: ReactNode[] = [];
    let term: ReactNode[] = [];
    while (index < tokens.length && !end.has(tokens[index])) {
      const next = tokens[index];
      if (next === "/" && term.length) {
        index++;
        const numerator = term.length === 1 ? term[0] : row(...term);
        term = [math("mfrac", numerator, decorated())];
      } else if (["lim", "∫", "∑", "Σ"].includes(next)) {
        nodes.push(...term, decorated());
        term = [];
      } else if (separators.has(next)) {
        nodes.push(...term, math("mo", tokens[index++]));
        term = [];
      } else {
        term.push(decorated());
      }
    }
    return row(...nodes, ...term);
  }
  return expression();
}

function Formula({ text, display, system, steps }: {
  text: string; display: boolean; system?: readonly string[]; steps?: readonly string[];
}) {
  const piecewise = piecewiseRows(text);
  try {
    let body;
    if (piecewise) {
      body = row(presentation(piecewise.prefix), fencedOperator("{", piecewise.rows.length),
        createElement("mtable", { columnalign: "left" }, ...piecewise.rows.map(item =>
          math("mtr", math("mtd", presentation(item.formula)), math("mtd", math("mtext", `${item.qualifier} `), presentation(item.condition))))));
    } else if (system || steps) {
      const equations = (system ?? steps ?? []).map(equation => {
        const equal = equation.indexOf("=");
        return math("mtr", math("mtd", presentation(equation.slice(0, equal))), math("mtd", presentation(equation.slice(equal))));
      });
      const aligned = createElement("mtable", { columnalign: "right left" }, ...equations);
      body = system ? row(fencedOperator("{", system.length), aligned) : aligned;
    } else {
      body = presentation(text);
    }
    const notation = createElement("math", { className: "lesson-math", "aria-label": text, display: display ? "block" : undefined }, body);
    return display ? <span className="lesson-equation">{notation}</span> : notation;
  } catch {
    return <span className="lesson-linear" data-math-fallback>{text}</span>;
  }
}

export function MathNotation({ text, display = false }: { text: string; display?: boolean }) {
  if (piecewiseRows(text)) return <Formula text={text} display={display} />;
  const system = equationRows(text);
  if (system) return <Formula text={text} display={display} system={system} />;
  if (text.includes("\n")) {
    return <span data-math-reading={text}>{text.split("\n").map((line, index) =>
      <span className="task-notation-line" key={index}><MathNotation text={line} /></span>)}</span>;
  }
  const spans = mathSpans(text);
  if (spans.length === 1 && spans[0].math) return <Formula text={text} display={display} />;
  if (!spans.some(span => span.math)) return text;
  return <span data-math-reading={text}>{spans.map((span, index) => span.math
    ? <Formula key={index} text={span.text} display={false} /> : span.text)}</span>;
}

export function TaskNotation({ text }: { text: string }) {
  const piecewiseStart = text.search(/f\(x\)\s*=\s*\{/);
  if (piecewiseStart >= 0 && piecewiseRows(text.slice(piecewiseStart))) {
    return <><MathNotation text={text.slice(0, piecewiseStart)} /><Formula text={text.slice(piecewiseStart)} display /></>;
  }
  const lines = text.split("\n");
  const firstEquation = lines.findIndex(isEquationLine);
  const tail = firstEquation >= 0 ? lines.slice(firstEquation).join("\n") : "";
  const system = tail && equationRows(tail);
  if (!system && lines.length > 1 && lines.every(isEquationLine)) return <Formula text={text} display steps={lines} />;
  if (!system && !equationRows(text) && !requiresStructure(text) && !(lines.length > 1 && lines.some(isEquationLine))) return text;
  const prose = system ? lines.slice(0, firstEquation) : lines;
  return <>{prose.map((line, index) => <span className="task-notation-line" key={index}>
    <MathNotation text={line} display />
    {index < prose.length - 1 ? "\n" : null}
  </span>)}{system && <Formula text={tail} display system={system} />}</>;
}
