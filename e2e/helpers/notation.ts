import { expect, type Locator } from "@playwright/test";

export function notationSources(lines: Locator) {
  return lines.evaluateAll(nodes => nodes.map(node => node.getAttribute("data-notation")));
}

export async function expectNotationSources(lines: Locator, expected: readonly (string | null)[]) {
  await expect.poll(() => notationSources(lines)).toEqual(expected);
}

/** Recover the exact problem or matrix cell for independent numeric oracles. */
export function notationSource(locator: Locator) {
  return locator.evaluate(element => element.getAttribute("data-statement") ??
    element.getAttribute("data-math-value") ?? (element as HTMLElement).innerText);
}

export function notationCells(locator: Locator) {
  return locator.evaluateAll(elements => elements.map(element =>
    element.getAttribute("data-math-value") ?? element.textContent ?? ""));
}

/** Text assertions for mixed prose and MathML use each formula's accessible label. */
export async function expectNotationReading(locator: Locator, substring: string) {
  const whitespace = (value: string) => value.replace(/\s+/gu, " ").trim();
  await expect.poll(async () => whitespace(await locator.evaluate(element => {
    const copy = element.cloneNode(true) as Element;
    for (const formula of copy.querySelectorAll("math[aria-label]")) {
      formula.replaceWith(document.createTextNode(formula.getAttribute("aria-label")!));
    }
    return copy.textContent ?? "";
  }))).toContain(whitespace(substring));
}
