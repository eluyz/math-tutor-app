import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import type { BeginnerLesson } from "../src/learning/content/beginner";

const { lessons: beginnerLessons } = JSON.parse(readFileSync(new URL("../src/learning/content/beginner-path.json", import.meta.url), "utf8")) as { lessons: BeginnerLesson[] };

const lessonUrl = (id: string, stage: string) => `./?view=learn&lesson=${id}&stage=${stage}`;
const widths = [320, 375, 390, 430, 768, 1280, 1920];

for (const width of widths) for (const locale of ["pl", "en"] as const) {
  test(`paper and exact lesson layout ${width}px ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(lessonUrl("mathematics.beginner-fraction-operations", "independent"));
    if (locale === "en") await page.getByRole("button", { name: "English", exact: true }).click();
    const lesson = page.locator(".lesson-runner");
    const generated = lesson.locator(".lesson-generated");
    const answer = generated.locator("#lesson-answer");
    const check = generated.locator("button[type=submit]");
    await expect(lesson).toHaveCSS("animation-name", "none");
    await expect(generated.locator("math mfrac")).toHaveCount(2);
    await expect(check).toBeVisible();
    if (width === 375) {
      for (const locator of [generated.locator(".lesson-prompt"), answer, check]) {
        const box = await locator.boundingBox();
        expect(box!.y).toBeGreaterThanOrEqual(0);
        expect(box!.y + box!.height).toBeLessThanOrEqual(812);
      }
    }
    const contrast = await generated.evaluate(el => {
      const luminance = (color: string) => color.match(/\d+/g)!.slice(0, 3).map(Number)
        .map(n => n / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
        .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
      const ratio = (foreground: string, background: string) => {
        const fg = luminance(foreground);
        const bg = luminance(background);
        return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
      };
      const bg = getComputedStyle(el).backgroundColor;
      const submit = getComputedStyle(el.querySelector("button[type=submit]")!);
      return {
        label: ratio(getComputedStyle(el.querySelector("h3")!).color, bg),
        fieldBorder: ratio(getComputedStyle(el.querySelector("input")!).borderTopColor, bg),
        submitText: ratio(submit.color, submit.backgroundColor),
      };
    });
    expect(contrast.label).toBeGreaterThanOrEqual(4.5);
    expect(contrast.fieldBorder).toBeGreaterThanOrEqual(3);
    expect(contrast.submitText).toBeGreaterThanOrEqual(4.5);
    await answer.focus();
    await page.keyboard.press("Tab");
    await expect(check).toBeFocused();
    await expect(check).toHaveCSS("outline-style", "solid");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    if (process.env.MT_LESSON_CAPTURE && ((width === 375 && locale === "pl") || (width === 1280 && locale === "en"))) {
      await check.blur();
      await page.screenshot({ path: `docs/v2/screenshots/integration/exercise-${width}-${locale}.png` });
    }
  });
}

for (const offset of [0, 7, 14, 21]) test(`all stages of lessons ${offset + 1}–${Math.min(offset + 7, beginnerLessons.length)} are reachable`, async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("./?view=learn");
  await expect(page.locator(".studio-lessons button")).toHaveCount(112);
  for (const lesson of beginnerLessons.slice(offset, offset + 7)) {
    await page.locator(".studio-lessons").getByRole("button", { name: lesson.title.pl, exact: true }).click();
    await expect(page.locator("#studio-title")).toHaveText(lesson.title.pl);
    await expect(page.locator("#studio-title")).toBeFocused();
    for (const stage of lesson.stages) {
      await page.locator("#lesson-stage").selectOption(stage.id);
      await expect(page.locator("#lesson-stage")).toHaveValue(stage.id);
      await expect(page.locator(".lesson-disclosure, .lesson-working")).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
    }
    await page.locator(".lesson-heading").getByRole("button").click();
  }
});

test("paper solutions appear on request and create no progress record", async ({ page }) => {
  await page.goto("./?view=learn");
  await page.locator(".studio-lessons").getByRole("button", { name: "Liczby, zero i porównywanie" }).click();
  await page.locator("#lesson-stage").selectOption("guided");
  await expect(page.locator(".lesson-question input, .lesson-disclosure")).toHaveCount(0);
  await page.getByRole("button", { name: "Pokaż podpowiedź 1" }).click();
  await expect(page.locator(".lesson-question [role=status]")).toHaveCount(1);
  await page.getByRole("button", { name: "English", exact: true }).click();
  await expect(page.locator(".lesson-question")).toContainText("Paper self-check");
  await expect(page.locator(".lesson-question [role=status]")).toHaveCount(1);
  await page.getByRole("button", { name: "Show solution", exact: true }).click();
  await expect(page.locator(".lesson-disclosure")).toContainText("8 lies farther right than 5.");
  expect(await page.evaluate(() => localStorage.getItem("math-tutor.progress.v1"))).toBeNull();
});

test("exact grading and locale preserve the task, response, hints and stage", async ({ page }) => {
  await page.goto(lessonUrl("mathematics.first-sequence-limit", "independent"));
  const practice = page.locator(".lesson-generated");
  await practice.locator("button[type=submit]").click();
  await expect(practice.locator("fieldset")).toHaveAttribute("aria-invalid", "true");
  await practice.locator("#lesson-answer").selectOption("finite");
  const field = practice.locator("#lesson-limit-value");
  await field.fill("1/0");
  await practice.locator("button[type=submit]").click();
  await expect(practice.locator("#lesson-feedback")).not.toBeEmpty();
  await expect(practice.locator("fieldset")).toHaveAttribute("aria-invalid", "true");
  await field.fill("0");
  await practice.locator("button[type=submit]").click();
  await expect(practice.locator("#lesson-feedback")).toContainText("Wynik jest inny");
  await expect(practice.locator(".solution-panel ol")).toHaveCount(0);
  await field.fill("10/6");
  await practice.getByRole("button", { name: "Pokaż podpowiedź 1" }).click();
  const math = await practice.locator("math").allTextContents();
  await page.getByRole("button", { name: "English", exact: true }).click();
  await expect(field).toHaveValue("10/6");
  await expect(practice.locator("math")).toHaveText(math);
  await expect(page.locator("#lesson-stage")).toHaveValue("independent");
  await expect(practice.getByRole("button", { name: "Show hint 2" })).toBeVisible();
  await practice.locator("button[type=submit]").click();
  await expect(practice.locator("#lesson-feedback")).toHaveText("Correct answer.");
  await practice.getByRole("button", { name: "Show solution", exact: true }).click();
  await practice.getByRole("button", { name: "Show all steps", exact: true }).click();
  await expect(practice.locator(".solution-final math")).toHaveAttribute("aria-label", "5/3");
});

test("unsubmitted lesson response survives rejected navigation and bookmarks only the stage", async ({ page }) => {
  await page.goto("./?view=learn");
  await page.getByRole("button", { name: "Działania na ułamkach", exact: true }).click();
  await page.locator("#lesson-stage").selectOption("independent");
  await page.locator("#lesson-answer").fill("3/6");
  page.once("dialog", async dialog => {
    expect(dialog.type()).toBe("confirm");
    await dialog.dismiss();
  });
  await page.getByRole("button", { name: "Następny etap", exact: true }).click();
  await expect(page.locator("#lesson-answer")).toHaveValue("3/6");
  page.once("dialog", dialog => dialog.dismiss());
  await page.evaluate(() => history.back());
  await expect(page).toHaveURL(/stage=independent/);
  await expect(page.locator("#lesson-answer")).toHaveValue("3/6");
  await page.locator(".lesson-generated button[type=submit]").click();
  await page.locator(".brand").click();
  await page.getByRole("button", { name: "Kontynuuj naukę", exact: true }).click();
  await expect(page.locator("#lesson-stage")).toHaveValue("independent");
  await expect(page.locator("#lesson-answer")).toHaveValue("");
  const bookmark = await page.evaluate(() => JSON.parse(localStorage.getItem("math-tutor.studio-route.v1")!));
  expect(bookmark).toEqual({ subject: "mathematics", view: "learn", lesson: {
    lessonId: "mathematics.beginner-fraction-operations", stageId: "independent",
  } });
});

test("all three integrated labs support keyboard, analytic readings and PL/EN", async ({ page }) => {
  await page.goto("./?view=lab");
  const lab = page.locator(".mt-lab");
  const slider = lab.getByRole("slider");
  await slider.focus();
  await page.keyboard.press("End");
  await expect(lab.locator("dl").getByRole("math", { name: "1/120", exact: true }).locator("mfrac")).toBeVisible();
  await page.getByRole("button", { name: "Pochodna i styczna", exact: true }).click();
  await slider.focus();
  await page.keyboard.press("Home");
  await lab.getByRole("combobox").selectOption("-0.125");
  await expect(lab.locator("dl")).toContainText("-4,125");
  await page.getByRole("button", { name: "English", exact: true }).click();
  await expect(lab.getByRole("combobox")).toHaveValue("-0.125");
  await expect(lab.locator("dl")).toContainText("-4.125");
  await page.getByRole("button", { name: "Integral and area", exact: true }).click();
  await lab.getByRole("combobox").selectOption("right");
  await expect(lab.locator("dl")).toContainText("2.5");
  await lab.getByRole("combobox").selectOption("midpoint");
  await expect(lab.locator("dl")).toContainText("Sum≈ 2");
  if (process.env.MT_LESSON_CAPTURE) await page.screenshot({ path: "docs/v2/screenshots/integration/lab-integral-en.png", fullPage: true });
});
