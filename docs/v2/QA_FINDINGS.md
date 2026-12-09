# MT-V2-INT-03 acceptance findings

The baseline is #358 at `e6bd2650577b4c9b777d47d2e7adf89cf6144364`. Reference sources are #359, #357 and #360. Browser acceptance uses Chromium with seven viewport widths. Command exit results and the exact-HEAD CI run in the draft PR are the source for execution status.

## Closed implementation findings

| Finding | Regression evidence | Closure |
| --- | --- | --- |
| EDU-QA-01 · Explanations in foundations and intuition | `referencePedagogy.test.ts` checks both languages, theory and worked reasoning for all 86 reference routes. The beginner content checker covers the 26 authored routes. F05 has a browser scenario. | The original authored explanations remain in place. Reference routes combine a conceptual introduction, a prediction or interpretation, and a reason from the existing localized solution. |
| EDU-QA-02 · One worked variant and a separate independent item | F05 browser scenario checks task identity across stages, locale change and the independent form. Vitest verifies a distinct content key in every reference path. The authored browser scenario checks the stable example across the first three stages. | One deterministic worked task spans the three teaching stages. The worked key is excluded from independent candidates. Authored paths carry the original worked prompt across the same stages and keep separate practice. |
| EDU-QA-03 · Protect an independent attempt | Full-solution browser scenario proves reveal is initially unavailable and that choosing guided study records assistance. The authored paper scenario checks deliberate comparison. Existing tests cover exact input, redraw, drafts and duplicate writes. | An explicit switch to guided study records help before exposing graded hints and solutions. Paper self-check requires an explicit comparison or switch to help and records no independent credit. A valid graded submission locks the earlier evidence. |
| EDU-QA-04 · Native F05 graph | F05 Playwright case checks the existing plotted figure in both the worked and independent tasks. | The practice and lesson views share native visuals, including graph, discontinuity, matrix and determinant renderers. |
| EDU-QA-05 · Result, help, method and transfer | Evidence and review Vitest tests plus two-tab and calendar browser scenarios. | Numeric results, assistance and verified review method remain distinct. Retention uses current practice. The review queue continues to apply its original policy and calendar gates. |
| EDU-QA-06 · Mixed practice scope | Manifest verification retains related and mixed entries. Evidence reducer accepts independent credit only from independent or approved review contexts. | Mixed lessons use ordinary practice with no new mastery or review eligibility. |
| EDU-P1 · Sequence, prerequisites, method and diagnostics | Manifest checker validates order and cycles. Method tests verify inverse right-hand-side shape and chain formula kind. The browser test opens a reference prerequisite. Existing matrix display and feedback regression cover native hints and diagnostics. | Substitution precedes elimination and rank precedes the inverse-system route. Definite integrals follow primitives and precede later definite methods. Case-specific structural checks narrow shared-family variants. The lesson runner uses existing matrix hint presentation and answer diagnoses. |
| LAB-QA-01–04 · IDs, intuition, Statistics and sharing | Nine-preset browser sweep and authored/reference lab links. Both imported browser harnesses and original lab test files are still executable. | Stable preset IDs, a typed selector, a native Statistics lab, and shared frame, slider and readings. Existing plots and exact engines keep their own geometry and math. |
| LAB-QA-05 · Boundary and reading clarity | Original lab math, #357 and #360 exhaustive tests, plus the small-secant/zero-area/endpoint/hole browser test. The browser sweep checks variance units. | Index 1–120 is explicit. Secant rise and endpoint markers, zero-height rectangles, signed determinants, out-of-frame intersections, open endpoints, removable holes, contours and aligned slices have labeled visual or numerical counterparts. Variance uses squared units. |
| UX refinement · Layout, language, resume and progress | Seven widths, mobile capture, formula/contrast assertions, history, locale and focus tests. | The compact lesson header, separate resume bookmark, direct catalogue, MathML display and real learning dashboard replace the earlier navigation and presentation gaps. |

## UAT scenarios

| Scenario | Automated verification |
| --- | --- |
| UAT-01 Dashboard | Mobile resume scenario preserves the last lesson and stage when the last visited view is a lab. |
| UAT-02 Learn | Authored stage sweep, F05 identity and display, prerequisite links, explicit assistance and exact checking. |
| UAT-03 Practice | Full Playwright practice suite, native Statistics paths and Batch B–G. |
| UAT-04 Labs | All nine in the integrated selector, two standalone browser harnesses, model oracles and boundary probes. |
| UAT-05 Reviews | Existing calendar, method, late completion and duplicate-write tests. |
| UAT-06 Exams | Existing exam lock, history navigation, scoring and data retention tests. |
| UAT-07 Progress | Assisted and independent results verified from real transactions, reload, multi-tab and reset guards, and separate histories. |

## Open items

| Item | Status | Remaining acceptance |
| --- | --- | --- |
| Physical phone | NOT VERIFIED | Safari/iOS and Android hardware checks. Chromium viewport emulation covers layout only. |
| Screen reader | NOT VERIFIED | Real assistive-technology announcement, mathematical speech and landmark checks. Automation covers accessibility roles, focus, contrast and controls. |
| Owner acceptance | NOT VERIFIED | PM walkthrough of UAT-01–07. |
| Full syllabus and method mastery | OPEN | Existing graded results do not certify every method or written proof. Shared and partially covered competencies retain their original scope, and only the validated linear-sequence pilot creates scheduled reviews. |
| Physical-device paper-first handoff | NOT VERIFIED | Owner rehearses finishing a live rollback session and starting a paper-first session on physical hardware. |

