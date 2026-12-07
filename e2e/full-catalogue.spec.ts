import { expect, test } from "@playwright/test";

const fraction = "./?view=learn&lesson=mathematics.beginner-fraction-operations&stage=independent";
const captures = "docs/v2/screenshots/full-catalogue";

test("the catalogue opens a reference-only topic and Statistics opens the native adapter", async ({ page }) => {
  await page.goto("./?view=catalog");
  await expect(page.locator(".studio-lessons button")).toHaveCount(112);
  await page.getByRole("button", { name: "Równania kwadratowe", exact: true }).click();
  await expect(page.locator("#studio-title")).toHaveText("Równania kwadratowe");
  await page.locator("#lesson-stage").selectOption("guided");
  await expect(page.locator(".lesson-generated form")).toBeVisible();
  await page.getByLabel("Typy zadań", { exact: true }).selectOption({ value: "quadratic-roots:easy" });
  await expect(page.locator(".lesson-generated fieldset")).toBeVisible();
  await page.goto("./?subject=statistics&view=catalog");
  await expect(page.locator(".studio-topics button")).toHaveCount(6);
  await expect(page.locator(".studio-topics small")).toHaveCount(10);
  await page.getByRole("button", { name: "Mediana", exact: true }).click();
  await expect(page).toHaveURL(/topic=median/);
  await expect(page.locator("#statistics-exercise-title")).toContainText("ST-102");
  await page.getByRole("button", { name: "English", exact: true }).click();
  await expect(page.locator("#statistics-exercise-title")).toContainText("Median");
});

test("mobile lesson menu preserves the latest stage independently of the last view", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(fraction);
  const formula = page.locator(".lesson-equation math").first();
  await expect(formula).toHaveCSS("font-size", "24px");
  const check = page.locator(".lesson-generated button[type=submit]");
  await expect(check).toBeVisible();
  const box = await check.boundingBox();
  expect(box!.y + box!.height).toBeLessThanOrEqual(812);
  if (process.env.MT_FULL_CAPTURE) await page.screenshot({ path: `${captures}/lesson-375-pl.png` });
  const menu = page.getByRole("button", { name: "Menu", exact: true });
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await menu.focus();
  await page.keyboard.press("Enter");
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("button", { name: "Laboratorium", exact: true }).click();
  await page.locator(".brand").click();
  await expect(page.locator(".studio-resume-name")).toHaveText("Działania na ułamkach · Samodzielnie");
  await page.getByRole("button", { name: "Kontynuuj naukę", exact: true }).click();
  await expect(page.locator("#lesson-stage")).toHaveValue("independent");
});

test("complete solution is opt-in and its reveal counts as assistance", async ({ page }) => {
  await page.goto(fraction);
  await expect(page.locator(".solution-final")).toHaveCount(0);
  await page.getByRole("button", { name: "Pokaż pełne rozwiązanie", exact: true }).click();
  await expect(page.locator(".solution-final")).toBeVisible();
  await page.locator("#lesson-answer").fill("1/2");
  await page.locator(".lesson-generated button[type=submit]").click();
  await expect(page.getByText("Zapisano wynik ćwiczenia.")).toBeVisible();
  await page.goto("./?view=progress");
  const evidence = page.getByRole("region", { name: "Nauka", exact: true });
  await expect(evidence.locator("dl > div").filter({ hasText: "Rozwiązane z pomocą" }).locator("dd")).toHaveText("1");
  await expect(evidence.locator("dl > div").filter({ hasText: "Rozwiązane samodzielnie" }).locator("dd")).toHaveText("0");
  await expect(evidence.getByText("Brak potwierdzonego opanowania")).toBeVisible();
});

test("progress reads real evidence after reload and separates practice and exams", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(fraction);
  await page.locator("#lesson-answer").fill("3/6");
  await page.locator(".lesson-generated button[type=submit]").click();
  await expect(page.getByText("Zapisano samodzielny wynik.")).toBeVisible();
  await page.goto("./?view=progress");
  await page.reload();
  const evidence = page.getByRole("region", { name: "Nauka", exact: true });
  await expect(evidence.locator("dl > div").filter({ hasText: "Przejrzane lekcje" }).locator("dd")).toHaveText("1");
  await expect(evidence.locator("dl > div").filter({ hasText: "Rozwiązane samodzielnie" }).locator("dd")).toHaveText("1");
  await expect(evidence.locator("time")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Historia ćwiczeń", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Historia sprawdzianów", exact: true })).toBeVisible();
  await evidence.getByText("Według działu", { exact: true }).click();
  await expect(evidence.getByRole("rowheader", { name: "Podstawy", exact: true })).toBeVisible();
  if (process.env.MT_FULL_CAPTURE) await page.screenshot({ path: `${captures}/progress-1280-pl.png` });
});

for (const width of [320, 375, 390, 430, 768, 1280, 1920]) {
  test(`all five labs reflow and preserve matrix and system readings at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("./?view=lab");
    for (const name of ["Granice ciągów", "Pochodna i styczna", "Całka i pole", "Macierze i wyznaczniki", "Układy równań"]) {
      await page.getByRole("button", { name, exact: true }).click();
      const lab = page.getByRole("region", { name, exact: true });
      await expect(lab.getByRole("slider").first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    const lab = page.locator(".mt-lab");
    await lab.getByRole("button", { name: "Brak rozwiązań", exact: true }).focus();
    await page.keyboard.press("Enter");
    await expect(lab.locator("dl")).toContainText("∅");
    await page.getByRole("button", { name: "English", exact: true }).click();
    await expect(lab.locator("dl")).toContainText("Inconsistent");
    await page.getByRole("button", { name: "Matrices and determinants", exact: true }).click();
    await lab.getByRole("button", { name: "Swap columns", exact: true }).click();
    await expect(lab.locator("dl")).toContainText("-4");
    if (process.env.MT_FULL_CAPTURE && width === 1280) await page.screenshot({ path: `${captures}/matrix-lab-1280-en.png`, fullPage: true });
  });
}
