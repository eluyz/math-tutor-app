import { expect, type Locator } from "@playwright/test";

export function notationSources(lines: Locator) {
  return lines.evaluateAll(nodes => nodes.map(node => node.getAttribute("data-notation")));
}

export async function expectNotationSources(lines: Locator, expected: readonly (string | null)[]) {
  await expect.poll(() => notationSources(lines)).toEqual(expected);
}
