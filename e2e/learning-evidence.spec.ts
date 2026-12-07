import { expect, test, type Page } from "@playwright/test";
import type { Snapshot } from "../src/learning/evidence/model";

const lesson = "./?view=learn&lesson=mathematics.first-sequence-limit&stage=independent";
const skill = "mathematics.finite-rational-limit";

test.use({ timezoneId: "Europe/Warsaw" });

async function read(page: Page) {
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const open = indexedDB.open("math-tutor-learning-evidence");
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    try {
      return await new Promise<Snapshot>(resolve => {
        const get = db.transaction("meta").objectStore("meta").get("state");
        get.onsuccess = () => resolve(get.result);
      });
    } finally { db.close(); }
  });
}

async function submit(page: Page, answer: string) {
  await page.locator("#lesson-answer").selectOption("finite");
  await page.locator("#lesson-limit-value").fill(answer);
  await page.locator(".lesson-generated button[type=submit]").click();
}

test("two tabs reserve distinct variants, save once and keep versioned evidence across reload", async ({ page, context }) => {
  const other = await context.newPage();
  const fixed = new Date("2026-12-07T12:00:00Z");
  await Promise.all([page.clock.setFixedTime(fixed), other.clock.setFixedTime(fixed)]);
  await page.goto(lesson);
  const original = page.locator(".lesson-prompt");
  await expect(original).toBeVisible();
  await other.goto(lesson);
  await expect(other.locator(".lesson-prompt")).toBeVisible();
  const question = await original.textContent();
  expect(await other.locator(".lesson-prompt").textContent()).not.toBe(question);
  await submit(page, "10/6");
  await expect(page.locator("#lesson-feedback")).toContainText("Poprawny");
  await page.locator(".lesson-generated button[type=submit]").click();
  await expect.poll(async () => (await read(other)).skills[skill]?.independent).toBe(1);
  await page.reload();
  await expect(page.locator(".lesson-prompt")).not.toHaveText(question!);
  await expect.poll(async () => (await read(page)).skills[skill]?.independent).toBe(1);
  expect(await page.evaluate(() => [localStorage.getItem("math-tutor.progress.v1"), localStorage.getItem("math-tutor.exam-history.v1")]))
    .toEqual([null, null]);
});

test("qualified calendar review survives reload and uses the existing grader with a closed method rubric", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.clock.setFixedTime(new Date("2026-12-07T12:00:00Z"));
  await page.goto(lesson);
  await submit(page, "5/3");
  await expect(page.locator("#lesson-feedback")).toContainText("Poprawny");
  await page.goto("./?view=review");
  await expect(page.locator("time")).toHaveText("2026-12-08");
  await expect(page.getByRole("button", { name: "Rozpocznij powtórkę" })).toHaveCount(0);
  await page.clock.setFixedTime(new Date("2026-12-12T12:00:00Z"));
  await page.reload();
  await expect(page.getByText("Zaległa", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Rozpocznij powtórkę" }).click();
  await page.getByRole("radio", { name: /Dzielę licznik/ }).check();
  await submit(page, "-11/2");
  await expect(page.locator("#lesson-feedback")).toContainText("Poprawny");
  await page.getByRole("button", { name: "Wróć do kolejki" }).click();
  await expect(page.locator("time")).toHaveText("2026-12-13");
  await expect(page.getByText("Ukończone powtórki 1/4")).toBeVisible();
  await page.getByRole("button", { name: "English", exact: true }).click();
  await expect(page.getByText("Completed reviews 1/4")).toBeVisible();
  await page.reload();
  await expect(page.locator("time")).toHaveText("2026-12-13");
});

test("failure opening IndexedDB leaves evidence unavailable and theory usable", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(IDBFactory.prototype, "open", { value() { throw new DOMException("Test denied", "SecurityError"); } });
  });
  await page.goto(lesson);
  await expect(page.getByText("Zapis nauki niedostępny.", { exact: true })).toBeVisible();
  await expect(page.locator(".lesson-generated")).toHaveCount(0);
  await page.locator("#lesson-stage").selectOption("foundations");
  await expect(page.getByText("Częsty błąd", { exact: true })).toBeVisible();
});

test("matrix lessons show related coverage without graded claims", async ({ page }) => {
  await page.goto("./?view=learn&lesson=mathematics.matrix-path-inverse-adjugate&stage=independent");
  await expect(page.getByText("Powiązane ćwiczenie.", { exact: false })).toBeVisible();
  await expect(page.locator(".lesson-prompt")).toBeVisible();
  await expect(page.locator(".lesson-generated")).toHaveCount(0);
});

test("an aborted save keeps the earlier projection and never presents the result as durable", async ({ page }) => {
  await page.goto(lesson);
  await expect(page.locator(".lesson-prompt")).toBeVisible();
  expect((await read(page)).skills[skill]).toBeUndefined();
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function(value: unknown, key?: IDBValidKey) {
      if (this.name === "meta" && key === "state") throw new DOMException("Test quota", "QuotaExceededError");
      return put.call(this, value, key);
    };
  });
  await submit(page, "5/3");
  await expect(page.getByText("Nie zapisano postępu.", { exact: true })).toBeVisible();
  expect((await read(page)).skills[skill]).toBeUndefined();
  await page.reload();
  await expect(page.locator(".lesson-prompt")).toBeVisible();
  expect((await read(page)).skills[skill]).toBeUndefined();
});

for (const width of [320, 375, 390, 430, 768, 1280, 1920]) {
  test(`matrix variant reflows and preserves its prompt on language change at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.goto("./?view=learn&lesson=mathematics.matrix-path-add-subtract&stage=guided");
    const prompt = page.locator(".lesson-prompt");
    await expect(prompt).toBeVisible();
    await expect(page.locator("#studio-title")).toBeFocused();
    const before = Object.values((await read(page)).attempts)[0].target;
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.getByRole("button", { name: "English", exact: true }).click();
    await expect(page.locator("#studio-title")).toHaveText("Addition and subtraction");
    expect(Object.values((await read(page)).attempts)[0].target).toEqual(before);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test("explicit reset changes the epoch and rejects an open attempt in another tab", async ({ page, context }) => {
  const other = await context.newPage();
  await page.goto(lesson);
  await expect(page.locator(".lesson-prompt")).toBeVisible();
  const before = await read(page);
  await other.goto("./?view=review");
  await other.evaluate(() => localStorage.setItem("math-tutor.progress.v1", "[]"));
  other.once("dialog", dialog => dialog.accept());
  await other.getByRole("button", { name: "Usuń dowody nauki" }).click();
  await expect.poll(async () => (await read(other)).epoch).not.toBe(before.epoch);
  await submit(page, "5/3");
  await expect(page.getByText("Nie zapisano postępu.", { exact: true })).toBeVisible();
  expect((await read(other)).skills[skill]).toBeUndefined();
  expect(await other.evaluate(() => localStorage.getItem("math-tutor.progress.v1"))).toBe("[]");
});
