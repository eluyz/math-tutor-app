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

/** Recover the mathematical reading of prose, leaving rendering checks to structural assertions. */
export function notationReading(locator: Locator) {
  return locator.evaluate(element => {
    const copy = element.cloneNode(true) as Element;
    for (const formula of copy.querySelectorAll("[data-math-reading], [data-notation], math[aria-label]")) {
      const reading = formula.getAttribute("data-math-reading") ?? formula.getAttribute("data-notation") ?? formula.getAttribute("aria-label")!;
      formula.replaceWith(document.createTextNode(reading));
    }
    return copy.textContent ?? "";
  });
}

export async function expectNotationReading(locator: Locator, substring: string) {
  const whitespace = (value: string) => value.replace(/\s+/gu, " ").trim();
  await expect.poll(async () => whitespace(await notationReading(locator))).toContain(whitespace(substring));
}
