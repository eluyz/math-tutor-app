import { expect, type Page } from "@playwright/test";
import { STUDIO_BOOKMARK_KEY, resolveStudioRoute } from "../../src/navigation/studioRoute";
import { HISTORY_KEY } from "../../src/progress/model";

/** Exclude the validated navigation bookmark from learner-data assertions. */
export async function learnerStorage(page: Page) {
  const { local, session } = await page.evaluate(() => ({
    local: Object.fromEntries(Object.entries(localStorage)),
    session: Object.fromEntries(Object.entries(sessionStorage)),
  }));
  const bookmark = local[STUDIO_BOOKMARK_KEY];
  if (bookmark !== undefined) {
    const route = JSON.parse(bookmark);
    expect(route).toEqual(resolveStudioRoute(route.subject, route.view));
    expect(route.view).not.toMatch(/^(home|exam)$/);
    delete local[STUDIO_BOOKMARK_KEY];
  }
  return { local, session };
}

export async function expectOnlyProgressStorage(page: Page) {
  const { local, session } = await learnerStorage(page);
  expect(Object.keys(session)).toEqual([]);
  expect(Object.keys(local).filter(key => key !== HISTORY_KEY)).toEqual([]);
  const raw = local[HISTORY_KEY];
  if (raw) {
    const data = JSON.parse(raw);
    expect(data.version).toBe(1);
    expect(data.sessions.length).toBeGreaterThan(0);
    expect(data.sessions.length).toBeLessThanOrEqual(200);
    expect(raw).not.toMatch(
      /"(?:answer|notes|strokes|locale|exerciseId|question|parameters)":/,
    );
  }
}
