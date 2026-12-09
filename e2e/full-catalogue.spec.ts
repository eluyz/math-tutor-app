import { expectNotationReading } from "./helpers/notation";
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
  await expect(page.getByRole("button", { name: "Pokaż pełne rozwiązanie", exact: true })).toHaveCount(0);
  await page.locator(".lesson-generated").getByRole("button", { name: "Przejdź do nauki z pomocą", exact: true }).click();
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
  if (process.env.MT_FULL_CAPTURE) await page.screenshot({ path: `${captures}/progress-1280-pl.png`, fullPage: true });
});

for (const width of [320, 375, 390, 430, 768, 1280, 1920]) {
  test(`all nine labs reflow and preserve numeric readings at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("./?view=lab");
    for (const name of ["Granice ciągów", "Pochodna i styczna", "Całka i pole", "Macierze i wyznaczniki", "Układy równań", "Funkcje i wykresy", "Granice funkcji i ciągłość", "Funkcje dwóch zmiennych i ekstrema"]) {
      await page.getByRole("button", { name, exact: true }).click();
      const lab = page.getByRole("region", { name, exact: true });
      await expect(lab.getByRole("slider").first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    const lab = page.locator(".mt-lab");
    await page.getByRole("button", { name: "Układy równań", exact: true }).click();
    await lab.getByRole("button", { name: "Brak rozwiązań", exact: true }).focus();
    await page.keyboard.press("Enter");
    await expect(lab.locator("dl")).toContainText("∅");
    await page.getByRole("button", { name: "English", exact: true }).click();
    await expect(lab.locator("dl")).toContainText("Inconsistent");
    await page.getByRole("button", { name: "Matrices and determinants", exact: true }).click();
    await lab.getByRole("button", { name: "Swap columns", exact: true }).click();
    await expect(lab.locator("dl")).toContainText("-4");
    if (process.env.MT_FULL_CAPTURE && width === 1280) await page.screenshot({ path: `${captures}/matrix-lab-1280-en.png`, fullPage: true });
    await page.getByRole("button", { name: /Statistics & Probability/ }).click();
    await expect(page.locator(".mt-lab h2")).toHaveText("Outliers and statistics");
    await lab.getByRole("button", { name: "Outlier z=14", exact: true }).click();
    await expectNotationReading(lab.locator("dl"), "23.44 (586/25) units²");
    await expect(lab.locator("dl").getByRole("math", { name: "(586/25)", exact: true }).locator("mfrac")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test("the F05 worked variant survives stages and locale while independent practice uses a distinct item", async ({ page }) => {
  await page.goto("./?view=learn&lesson=mathematics.integration-function-graph-basic&stage=foundations");
  const worked = page.locator("[data-worked-task]");
  await expect(worked.locator(".function-graph svg")).toBeVisible();
  const taskId = await worked.getAttribute("data-worked-task");
  await expect(page.getByText("Dziedzina to dozwolone wartości x", { exact: false })).toBeVisible();
  for (const stage of ["intuition", "example"]) {
    await page.locator("#lesson-stage").selectOption(stage);
    await expect(worked).toHaveAttribute("data-worked-task", taskId!);
  }
  await page.getByRole("button", { name: "English", exact: true }).click();
  await expect(worked).toHaveAttribute("data-worked-task", taskId!);
  await page.locator("#lesson-stage").selectOption("independent");
  await expect(page.locator(".lesson-generated .function-graph svg")).toBeVisible();
  await expect(page.locator(".lesson-generated")).not.toHaveAttribute("data-task-id", taskId!);
  await expect(page.getByRole("button", { name: "Show full solution", exact: true })).toHaveCount(0);
});

test("author and reference lessons offer the mapped labs and clickable prerequisites", async ({ page }) => {
  await page.goto("./?view=learn&lesson=mathematics.beginner-functions&stage=intuition");
  await expect(page.locator(".mt-lab h2")).toHaveText("Funkcje i wykresy");
  await page.goto("./?view=learn&lesson=mathematics.integration-system-classification&stage=intuition");
  await expect(page.locator(".mt-lab h2")).toHaveText("Układy równań");
  await page.locator("#lesson-stage").selectOption("foundations");
  await page.getByText("Wymagania wstępne", { exact: true }).click();
  await page.locator(".lesson-runner details").getByRole("button", { name: /Równania/ }).click();
  await expect(page).toHaveURL(/lesson=mathematics.beginner-equations/);
});

test("the authored lesson keeps one example and requires a deliberate paper self-check", async ({ page }) => {
  await page.goto("./?view=learn&lesson=mathematics.first-numbers&stage=foundations");
  const example = page.locator("[data-worked-case]");
  const prompt = await example.innerText();
  for (const stage of ["intuition", "example"]) {
    await page.locator("#lesson-stage").selectOption(stage);
    await expect(example).toHaveText(prompt);
  }
  await page.locator("#lesson-stage").selectOption("independent");
  await expect(example).toHaveCount(0);
  const question = page.locator(".lesson-question").first();
  await expect(question.locator(".lesson-disclosure")).toHaveCount(0);
  await expect(question.getByRole("button", { name: /Pokaż/ })).toHaveCount(0);
  await question.getByRole("button", { name: "Sprawdź rozwiązanie z kartki" }).click();
  await expect(question.locator(".lesson-disclosure")).toBeVisible();
});

test("small secants, zero area, excluded endpoints and a removable hole stay legible", async ({ page }) => {
  await page.goto("./?view=lab");
  const lab = page.locator(".mt-lab");
  await page.getByRole("button", { name: "Pochodna i styczna", exact: true }).click();
  await lab.getByRole("combobox").selectOption("0.125");
  await expect(lab.locator(".mt-lab-secant-marker")).toBeVisible();
  await expect(lab.locator("dl")).toContainText("Δy");
  await page.getByRole("button", { name: "Całka i pole", exact: true }).click();
  await lab.getByRole("slider").focus();
  await page.keyboard.press("Home");
  const zeroRectangle = lab.locator(".mt-lab-zero-rectangle");
  await expect(zeroRectangle).toHaveCSS("stroke-width", "3px");
  expect(await zeroRectangle.evaluate(path => (path as SVGPathElement).getTotalLength())).toBeGreaterThan(0);
  await expect(lab.locator("dl")).toContainText("Suma≈ 0");
  await page.getByRole("button", { name: "Funkcje i wykresy", exact: true }).click();
  await lab.getByRole("combobox").selectOption("open");
  await expect(lab.locator(".mt-remaining-open")).toBeVisible();
  await expect(lab.locator("dl")).toContainText("(−2; 2]");
  await page.getByRole("button", { name: "Granice funkcji i ciągłość", exact: true }).click();
  await expect(lab.locator(".mt-remaining-open")).toHaveCount(1);
  await expect(lab.locator("dl")).toContainText("Nieciągłość usuwalna");
  await page.getByRole("button", { name: "Funkcje dwóch zmiennych i ekstrema", exact: true }).click();
  await expect(lab.locator(".mt-remaining-slices figure")).toHaveCount(2);
});
