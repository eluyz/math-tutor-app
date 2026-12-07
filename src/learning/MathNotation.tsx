import { createElement, type ReactNode } from "react";

const superscripts = "⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁻⁺";
const subscripts = "₀₁₂₃₄₅₆₇₈₉ₙ₋₊";
const baseline = "0123456789n−+";
const groups: Record<string, string> = { "(": ")", "[": "]", "{": "}", "⌊": "⌋" };
const powers = (text: string, alphabet: string) => [...text].map(char => baseline[alphabet.indexOf(char)]).join("");
const math = (tag: string, ...children: ReactNode[]) => createElement(tag, null, ...children);
const row = (...children: ReactNode[]) => math("mrow", ...children);
const tokenize = (text: string) => text.match(/lim|log|ln|\d+(?:\.\d+)?|[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁻⁺]+|[₀₁₂₃₄₅₆₇₈₉ₙ₋₊]+|[^\s]/gu) ?? [];

/** Render the authored notation as MathML. This parser has no evaluation semantics. */
function presentation(text: string): ReactNode {
  const tokens = tokenize(text);
  let index = 0;
  function atom(): ReactNode {
    const token = tokens[index++];
    if (!token) throw new Error("Missing math operand");
    if (groups[token]) {
      const body = expression(groups[token]);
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
      const approach = expression(")");
      if (tokens[index++] !== ")") throw new Error("Unbalanced limit approach");
      return math("munder", math("mi", "lim"), approach);
    }
    if (/^\d/.test(token)) return math("mn", token);
    return math(/^\p{L}+$/u.test(token) ? "mi" : "mo", token);
  }
  function decorated(): ReactNode {
    let base = atom();
    while (index < tokens.length) {
      const next = tokens[index];
      if (next === "^" || next === "_") {
        index++;
        const sign = /^[−+-]$/.test(tokens[index] ?? "") ? math("mo", tokens[index++]) : null;
        const script = atom();
        base = math(next === "^" ? "msup" : "msub", base, sign ? row(sign, script) : script);
      } else if (superscripts.includes(next[0]) || subscripts.includes(next[0])) {
        index++;
        const isSuper = superscripts.includes(next[0]);
        base = math(isSuper ? "msup" : "msub", base,
          math("mtext", powers(next, isSuper ? superscripts : subscripts)));
      } else break;
    }
    return base;
  }
  function expression(end?: string): ReactNode {
    const nodes: ReactNode[] = [];
    while (index < tokens.length && tokens[index] !== end) {
      const next = tokens[index];
      if (next === "/" && nodes.length) {
        index++;
        nodes.push(math("mfrac", nodes.pop(), decorated()));
      } else {
        nodes.push(decorated());
      }
    }
    return row(...nodes);
  }
  return expression();
}

export function MathNotation({ text }: { text: string }) {
  // A line with prose or uncommon interval delimiters remains readable as authored.
  if (/\p{L}{4,}|\|/u.test(text)) return <span className="lesson-linear">{text}</span>;
  try {
    return createElement("math", { className: "lesson-math", "aria-label": text }, presentation(text));
  } catch {
    return <span className="lesson-linear">{text}</span>;
  }
}
