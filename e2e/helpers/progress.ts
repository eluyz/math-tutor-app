import { expect, type Page } from "@playwright/test";
import { STUDIO_BOOKMARK_KEY } from "../../src/navigation/studioBookmark";
import { stageIds } from "../../src/learning/contracts";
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
    expect(route).toEqual({
      subject: expect.stringMatching(/^(mathematics|statistics)$/),
      view: expect.stringMatching(/^(learn|practice|lab|review|progress|catalog)$/),
      ...(route.lesson ? { lesson: {
        lessonId: expect.stringMatching(/^mathematics\.[a-z-]+$/),
        stageId: expect.stringMatching(new RegExp(`^(${stageIds.join("|")})$`)),
      } } : {}),
    });
    if (route.lesson) expect([route.subject, route.view]).toEqual(["mathematics", "learn"]);
    delete local[STUDIO_BOOKMARK_KEY];
  }
  return { local, session };
}

export async function expectOnlyProgressStorage(page: Page) {
  // An unassessed prompt can render before IndexedDB reconciles its write-ahead identity.
  await expect.poll(async () => {
    const { local } = await learnerStorage(page);
    return Object.keys(local).filter(key => key !== HISTORY_KEY);
  }).toEqual([]);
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
