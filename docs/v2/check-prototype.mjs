// Run from the repository root with the Vite dev server running.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";

const url =
  process.env.PROTOTYPE_URL ||
  "http://127.0.0.1:4317/math-tutor-app/prototypes/v2/";
const browser = await chromium.launch({
  chromiumSandbox: true,
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
});
const widths = [320, 375, 390, 430, 768, 1280, 1920];
const routes = [
  "home",
  "catalog",
  "path",
  ...Array.from({ length: 6 }, (_, i) => "lesson/" + i),
  "lab/0",
  "lab/1",
  "lab/2",
  "progress",
  "review",
  "exam",
];
const errors = [];
const captures = new Map([
  ["1280/pl/home", "overview-desktop"],
  ["375/pl/home", "overview-mobile"],
  ["390/en/lesson/2", "example-mobile-en"],
  ["768/pl/lab/1", "tangent-tablet"],
  ["1280/en/lab/2", "area-desktop-en"],
  ["430/pl/progress", "progress-mobile"],
]);
function luminance(rgb) {
  const [r, g, b] = rgb
    .match(/[\d.]+/g)
    .slice(0, 3)
    .map((n) => Number(n) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function ratio(a, b) {
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + 0.05) / (values[1] + 0.05);
}
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(url);
  await page.locator("h1").waitFor();
  async function go(route) {
    await page.evaluate((r) => {
      location.hash = r;
    }, route);
    // Let hashchange, the React commit and focus effects finish.
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    );
    await page.locator("h1").waitFor();
  }
  let minimumText = Infinity;
  for (const lang of ["pl", "en"]) {
    if (lang === "en")
      await page.getByRole("button", { name: "Switch to English" }).click();
    assert.equal(await page.locator("html").getAttribute("lang"), lang);
    for (const width of widths) {
      await page.setViewportSize({ width, height: width >= 1280 ? 900 : 844 });
      for (const route of routes) {
        await go(route);
        const audit = await page.evaluate(() => {
          const textColors = [];
          const walker = document.createTreeWalker(
            document.querySelector(".studio"),
            NodeFilter.SHOW_TEXT,
          );
          while (walker.nextNode()) {
            const node = walker.currentNode,
              el = node.parentElement;
            if (
              !node.textContent.trim() ||
              !el?.checkVisibility() ||
              el.closest("svg,math") ||
              !el.getClientRects().length
            )
              continue;
            const range = document.createRange();
            range.selectNode(node);
            if (!range.getBoundingClientRect().width) continue;
            let bg = "rgb(255,255,255)";
            for (let parent = el; parent; parent = parent.parentElement) {
              const value = getComputedStyle(parent).backgroundColor;
              if (value !== "rgba(0, 0, 0, 0)" && value !== "transparent") {
                bg = value;
                break;
              }
            }
            textColors.push([getComputedStyle(el).color, bg]);
          }
          return {
            width: document.documentElement.scrollWidth,
            textColors,
            motion: getComputedStyle(document.querySelector(".view"))
              .animationName,
            mathFits: [...document.querySelectorAll("math")].every(
              (m) => m.getBoundingClientRect().right <= innerWidth,
            ),
            heading: document.querySelector("h1").textContent,
          };
        });
        assert.ok(
          audit.width <= width,
          route + " at " + width + " scrolls horizontally to " + audit.width,
        );
        assert.ok(audit.mathFits && audit.heading);
        assert.equal(audit.motion, "none");
        assert.ok(
          await page.evaluate(() => {
            document
              .querySelector(".pagefoot")
              .scrollIntoView({ block: "end" });
            const rect = document
              .querySelector(".pagefoot")
              .getBoundingClientRect();
            window.scrollTo(0, 0);
            return rect.bottom <= innerHeight + 1 && rect.top >= 0;
          }),
          route + " footer unreachable",
        );
        for (const [color, bg] of audit.textColors)
          minimumText = Math.min(minimumText, ratio(color, bg));
        const shot = captures.get(width + "/" + lang + "/" + route);
        if (shot && process.env.CAPTURE === "1")
          await page.screenshot({
            path: fileURLToPath(
              new URL("./screenshots/" + shot + ".png", import.meta.url),
            ),
            fullPage: true,
          });
      }
      console.log(lang, width, routes.length, "routes");
    }
  }
  assert.ok(minimumText >= 4.5, "minimum text contrast " + minimumText);
  console.log("Minimum rendered text contrast", minimumText.toFixed(2));
  await page.setViewportSize({ width: 375, height: 844 });
  await go("home");
  const menu = page.getByRole("button", { name: "Menu", exact: true });
  await menu.focus();
  await page.keyboard.press("Enter");
  assert.equal(await menu.getAttribute("aria-expanded"), "true");
  await page.keyboard.press("Tab");
  assert.equal(
    await page.evaluate(() => document.activeElement.getAttribute("href")),
    "#home",
  );
  assert.equal(
    await page.evaluate(
      () => getComputedStyle(document.activeElement).outlineStyle,
    ),
    "solid",
  );
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await page.getByRole("heading", { name: "Sequence limits path" }).waitFor();
  await go("lesson/3");
  const wrong = page.getByRole("button", { name: "Substitute n = 1" });
  await wrong.focus();
  await page.keyboard.press("Space");
  assert.match(
    await page.getByRole("status").first().innerText(),
    /first term/,
  );
  await page
    .getByRole("button", { name: "Divide top and bottom by n" })
    .click();
  await page.locator("form input").fill("6/2");
  await page.keyboard.press("Enter");
  assert.match(
    await page.locator("form [role=status]").innerText(),
    /limit is 3/,
  );
  await page.getByRole("button", { name: "Focus mode" }).click();
  assert.equal(await page.locator("aside").count(), 0);
  await page.getByRole("button", { name: "Exit focus" }).click();
  await go("lesson/4");
  const check = page.getByRole("button", { name: "Check answer" });
  await check.click();
  assert.match(await page.getByRole("status").innerText(), /Enter a number/);
  // variant 15 yields (4n-2)/(2n+2), independently verified by dividing by n.
  for (const [entry, feedback] of [
    ["1/0", "Enter a number"],
    ["0", "Check the coefficients"],
    ["12/6", "Correct"],
  ]) {
    await page.locator("form input").fill(entry);
    await check.click();
    assert.ok((await page.getByRole("status").innerText()).includes(feedback));
  }
  await page.getByRole("button", { name: "Another variant" }).click();
  // variant 16 yields (5n-1)/(3n+1).
  await page.locator("form input").fill("10/6");
  await check.click();
  await page.getByRole("button", { name: "Show solution" }).click();
  assert.match(await page.locator(".working").innerText(), /5\/3/);
  await go("progress");
  assert.deepEqual(await page.locator("dd").allTextContents(), ["1", "1"]);
  await go("review");
  assert.match(await page.locator(".sheet small").innerText(), /This session/);
  assert.equal(await page.locator(".working li strong").count(), 4);
  for (const [kind, value, expected] of [
    [0, 16, "2.0625"],
    [1, -2, "Slope = -4"],
    [2, 16, "Sum = 1.875"],
  ]) {
    await go("lab/" + kind);
    const slider = page.getByRole("slider");
    await slider.focus();
    await page.keyboard.press(kind === 1 ? "Home" : "End");
    assert.equal(Number(await slider.inputValue()), value);
    assert.ok((await page.locator("output").innerText()).includes(expected));
  }
  await go("catalog");
  await page.getByRole("button", { name: "Statistics & Probability" }).click();
  await page.locator("summary").first().click();
  assert.match(
    await page.locator("details[open]").innerText(),
    /Arithmetic mean/i,
  );
  await page.reload();
  await go("home");
  assert.equal(
    await page.locator(".hero .primary").getAttribute("href"),
    "#lesson/4",
  );
  assert.deepEqual(await page.evaluate(() => Object.keys(localStorage)), [
    "mt-v2.prototype.bookmark.v1",
  ]);
  assert.deepEqual(errors, []);
  console.log(
    "Keyboard, grading, guided learning, bookmark, storage isolation and three lab endpoints verified.",
  );
} finally {
  await browser.close();
}
