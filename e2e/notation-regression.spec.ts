import { expect, test } from "@playwright/test";

for (const [locale, width] of [["pl", 1280], ["en", 375]] as const) {
  test(`paper-first mathematical notation preserves layout and grouping in ${locale} at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.goto("./?view=learn&lesson=mathematics.matrix-path-product&stage=example");
    if (locale === "en") await page.getByRole("button", { name: "English", exact: true }).click();

    const lesson = page.locator("[data-worked-task]");
    const matrix = lesson.locator(".given-matrix").first();
    await expect(matrix).toBeVisible();
    const matrixRows = await matrix.locator("tbody tr").evaluateAll(rows => rows.map(row => row.getBoundingClientRect().top));
    expect(matrixRows.length).toBeGreaterThanOrEqual(2);
    expect(matrixRows).toEqual([...new Set(matrixRows)].sort((a, b) => a - b));
    await expect(matrix.locator("tbody tr").first().locator("td").first()).toHaveCSS("border-inline-start-width", "2px");
    await expect(matrix.locator("tbody tr").first().locator("td").last()).toHaveCSS("border-inline-end-width", "2px");
    await expect(lesson.locator("[data-math-fallback]")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    if (process.env.MT_NOTATION_CAPTURE) await page.screenshot({ path: `docs/v2/screenshots/notation/lesson-${locale}.png`, fullPage: true });

    await page.goto("./?view=learn&lesson=mathematics.beginner-fraction-operations&stage=independent");
    const fraction = page.locator(".lesson-equation mfrac").first();
    await expect(fraction).toBeVisible();
    const numerator = await fraction.locator(":scope > :first-child").boundingBox();
    const denominator = await fraction.locator(":scope > :last-child").boundingBox();
    expect(numerator!.y + numerator!.height).toBeLessThan(denominator!.y);
    await expect(page.locator("[data-math-fallback]")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}
