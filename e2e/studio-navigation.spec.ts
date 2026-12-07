import { expect, test } from "@playwright/test";

const widths = [320, 375, 390, 430, 768, 1280, 1920];

function contrast(foreground: string, background: string) {
  function luminance(color: string) {
    const channels = color.match(/[\d.]+/g)!.slice(0, 3).map(Number);
    return channels.map(channel => channel / 255)
      .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
      .reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index], 0);
  }
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + .05) / (values[1] + .05);
}

for (const width of widths) for (const locale of ["pl", "en"] as const) {
  test(`Studio shell, reflow, language and contrast ${width}px ${locale}`, async ({ page }) => {
    const en = locale === "en";
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    if (en) await page.getByRole("button", { name: "English", exact: true }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    const heading = page.locator("#studio-title");
    await expect(heading).toHaveText(en ? "Overview" : "Pulpit");
    await expect(page.locator("body")).not.toContainText(/własnym tempie|own pace|odkryj świat|your journey/i);
    const paragraph = page.locator(".studio-dashboard p").last();
    const [fg, bg] = await paragraph.evaluate(el => [
      getComputedStyle(el).color, getComputedStyle(document.documentElement).backgroundColor,
    ]);
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
    async function checkLayout() {
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    await checkLayout();
    if (process.env.MT_STUDIO_CAPTURE && ((width === 1280 && !en) || (width === 390 && en)))
      await page.screenshot({ path: `docs/v2/screenshots/navigation/home-${width}-${locale}.png` });
    const mode = page.locator(".view-navigation button");
    await expect(mode).toHaveCount(6);
    await mode.filter({ hasText: en ? "Learn from scratch" : "Nauka od zera" }).focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(page.locator(":focus")).toHaveCSS("outline-style", "solid");
    await page.keyboard.press("Enter");
    await expect(heading).toBeFocused();
    await expect(page.locator(".studio-panel")).toHaveCSS("animation-name", "none");
    await expect(page.locator(".studio-lessons button")).toHaveCount(112);
    await checkLayout();
    await page.locator('[data-mode="lab"]').click();
    const slider = page.getByRole("slider");
    await slider.focus();
    await page.keyboard.press("End");
    await expect(slider).toHaveValue("120");
    await expect(page.locator(".mt-lab-readings")).toContainText(en ? "2.008333" : "2,008333");
    await checkLayout();
    if (process.env.MT_STUDIO_CAPTURE && width === 1280 && !en)
      await page.screenshot({ path: "docs/v2/screenshots/navigation/lab-1280-pl.png", fullPage: true });
    await page.locator('[data-mode="review"]').click();
    await expect(page.locator(".studio-panel")).toContainText(en ? "No scheduled reviews" : "Brak zaplanowanych powtórek");
    await checkLayout();
  });
}

test("subject, mode, language and history restore the available route", async ({ page }) => {
  await page.goto("/");
  await page.locator('[data-mode="learn"]').click();
  await page.getByRole("button", { name: /Statystyka i prawdopodobieństwo/ }).click();
  await expect(page).toHaveURL(/view=learn.*subject=statistics/);
  await expect(page.locator('[data-mode="exam"]')).toBeDisabled();
  await page.getByRole("button", { name: "Katalog działów", exact: true }).click();
  await expect(page.locator(".studio-topics")).toContainText("Średnia arytmetyczna");
  await expect(page.locator(".studio-topics li").filter({ hasText: "Wykresy i interpretacja" }).locator("small")).toHaveText("Planowane");
  await page.goBack();
  await expect(page.locator("#studio-title")).toHaveText("Nauka od zera");
  await page.goForward();
  await expect(page.locator("#studio-title")).toHaveText("Katalog działów");
  await page.getByRole("button", { name: "English", exact: true }).click();
  await expect(page.locator("#studio-title")).toHaveText("Subject catalogue");
  await page.reload();
  await expect(page.locator("#studio-title")).toHaveText("Katalog działów");
  await page.locator(".brand").click();
  await page.getByRole("button", { name: "Kontynuuj naukę", exact: true }).click();
  await expect(page.locator("#studio-title")).toHaveText("Katalog działów");
  await page.goto("?subject=statistics&view=exam");
  await expect(page).toHaveURL(/view=practice/);
  await expect(page.locator("#statistics-title")).toBeVisible();
  await page.goto("?subject=unknown&view=unknown");
  await expect(page.locator(".studio-dashboard")).toBeVisible();
});

test("focus, modes and history preserve active session and the unsubmitted math answer", async ({ page }) => {
  await page.goto("/");
  await page.locator('[data-mode="practice"]').click();
  await page.getByRole("button", { name: "Rozpocznij sesję (10 zadań)", exact: true }).click();
  await page.locator("#answer").fill("11/7");
  await page.getByRole("button", { name: "Tryb skupienia" }).click();
  await expect(page.locator(".studio-navigation")).toBeHidden();
  await expect(page.locator("#answer")).toHaveValue("11/7");
  await page.getByRole("button", { name: "Zakończ skupienie" }).click();
  await expect(page.locator('[data-mode="exam"]')).toBeDisabled();
  await page.locator('[data-mode="lab"]').click();
  await page.goBack();
  await expect(page.locator("#answer")).toHaveValue("11/7");
  await expect(page.locator(".session-progress")).toBeVisible();
});

test("browser Back and Forward cannot leave an active exam", async ({ page }) => {
  await page.goto("/");
  await page.locator('[data-mode="exam"]').click();
  await page.locator('[data-mode="lab"]').click();
  await page.goBack();
  await page.getByRole("button", { name: "Rozpocznij sprawdzian" }).click();
  await page.locator("#exam-answer").fill("7");
  await page.goBack();
  await expect(page).toHaveURL(/view=exam/);
  await expect(page.locator("#exam-answer")).toHaveValue("7");
  await page.goForward();
  await expect(page).toHaveURL(/view=exam/);
  await expect(page.locator("#exam-answer")).toHaveValue("7");
  await page.getByRole("button", { name: "Oddaj sprawdzian" }).click();
  await page.getByRole("button", { name: "Potwierdź oddanie" }).click();
  await page.goForward();
  await expect(page).toHaveURL(/view=lab/);
});
