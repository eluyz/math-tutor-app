const nestedMatrix = /\[(?:\[[^\[\]\n]+\][,;]\s*)+\[[^\[\]\n]+\]\]/g;
const flatMatrix = /(?<!\[)\[(?!\[)([^\[\]\n]+)\](?!\])/g;
const mathFunction = /^(?:lim|log|ln|sin|cos|tan|cot|det|rank|RREF|arcsin|arctan|dx|dy|dt|du|dv)$/;
const strongSymbol = /[=≠≤≥<>≈→⇒⇔∈∉∪∩∫∑Σ√∛∜^_⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁻⁺ᵀᵐ₀₁₂₃₄₅₆₇₈₉ₙᵥᵢⱼ]|[\d)\]]\s*\/\s*[\w(−-]|\b[xyzntabch]\/\S|[\dxyzntaβ] *[+−×·÷] *[\dxyzntaβ]|\[\[|\|[^|]+\||[\[(]\s*[−+-]?(?:\d|∞)[^\n]*?[,;][^\n]*?[\])]/u;
export const requiresStructure = (text: string) => /[∫∑Σ√∛∜^_′″⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁻⁺ᵀᵐ₀₁₂₃₄₅₆₇₈₉ₙᵥᵢⱼₖₓᵧ]|lim\s*[([{]|\[\[|\[[^\]\n]+;[^\]\n]+\]|\|[^|]+\||(?:\d|\)|\]|\b[xyzntabch])\s*\/\s*[\w(−-]/u.test(text);

/** Compatibility for the presentation strings used by the existing generators. */
export function normalizeMath(text: string) {
  return text.replace(flatMatrix, (original, body: string) => {
    const rows = body.split(";");
    const width = rows[0].split(",").length;
    if (rows.length < 2 || width < 2 || !rows.every(row => row.split(",").length === width && row.trim())) return original;
    return `[${rows.map(row => `[${row.trim()}]`).join(";")}]`;
  }).replace(/\b([A-Za-z])_([a-z]{2,})/g, "$1_{$2}")
    .replace(/\[([^\[\]\n|]+)\|([^\[\]\n|]+)\]/g, "[$1∣$2]")
    .replace(/([+−-])\s*\|\s*(?=[+−-]|[xyz]=)/g, "$1 ∣ ")
    .replace(/lim\s*[\[{]([^\]{}]+→[^\]{}]+)[\]}]/g, "lim($1)")
    .replace(/∫\s*(?:od|from)\s+([^\s]+)\s+(?:do|to)\s+([^\s]+)\s+(?:z|of)\s+/g, "∫_{$1}^{$2} ");
}

function proseWord(match: RegExpMatchArray, text: string) {
  const word = match[0];
  if (/^(?:ad|bc|ab|xy|uv|ax|xx|dist)$/.test(word) || /^[A-Z]{2,4}$/.test(word) || /[α-ωΑ-Ω]/u.test(word) && word.length <= 3 || mathFunction.test(word) || /[ⁿᵀᵐₙᵥᵢⱼₖₓᵧ]/u.test(word)) return false;
  const previous = text[(match.index ?? 0) - 1] ?? " ";
  const following = text[(match.index ?? 0) + word.length] ?? " ";
  if (previous === "{" && text[(match.index ?? 0) - 2] === "_") return false;
  const before = text.slice(0, match.index);
  if (before.endsWith("det(") && following === ")") return false;
  if (word.length === 2 && previous === "(" && following === ")") return false;
  if (word.length >= 4) return true;
  return !/[0-9=≠≤≥<>→^_+−×·÷/]|[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉]/.test(previous + following) && word !== "XY";
}

function prosePositions(text: string) {
  return [...text.matchAll(/\p{L}{2,}|(?<= )i(?= [\p{L}\d][\p{L}\d_²³])/gu)].filter(match => proseWord(match, text));
}

export function piecewiseRows(text: string) {
  const match = text.match(/^([^\n{}]+?=)\s*\{([^{}]+)\}\s*\.?$/su);
  if (!match) return;
  const rows = match[2].trim().split(/[;\n]/).filter(row => row.trim()).map(row =>
    row.trim().match(/^(.*?)\s+(dla|for|if|when)\s+(.*)$/u));
  if (rows.length >= 2 && rows.every(row => row)) {
    return { prefix: match[1], rows: rows.map(row => ({ formula: row![1], qualifier: row![2], condition: row![3] })) };
  }
}

export function isEquationLine(row: string) {
  return row.split("=").length === 2 && !prosePositions(row).length && /\p{L}/u.test(row.split("=")[0]);
}

export function equationRows(text: string): readonly string[] | undefined {
  const value = text.trim();
  const framed = value.startsWith("{") && value.endsWith("}");
  const rows = (framed ? value.slice(1, -1) : value).split(/[;\n]/).map(row => row.trim());
  if (rows.length < 2 || !rows.every(isEquationLine)) return;
  const unknowns = rows.map(row => new Set(row.split("=")[0].match(/[xyzuvwt]/g)));
  // Successive transformations of one equation must not become a simultaneous system.
  return framed || unknowns.slice(1).some(names => [...unknowns[0]].filter(variable => names.has(variable)).length >= 2)
    ? rows : undefined;
}

type Span = { text: string; math: boolean };

export function mathSpans(source: string): Span[] {
  const text = normalizeMath(source);
  if (!text.trim()) return [{ text, math: false }];
  if (!prosePositions(text).length && (strongSymbol.test(text) || /^[−+-]?\d+(?:[.,]\d+)?$/.test(text))) return [{ text, math: true }];
  const spans: Span[] = [];
  const append = (value: string, math: boolean) => {
    if (!value) return;
    const previous = spans.at(-1);
    if (!math && previous && !previous.math) previous.text += value;
    else spans.push({ text: value, math });
  };
  function island(value: string) {
    if (!value) return;
    // Keep punctuation and standalone conjunctions around an inline formula in prose.
    const piece = value.match(/^(\s*(?:(?:i|o|w|z)\s+)?[,:.\s]*)(.*?)(\s*(?:\s+(?:a|i|o|u|w|z))?[,:.\s]*)$/su);
    if (!piece || !strongSymbol.test(piece[2])) { append(value, false); return; }
    append(piece[1], false);
    const trailingProseOpening = piece[2].match(/\s+\($/u)?.[0] ?? "";
    append(piece[2].slice(0, piece[2].length - trailingProseOpening.length), true);
    append(trailingProseOpening + piece[3], false);
  }
  let end = 0;
  const matrices = [...text.matchAll(nestedMatrix)];
  const descriptions = [...text.matchAll(/∫\([^()]+\)(?:d[xy])/gu)];
  const boundaries = prosePositions(text).filter(match => ![...matrices, ...descriptions].some(matrix =>
    match.index! > matrix.index! && match.index! < matrix.index! + matrix[0].length));
  for (const word of boundaries) {
    island(text.slice(end, word.index));
    append(word[0], false);
    end = word.index! + word[0].length;
  }
  island(text.slice(end));
  return spans;
}