## Practice, exams and paper-first

| Scope | Acceptance and regression inventory |
| --- | --- |
| MT-V2-010 native evidence | `paper-first.spec.ts` verifies two tabs presenting the same task, native correct grading, one numerical credit, no review cycle, lesson freshness, exposure-only exams and storage recovery. Existing `learning-evidence.spec.ts` covers interrupted writes, stale epochs and due reviews. |
| MT-V2-010 interfaces | Shared task visuals and mathematical presentation, the native Statistics adapters at their supported topics/levels, and existing exam and session regression suites. New paper-first layout cases cover three modes at seven widths in PL/EN with keyboard focus and reduced motion. |
| MT-V2-011 rollback | Tests that operate the scratchpad now run under `@legacy-pad` in an isolated rollback job. This includes the scratchpad-order and scratchpad-solutions suites and the applicable cases in calculus-state, catalog-search, determinants, exam, five-levels, integrals, linear-algebra, local-progress, localization and night-navigation. They retain their assertions. The exam migration test now runs in both modes. |
| MT-V2-011 persisted data | The private development fixture seeds existing IndexedDB activity through the normal API. The migration test preserves v1 practice and exam histories byte-for-byte, and checks that progress remains readable after reload. The editor itself has no persistent records. |
| MT-V2-011 Gauss timeouts | At #361, four 30-second local scenarios each traversed three matrix shapes at two difficulties, plus duplicate scratchpad Undo/Redo checks. They stopped at different steps under concurrent load. All passed isolated with longer limits and #361's remote CI passed at the original limits. Now 12 cases cover the same shapes, both levels, two widths and both languages, with a stricter check of every coefficient across language changes. The active-workflow cases use the normal timeout and no retries. Scratchpad Undo/Redo remains checked by the rollback suites. The initial local split run passed all 12 at the normal limit, with cases taking 5.8–10.5 seconds. |
| Mathematical presentation | Bilingual calculator-step assertions verify the exact native math source while browser assertions verify visible fraction bars and reflow. Existing verification of grading and known equivalent results remains in place. |

Paper-first solution tests keep the original reveal, keyboard and session-scoring assertions. Only rollback-tagged cases open the editor during setup. The Sarrus test compares the final MathML accessible label with the independently calculated determinant. Local-storage privacy checks wait for the identity marker to reconcile before checking the original key allowlist.

UAT-01–07 keep their automated coverage above. The exact-HEAD run linked from the Draft PR is the execution record. The owner-facing examination uses [the private pilot instructions](PILOT_ACCEPTANCE.md).

## MT-V2-012-FIX-01 · mathematical notation

| Finding | Coverage and closure evidence |
| --- | --- |
| P0 · Compact serialization in lessons and mixed text | Compared the typed matrix, determinant and system paths on `main` at `d8b8be61774450cb0d3b3f49ceca74f7b7ef838a` with the pilot baseline `e883de74243eebe0eebb984d70d3b60b4a19c3ee`. The latter fell back to text when a mixed prose fragment, comma-separated nested matrix, or equation system bypassed the typed visuals. The shared renderer now handles those expressions and keeps the existing typed displays, including determinant cells containing radicals. |
| Structural and grouping coverage | `MathNotation.test.ts` checks MathML children, matrix sizes 2×2–5×5, determinant fences, system and transformation alignment, piecewise branches, fraction and radical grouping, limit operator scope, integral/sum bounds, scripts and intervals. `notationCoverage.test.ts` checks one generated variant per supported family/level combination in both languages (266 families, 857 combinations), including 41,848 prompts, hints and solution fragments. It also checks 4,143 stage and concept-guide fields across all 112 lesson routes and renders the six Statistics topics and nine labs in both languages. |
| Visual and narrow-screen evidence | The Chromium regression checks rendered table rows and enclosing strokes, stacked fraction geometry, the reach of a common system brace, fallback absence and document overflow. A browser run with Liberation fonts alone exercises the brace when the usual math fonts are unavailable. The Sarrus regression checks that three products remain on separate lines in each diagonal direction. The F05 regression checks that long unions of intervals stay within the mobile solution panel. The integrated lab sweep verifies all nine models at seven widths, including displayed fractions and the Hessian matrix. The comparison gallery uses the same production components on both revisions. [Desktop PL before](screenshots/notation/before-pl.png) · [Desktop PL after](screenshots/notation/after-pl.png) · [Mobile EN before](screenshots/notation/before-en.png) · [Mobile EN after](screenshots/notation/after-en.png) · [App desktop PL](screenshots/notation/lesson-pl-1280.png) · [App mobile PL](screenshots/notation/lesson-pl-375.png) · [App desktop EN](screenshots/notation/lesson-en-1280.png) · [App mobile EN](screenshots/notation/lesson-en-375.png) |
| Exact-HEAD CI job limit | Run 48023770525 reached the 60-minute job limit in Batch G after unit tests, the build, Playwright and Batches B–F passed. The same workflow now runs production Batches B–G in an independent job, with all suites and artifacts retained. |
| Physical iPhone and owner re-acceptance | NOT VERIFIED for this fix. Repeat the notation check using the updated [private pilot instructions](PILOT_ACCEPTANCE.md). The workflow on the PR head records automated regression independently. |
