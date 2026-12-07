import { createElement, type ReactNode } from "react";
import "./mathNotation.css";

const superscripts = "⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁻⁺";
const subscripts = "₀₁₂₃₄₅₆₇₈₉ₙ₋₊";
const baseline = "0123456789n−+";
const groups: Record<string, string> = { "(": ")", "[": "]", "{": "}", "⌊": "⌋", "⌈": "⌉", "|": "|" };
const powers = (text: string, alphabet: string) => [...text].map(char => baseline[alphabet.indexOf(char)]).join("");
const math = (tag: string, ...children: ReactNode[]) => createElement(tag, null, ...children);
const row = (...children: ReactNode[]) => math("mrow", ...children);
const tokenize = (text: string) => text.match(/lim|log|ln|sin|cos|tan|cot|\d+(?:\.\d+)?|[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁻⁺]+|[₀₁₂₃₄₅₆₇₈₉ₙ₋₊]+|[^\s]/gu) ?? [];

/** Render the authored notation as MathML. This parser has no evaluation semantics. */
function presentation(text: string): ReactNode {
  const tokens = tokenize(text);
  let index = 0;
  function matrix(): ReactNode {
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
    return row(math("mo", "["), math("mtable", ...rows), math("mo", "]"));
  }
  function atom(): ReactNode {
    if (tokens[index] === "[" && tokens[index + 1] === "[") return matrix();
    const token = tokens[index++];
    if (!token) throw new Error("Missing math operand");
    if (groups[token]) {
      const body = expression(new Set([groups[token]]));
      const close = tokens[index++];
      if (close !== groups[token]) throw new Error("Unbalanced math group");
      return row(math("mo", token), body, math("mo", close));
    }
    if (token === "√" || token === "∛") {
      const radicand = atom();
      return token === "√" ? math("msqrt", radicand) : math("mroot", radicand, math("mn", "3"));
    }
    if (token === "lim" && tokens[index] === "(" && tokens[index + 2] === "→") {
      index++;
      const approach = expression(new Set([")"]));
      if (tokens[index++] !== ")") throw new Error("Unbalanced limit approach");
      return math("munder", math("mi", "lim"), approach);
    }
    if (/^\d/.test(token)) return math("mn", token);
    return math(/^\p{L}+$/u.test(token) ? "mi" : "mo", token);
  }
  function decorated(): ReactNode {
    let base = atom();
    let up: ReactNode;
    let down: ReactNode;
    function flush() {
      if (up && down) base = math("msubsup", base, down, up);
      else if (up) base = math("msup", base, up);
      else if (down) base = math("msub", base, down);
      up = down = undefined;
    }
    while (index < tokens.length) {
      const next = tokens[index];
      const isSuper = next === "^" || superscripts.includes(next[0]);
      const isSub = next === "_" || subscripts.includes(next[0]);
      if (!isSuper && !isSub) break;
      index++;
      let script: ReactNode;
      if (next === "^" || next === "_") {
        const sign = /^[−+-]$/.test(tokens[index] ?? "") ? math("mo", tokens[index++]) : null;
        const operand = atom();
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

export function MathNotation({ text, display = false }: { text: string; display?: boolean }) {
  // A line with prose or uncommon interval delimiters remains readable as authored.
  if (!text.trim() || /\p{L}{4,}/u.test(text)) return <span className="lesson-linear">{text}</span>;
  try {
    const notation = createElement("math", { className: "lesson-math", "aria-label": text, display: display ? "block" : undefined }, presentation(text));
    return display ? <span className="lesson-equation">{notation}</span> : notation;
  } catch {
    return <span className="lesson-linear">{text}</span>;
  }
}

export function TaskNotation({ text, displayAll = false }: { text: string; displayAll?: boolean }) {
  const lines = text.split("\n");
  if (!displayAll) return lines.length === 1 && /[/^√∛∫⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉]|lim\(/.test(text)
    ? <MathNotation text={text} display /> : text;
  return lines.map((line, index) => <span className="task-notation-line" key={index}>
    <MathNotation text={line} display />
    {index < lines.length - 1 ? "\n" : null}
  </span>);
}
