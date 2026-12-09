import { expect, test, type Page } from "@playwright/test";
import { formatRational } from "../src/answers";
import { getAnswerSpec } from "../src/exercises";
import { reviewVariants } from "../src/learning/evidence/reviewPolicy";
import type { Snapshot } from "../src/learning/evidence/model";

const skill = "mathematics.finite-rational-limit";
const database = "math-tutor-learning-evidence";

function readEvidence(page: Page) {
  return page.evaluate(name => new Promise<Snapshot>((resolve, reject) => {
    const request = indexedDB.open(name);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction("meta");
      const data = tx.objectStore("meta").get("state");
      tx.oncomplete = () => { db.close(); resolve(data.result); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  }), database);
}

async function openSequencePractice(page: Page) {
  await page.goto("./?view=practice");
  await page.getByRole("button", { name: "Matematyka na studia", exact: true }).click();
  await page.getByRole("button", { name: "Granice ciągów", exact: true }).click();
  await page.getByRole("button", { name: /Ilorazy wielomianów i redukcja/ }).click();
  await expect(page.locator(".question")).toHaveAttribute("data-template-id", "sequence-rational");
  return page.locator(".question").getAttribute("data-statement");
}

test("the native pilot credits a fresh numerical answer once across tabs and never starts review", async ({ page, context }) => {
  const other = await context.newPage();
  const clock = new Date("2026-12-07T12:00:00Z");
  await Promise.all([page.clock.setFixedTime(clock), other.clock.setFixedTime(clock)]);
  const question = await openSequencePractice(page);
  const task = reviewVariants().find(candidate => candidate.question === question);
  expect(task).toBeDefined();
  const answer = getAnswerSpec(task!);
  if (answer.kind !== "limit" || answer.value.kind !== "finite") throw new Error("Expected a finite pilot limit");
  const value = formatRational(answer.value.value);
  expect(await openSequencePractice(other)).toBe(question);
  for (const tab of [page, other]) {
    await tab.locator("#answer").selectOption("finite");
    await tab.locator("#limit-value").fill(value);
    await tab.getByRole("button", { name: "Sprawdź", exact: true }).click();
    await expect(tab.locator(".feedback")).toHaveClass("feedback correct");
  }
  await expect.poll(async () => (await readEvidence(other)).skills[skill]?.independent).toBe(1);
  expect((await readEvidence(page)).cycle).toBeUndefined();
  const lesson = await context.newPage();
  await lesson.clock.setFixedTime(clock);
  await lesson.goto("./?view=learn&lesson=mathematics.first-sequence-limit&stage=independent");
  await expect(lesson.locator(".lesson-generated")).toBeVisible();
  await expect(lesson.locator(".lesson-generated")).not.toHaveAttribute("data-task-id", task!.id);
});

test("exam reservation consumes known identities without recording answers or qualification", async ({ page }) => {
  await page.goto("./?view=exam");
  await page.getByRole("button", { name: "Rozpocznij sprawdzian" }).click();
  await expect(page.locator(".exam-work .question")).toBeVisible();
  const opened = await readEvidence(page);
  expect(Object.keys(opened.seen)).toHaveLength(5);
  expect(opened.attempts).toEqual({});
  await page.locator("#exam-answer").fill("3456");
  await page.getByRole("button", { name: "Oddaj sprawdzian" }).click();
  await page.getByRole("button", { name: "Potwierdź oddanie" }).click();
  await expect(page.locator(".exam-review > li")).toHaveCount(5);
  expect(await readEvidence(page)).toEqual(opened);
});

test("failed IndexedDB reserves offline exposure in the safety journal and reconciles it after recovery", async ({ page }) => {
  await page.addInitScript(() => {
    const open = IDBFactory.prototype.open;
    IDBFactory.prototype.open = function(name, version) {
      if (!sessionStorage.getItem("test:database-recovered")) throw new DOMException("Test denied", "SecurityError");
      return open.call(this, name, version);
    };
  });
  const clock = new Date("2026-12-07T12:00:00Z");
  await page.clock.setFixedTime(clock);
  const question = await openSequencePractice(page);
  await expect(page.getByText(/Zapis aktywności jest niedostępny/)).toBeVisible();
  await page.evaluate(() => sessionStorage.setItem("test:database-recovered", "1"));
  expect(await openSequencePractice(page)).toBe(question);
  const evidence = await readEvidence(page);
  expect(Object.values(evidence.attempts).at(-1)?.fresh).toBe(false);
  expect(evidence.skills).toEqual({});
  await expect.poll(() => page.evaluate(() => Object.keys(localStorage).filter(key => key.includes(".pending-exposure.v1:")))).toEqual([]);
});

test("paper-first keeps the v1 histories and existing IndexedDB activity through reload", async ({ page }) => {
  const completedAt = "2026-12-01T10:00:00.000Z";
  const progress = JSON.stringify({ version: 1, sessions: [{ id: "legacy-practice", category: "order", difficulty: "easy",
    completedAt, shown: 10, correct: 0, incorrect: 0, skipped: 10, solutionViewed: 0,
    entries: Array.from({ length: 10 }, () => ({ templateId: "order-add-product", outcome: "skipped" })),
  }] });
  const exams = JSON.stringify({ version: 1, reports: [{ id: "legacy-exam", categories: ["order"], difficulty: "easy",
    completedAt, total: 5, correct: 1, incorrect: 0, invalid: 0, skipped: 4, elapsedMs: 1200, minutes: 0, timedOut: false,
  }] });
  await page.goto("./docs/v2/acceptance/");
  const seed = page.getByRole("button", { name: "Create sample activity" });
  await expect(seed).toBeEnabled();
  await seed.click();
  await expect(page.getByRole("status")).toHaveText("Test records created. Review and Progress are ready.");
  const snapshot = await readEvidence(page);
  const metadata = { "math-tutor.progress.v1": progress, "math-tutor.exam-history.v1": exams };
  await page.evaluate(values => Object.entries(values).forEach(([key, value]) => localStorage.setItem(key, value)), metadata);
  await page.getByRole("link", { name: "Progress", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Postępy", exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: "Nauka", exact: true })).toContainText("Rozwiązane samodzielnie");
  await expect(page.getByRole("region", { name: "Historia sprawdzianów", exact: true })).toContainText("1 / 5");
  await page.reload();
  await expect(page.getByRole("region", { name: "Historia sprawdzianów", exact: true })).toContainText("1 / 5");
  expect(await readEvidence(page)).toEqual(snapshot);
  expect(await page.evaluate(keys => Object.fromEntries(keys.map(key => [key, localStorage.getItem(key)])), Object.keys(metadata))).toEqual(metadata);
});

for (const width of [320, 375, 390, 430, 768, 1280, 1920]) for (const en of [false, true]) {
  test(`paper-first math, Statistics and exam reflow ${width}px ${en ? "EN" : "PL"}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("./?view=practice");
    const button = (name: string) => page.getByRole("button", { name, exact: true });
    if (en) await button("English").click();
    await button(en ? "Fractions" : "Ułamki").click();
    await page.getByRole("button", { name: en ? /Adding fractions/ : /Dodawanie ułamków/ }).click();
    const math = page.locator(".practice .exercise-panel");
    await expect(math.locator("math mfrac").first()).toBeVisible();
    await expect(math.locator("#answer")).toBeFocused();
    await expect(math.locator(".scratchpad, canvas, textarea")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.getByRole("button", { name: en ? /Statistics & Probability/ : /Statystyka i prawdopodobieństwo/ }).click();
    const statistics = page.locator(".statistics-task-panel");
    await expect(statistics.locator(".paper-work")).toBeVisible();
    await expect(statistics.locator(".scratchpad, textarea")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.getByRole("button", { name: en ? /^Mathematics\b/ : /^Matematyka Dostępne/ }).click();
    await button(en ? "Exam" : "Sprawdzian").click();
    await button(en ? "Start exam" : "Rozpocznij sprawdzian").click();
    const exam = page.locator(".exam-work");
    await expect(exam.locator("#exam-question-title")).toBeFocused();
    await expect(exam.locator(".paper-work")).toBeVisible();
    await expect(exam.locator(".scratchpad, canvas, textarea")).toHaveCount(0);
    await expect(button(en ? "Exercises" : "Ćwiczenia")).toBeDisabled();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
