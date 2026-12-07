# Verification record and repeatable checks

The comparison base is `d8b8be61774450cb0d3b3f49ceca74f7b7ef838a`. Run from the repository root with Node 24, npm ci and the lockfile. Existing CI is configured to run Vitest, tsc/Vite, browser regression, the full Playwright suite and production-preview batches B–G. The authoritative exact-head outcome is the CI check attached to the draft PR.

## Discovery checks performed

| Check | Observation |
| --- | --- |
| Dependency installation and production build | npm ci and npm run build completed. Vite emitted its existing large-chunk advisory. A clean checkout of the base was also built. diff -qr between its dist and the final candidate dist returned exit 0 with no differences. |
| Baseline Vitest | First local run 3,591/3,592, with the historical 5,229-task fixture test exceeding its built-in 5 s under CPU contention. A one-worker full rerun reproduced the timeout. No fixture, assertion or timeout was changed. |
| Production browser regression | The first attempt failed at browser launch in the command sandbox. Retried with system Chromium, chromiumSandbox enabled and the original config. See the draft checks for final suite and batch results. |
| Reference browser suite | All original test assertions completed at 1280×800, 390×844 and 360×800. The read-only reference was served as a local HTTP copy. The harness selected installed Chromium and HTTP in place of its packaged browser/file URL. |
| Prototype route sweep | 15 routes × both languages × 320/375/390/430/768/1280/1920 px. Includes all six lesson stages, all three labs, home, catalogue, path, review, exams and progress. Tested Chromium viewport emulation. |
| Layout and accessibility | Checked document width, footer scroll reachability and MathML bounds, keyboard menu navigation, focus ring, guided controls, native range Home/End, focus-mode exit and reduced-motion computed style. Minimum measured visible HTML text contrast 5.49:1. Numeric text and explanatory disclosures accompany each plot. |
| Mathematics and evidence | Compared generated ratios at variants 15 and 16 with independent leading-coefficient ratios 4/2 and 5/3. Checked equivalent fractions, zero denominator, empty input, wrong answer, corrected response, new variant and a solution reveal. Confirmed one supported and one independent result. |
| Demo controls | n=16 gives 2.0625. The tangent at −2 has slope −4. Sixteen left rectangles give 1.875 vs area 2. Derivations and domains are in LEARNING_MODEL.md. |
| Language and isolation | Verified document language and navigation in PL/EN and reloaded the last-stage bookmark. Only mt-v2.prototype.bookmark.v1 was written to localStorage in the test context. |
| Visual review | Inspected actual mobile and desktop captures. Fixed a page-sized focus outline, missing arrow glyphs and small mobile chart labels. Reran the viewport sweep and recaptured the gallery. |

These observations do not cover a physical iPhone, Safari, a screen reader session or measured student learning. A contrast sweep of visible HTML text does not certify every graphical state or the entire product. An unavailable local browser run cannot establish a product failure.

## Run the prototype

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 4317 --strictPort
```

Open `http://127.0.0.1:4317/math-tutor-app/prototypes/v2/`. Run the following in a second shell. Set PLAYWRIGHT_CHROMIUM_EXECUTABLE to a sandbox-capable system Chromium if using a system installation. CAPTURE=1 refreshes the committed images. Omit it for read-only screenshot verification runs.

```sh
PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/chromium CAPTURE=1 node docs/v2/check-prototype.mjs
```

For baseline checks run `npm test`, `npm run build` and `npm run test:e2e`. Do not relax timeouts, alter baseline hashes or claim a green suite from a subset. For release testing, add physical-device navigation, assistive technology, restored legacy records, two-tab writes, dates around DST and an observed beginner transfer task.

[Desktop home](screenshots/overview-desktop.png) · [Mobile home](screenshots/overview-mobile.png) · [Worked example, EN](screenshots/example-mobile-en.png) · [Tangent on tablet](screenshots/tangent-tablet.png) · [Area, EN](screenshots/area-desktop-en.png) · [Mobile progress](screenshots/progress-mobile.png)

MT-V2-002 adds the [registry validation and inventory suite](../../src/learning/registry.test.ts). See the [stacked review instructions](LESSON_SKILL_REGISTRY.md#stacked-review) for the full CI trigger.

## Production shell verification (MT-V2-003)

The [Studio browser tests](../../e2e/studio-navigation.spec.ts) cover both languages at 320, 375, 390, 430, 768, 1280 and 1920 px. They exercise keyboard focus, readable foreground colors, reduced motion, route normalization, reload and bookmark restoration. They also verify that a hidden practice workspace keeps its draft and active session and that browser Back and Forward cannot exit an active exam. The existing suites exercise the native unload warning and task replacement confirmations.

To regenerate the [production shell captures](screenshots/navigation/) locally, run `MT_STUDIO_CAPTURE=1 npx playwright test e2e/studio-navigation.spec.ts` with a sandbox-capable Chromium. The stack branch push triggers the same full Vitest, build, Playwright and Batch B–G CI configuration.

## MT-V2-005 integration evidence

- Run `node docs/v2/education/check-content.mjs` for bilingual structure, authored answer keys and exact mathematical witnesses. The Vitest runner independently checks one question per lesson, all generated exercise bindings and the models behind the three labs.
- Run `npx playwright test e2e/lesson-runner.spec.ts e2e/studio-navigation.spec.ts` for lesson stages, feedback, language changes, lab controls, keyboard focus, reflow, response protection and exam navigation. Set `MT_LESSON_CAPTURE=1` to replace the integrated browser captures under `docs/v2/screenshots/integration/`.
- Full verification includes Vitest, production build, Playwright and production-preview acceptance for Batch B–G. Use the CI run for the specific HEAD when reporting results.
