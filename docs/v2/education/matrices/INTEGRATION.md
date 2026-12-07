# MT-V2-EDU-02 — Integration handoff

Base `30070b729ed623f7d10100e1619ea6662a5496bf`, dependent on Draft #353. The only implementation is authored content metadata and tests. The lesson runner, registry and public app are untouched.

## Format and why the extension is needed

`matrices-path.json` retains `beginner-path.json`'s outer version-1 fields, PL/EN pair structure, subject/content IDs, cross-content prerequisite IDs, six stage IDs and mastery proposal. It adds `contentMode: "reuse-first"`, per-lesson `practice` (stable family ID, subject, verified-in-source category, selected difficulty), `coverage` and per-stage `reference`. **This is an explicit reference-mode extension, not an assertion that the old static-question reader accepts it unchanged.** Do not add dummy questions, answer strings or invented IDs to satisfy an old shape. No new exercise bank, parser, generator or grading is introduced. Existing static-mode content remains unchanged.

`reference.source="lesson.practice"` is a declarative pointer to the lesson's ordered practice references. `parts` are semantic display requests, not JSON paths to raw objects. Resolve them through existing catalog/presenter/solution contracts. Map `solution.action/reason/steps/answer` to `solutionFor(localizeTask(task,locale))` (a Solution array); use existing task question, optional matrices or family-specific formatted mathematical display, `hint`, `nextHint`, `getAnswerSpec` and diagnostics. Missing optional `matrices` is normal for university questions embedding data; render using their current presenter, never reconstruct via string parsing. No new lab preset or lesson availability is inferred.

Use `isPracticeAvailable` and real `allTemplates` category/difficulty to resolve references before enabling. The existing `PracticeReference` carries subject/family/difficulty, not category; category is checked against catalog and supplied to the generator only. `registryLessonId` and `skillId` are proposed unique IDs, not currently registered. Cross-path prereqs use beginner content IDs; map through their actual `skillId` and preserve existing broad category/competency associations. Never rewrite stable task IDs, generated content keys, localStorage or exams.

## Six-stage use of existing mechanisms

| Stage | Reuse behavior |
|---|---|
| foundations | Read only new explanation when present; reuse action/reason from a selected worked variant. Typical-error section uses existing hint and nextHint; diagnosis only after a real attempt, with possible/unknown confidence. |
| intuition | Present same worked variant question/data without answer; ask learner to predict on paper. Use optional new prompt for a documented theory gap. |
| example | Reveal existing worked steps and final answer progressively; mark variant as seen, no mastery. If related-only, explicitly label the solution as the existing adjacent method (not a worked proof of a missing method). |
| guided | Select a distinct fresh generated task; use existing two hints, current answer fields and optional native step if available. Use existing feedback/solution after attempt, mark assistance. |
| independent | Select two distinct unseen content keys (at least one per selected narrow skill; rotate families rather than treating all as equivalent). Shared PL/EN UI prompt asks for method and applicability conditions on paper before submitting. No hints/solutions/answer display before attempt; show them only on request/after submission and record assistance. |
| retention | Fresh delayed item from same narrow skill; no prior help; follow existing evidence/review policy. |

For a task with method in the question, e.g. a planned-reduction determinant family, do not claim independent method choice. A future mixed runner may ask for a method before revealing the family label, while leaving the actual question and assessment unchanged. If a valid method cannot be assessed automatically, record it as unassessed/paper-reviewed; no automatic method mastery. If no unseen content key is available, mark practice as repeated or unavailable, never substitute another family/level silently and never grant independent credit.

`coverage.practiceScope` separates direct-candidate, supported-subset and related-only. All remain authored/not published. The 5 related-only lessons reference nearby practice but not dedicated assessment; 13 lessons total have explicit partial assessment (including mixed and method-choice). A correct final inverse/rank does not certify adjugate/minor method. Larger coupled, right-factor and scalar-only unknown matrix equation gaps need owner-reviewed existing-engine extensions only if independently confirmed at integration HEAD. Do not write a second solver. No automatic broad M01–M14 mastery.

Proposed criterion inherited from #353: two unseen first-attempt unaided solves, justified method and a fresh delayed unaided transfer; offsets 1/3/7/14 days remain proposed, not implemented here.

## Verification and release

- Standalone: `node docs/v2/education/matrices/check-content.mjs` (from repository root). Its pure validation and integer identity witnesses were executed in an isolated JS environment on GitHub-fetched content and index: 5,949 structural assertions (including all 76 competency-family associations); 48 independent mathematical witnesses; seven negative fixtures rejected. Final JSON and checker were fetched from the branch and pure functions rerun; Node CLI itself was not executed. Source declaration comparison also matched all 83 distinct family/difficulty combinations (64 family IDs); this is not a runtime-pool test. These are sample witnesses and a manual symbolic theory review, not universal proofs or independent human review.
- Runtime test: `npx vitest run src/learning/content/matrices-path.test.ts`; then `npm test`, `npm run build`, existing Playwright suites and B–G as appropriate. The added Vitest test resolves all references against actual family inventory, category, level, real variant pool, locale presenters, current solution/assessment contract. It is not executed in this session: repository checkout is unavailable due DNS. Existing registry and batch acceptance test sources were inspected; their prior success is not a new verification result. No CI changes.
- PM reviews reference-mode contract and resolves #353 before retargeting. The integrator must test actual lesson-runner reveal/assistance, repeated keys, locale state, narrow viewport and keyboard. Publish only after independent math/UX review and exact-head test pass. No merge or deploy authorized in this task.
