# MT-V2-EDU-ALL — existing content integration

Current implementation and runtime counts are recorded in [INT-03 implementation against #358](#int-03-implementation-against-358). Sections 1–6 retain the reference-map handoff from #359, including its original open gates.

**Base:** integrated Draft #355 at `78d729cfbc1ddc3330f347ca2968128756100f18`.  
**Scope:** reference map, integration plan and checks only. No lesson runner, registry, navigation, generator, answer engine, localization, CSS, CI, existing path or deployment is changed.

## 1. Decision: one catalog, one identity, multiple learning routes

The source of truth for mathematics is `allTemplates` / `taskPool` in `src/generators.ts`; the source of truth for competency associations is `src/competencyIndex.ts`. For statistics the source is `src/statistics/curriculum.ts`, its native task adapters and presentation functions. Do not copy exercises, explanations, solutions, hints, correct answers, variants or scoring logic into an educational JSON file.

The single declarative handoff is [existing-content-integration.json](../../../../src/learning/content/existing-content-integration.json). It maps the entire known inventory by stable family ID. It is not a second catalog or a published registry.

| Inventory | Count | Evidence / limit |
|---|---:|---|
| Math family IDs mapped | 266 | 221 distinct indexed IDs + 45 additional IDs from catalog declarations; matches documented count; exact runtime equality still a gate |
| Competencies mapped | 64/64 | All 257 actual index associations have at least one route |
| Index bounded / partial | 14 / 50 | Preserved from source; never promoted by mapping |
| Reported deterministic variants | 20,157 | Existing README count, not newly recounted |
| Mathematics routes | 112 | 26 beginner references + 34 matrix references + 52 proposed route descriptors; no new authored course |
| Direct family-route references | 291 | Same 266 families; 19 shared families have a single canonical navigation owner |
| Statistics topics | 16 | 6 actual lesson bindings at Easy/Medium/Hard; 10 unbound/planned |

The 45 unindexed IDs are explicitly listed in the manifest, not hidden under a generic category fallback. Sources include legacy generators and `education/algebra.ts`, `education/matrixLessons.ts`, `university/systems.ts`, `functions.ts`, `functionLimits.ts`, `infinityRootConjugation.ts`, `derivatives.ts`, `derivativeFollowup.ts`, `fractionalPowerDerivatives.ts`, `higherRootDerivatives.ts`, and `interiorImproper.ts`. The catalog composition, university presenter dispatch, existing localization and solution contracts, native statistics presentation and existing registry tests were also reviewed. The historical discovery inventory already reported a runtime join with zero unresolved competency family IDs; it is not represented as a fresh run here.

### Reuse of the three PRs

| PR | How reused |
|---|---|
| #353 | Original 26-lesson prerequisite/course work. Keep content IDs and true foundations; use integrated #355 revision rather than copying the old JSON. |
| #355 | Actual base: runner, existing 26 lesson definitions, `lessonPractice.ts` reviewed single-task bindings, native answer fields and three existing lab preset IDs. The integrated beginner JSON blob differs from #353; manifest pins the actual integrated blob. |
| #356 | Reference-mode lesson contract, 34 existing matrix/determinant route IDs, original prerequisites, direct family/level references, prior REUSE/EXTEND/NEW review and related-only gaps. The artifact is on a separate draft branch, not in this base. Resolve that dependency explicitly, after PM approval; do not copy it into this PR. |

No new systems-path or additional per-subject content bank is required. Any earlier unfinished EDU-03 work must be reconciled by PM rather than merged automatically.

## 2. Curriculum order and complete inventory

| Recommended route block | Existing categories / competence scope | Essential prerequisite progression |
|---|---|---|
| Foundations | order 3, signed 3, fractions 3, algebra 9, equations 4, quadratics 6 | Existing beginner number sense, arithmetic, signs, grouping, fractions, powers/roots, symbols, brackets, equations; quadratic methods use existing families |
| Matrices and determinants | matrices 45, determinants 16; M01–M14 | Existing #356 DAG: reading and compatibility → operations → determinants → inverse and rank → equations |
| Linear systems | systems 33; U01–U08 | Equation equality → substitution/elimination → matrix notation → Cramer/Gauss → computed ranks → canonical free parameters and rectangular systems. Reuse M14 rank bridge and medium one-column inverse application |
| Sequences | sequence-limits 14; C01–C06 | Existing beginner course: notation, bounds, limit meaning, rational/radical, conjugation, exponential and Euler methods; no new sequence course |
| Functions | functions 36; F01–F07 | Input/domain → linear/quadratic graphs → combined domain conditions and absolute value → graph properties → composition/inverse and exp/log |
| Function limits | function-limits 25 (also houses some advanced D/W families); G01–G08 | Domain and point limits → cancellation/one-sided limits → conjugation/infinity/Euler → asymptotes and continuity |
| Derivatives | derivatives 46 (also houses W families); D01–D10 | Point limits and tangent intuition → rules → stationary points, concavity and full analysis. L’Hôpital follows derivative rules; do not create a cycle with function limits |
| Integrals | integrals 23; I01–I08 | Antiderivative → table, substitution/parts and recurring methods → definite/improper → area and arc length; reuse signed-area lab |
| Two-variable calculus | W01–W03, existing derivative/function-limit categories | Coordinate inputs and limits → partials/gradient → Hessian and constrained/domain extrema; reuse determinant and system prerequisites |
| Statistics | 6 playable + 10 planned | Foundations are sufficient to start; no requirement to finish calculus. Data tables → mean/median/mode/variance → interpretation, then future topics |

The manifest is a topological ordering of prerequisite IDs, not a compulsory single-track lockstep course. Resolve prerequisites as advisory learning links until the progress owner defines real evidence gates. Theory-only or related-only nodes must not block learners forever because no automatic assessment exists. Multiple independent tracks can start as soon as their own prerequisites are satisfied.

Category counts are inventory counts, not counts of new lessons, and do not assign a family to a different production category. A competency can span multiple categories (e.g. L’Hôpital, W03, matrix rank and systems).

## 3. REUSE / EXTEND / NEW

| Scope | REUSE | EXTEND | NEW |
|---|---:|---:|---:|
| Math route integration decisions | 109 | 3 | 0 |
| Statistics topic integration decisions | 6 | 0 | 10 |
| Total route/topic decisions | 115 | 3 | 10 |

REUSE means use a current artifact or current family, not that every method within the topic is fully assessed. EXTEND means a specific assessment boundary needs a handoff, not a new bank. NEW means the statistics topic has no existing lesson binding; no new lesson is authored here. The prior #356 **18 REUSE / 12 EXTEND / 4 NEW** source decisions are preserved separately in the matrix reference rows as `sourceDecision`. Those four NEW method bridges already have authored theory in #356, and must not be authored again.

**64/64 competency practice bindings are REUSE candidates without requiring new exercises for their existing scope.** Fourteen bounded and fifty partial remain distinct. Do not treat 64/64 as full syllabus, all methods, completed lesson runner integration, or learner mastery.

### Evidence-based boundaries and theory

- **Existing theory, not a new gap:** the nine beginner routes with no direct scored family retain the authored content; related exercises can support learning but cannot grade that method. Prior #353 audit should be applied to #355, not used to delete all existing material. The integrated binding for `analysis-power-law` is a real catalog resource for logarithm/power calculations.
- **Existing #356 gaps:** minor-based rank, adjugate inverse, scalar-only unknown matrix equation and right-factor equation. Theory is already authored; specific method assessment is unverified. Use the existing related family only as related practice and request a source/method witness before extending.
- **U01, EXTEND:** current `cramerDiagnostics.ts` expects square matrices. The non-square case can be explained using existing dimensions/rank content; the current diagnostic alone cannot certify this eligibility distinction.
- **U06/U08:** `gauss.ts` can grade just the classification, while `gaussParameters.ts` and `gaussThreeParameters.ts` grade canonical lists of coefficients. Keep these separate. Do not claim arbitrary equivalent symbolic parameterization is assessed.
- **D08/D09, EXTEND:** existing `functionStudy.ts`, `functionStudyFollowup.ts` and `derivativeSketch.ts` already provide full method explanations. Selected outputs are coordinates or extremum values, and the sketch family grades coordinates rather than a drawing. Use paper-reviewed method/sketch evidence, not a new sketch-grading engine.
- **Theory scope:** C06/F07/G08/W03 have existing theory/presenters (including Heine and multivariable paths). The historical syllabus audit calls for source-scope verification; do not convert that audit queue or the label partial into a purported missing theoretical lesson. Trigonometric task presenters include method/domain and special-angle reasoning; check any deeper foundational need against the actual lesson/presenter before commissioning content. No additional missing theory is established by this mapping.
- **Other apparent gaps are already served:** L’Hôpital conditions, tangent reasoning, mixed partials, constrained/degenerate extrema, horizontal slices, arc length, improper integrals vs principal value and +C are present in existing families/presenters. Do not reinvent them.
- **Statistics:** preserve population variance only under dispersion. The interpretation engine compares centres and replacement effects, not all statistical inference. Ten planned topics have no playable binding. This is a confirmed integration/assessment absence, not evidence that no explanatory prose exists anywhere.

The full route-level gap register is in the manifest. No source-specific materials, original tasks, or answer keys are reproduced. `docs/SYLLABUS_COVERAGE_V2.md` and `CURRICULUM_COVERAGE.md` describe source-acceptance limits; their historical statuses and any later evidence must be separately reviewed. No SOURCE_PASS promotion is made.

## 4. Codex handoff: one resolver using existing mechanisms

### Gate A — inventory and dependencies (read-only)

1. Use the pinned #355 base and verify #356 exact artifact before integration. Read current `allTemplates`, `competencyIndex`, both path files, `learningRegistry`, `lessonPractice` and `statisticsCurriculum`.
2. Run the standalone validator and actual runtime suite below. If an ID, category or supported level differs, stop and reconcile the map rather than silently fall back.
3. Accept the declarative route metadata and cross-path prerequisite IDs. Keep all existing `registryLessonId`, `skillId`, task IDs, locales and progress identity. New route IDs are proposed, not registry entries.

### Gate B — shared reference-mode adapter (separate PR)

- Resolve each `practice.familyId` to the actual catalog family. Category, supported levels and localized family title come from existing `allTemplates` / `familyTitle`. Omitted `levels` means use only the catalog's actual supported levels; an explicit list constrains the route (e.g. inverse application medium). Never synthesize levels or parse localized labels for method selection.
- Use current `taskPool` / `createGenerator(seed)` and `localizeTask`; preserve `id`, `templateId`, `contentKey`. Existing single-task bindings in #355 may serve as reviewed worked examples but must not be treated as fresh independent evidence. For variant families spanning methods, such as `limit-point`, `derivative-formula` or `analysis-study-polynomial`, verify the method from structured task data. If a method selector is not verified, keep the method unassessed. Do not use a question-text heuristic.
- Use `solutionFor(localizeTask(task, locale))`, existing `hint` and `nextHint`, `AnswerFields`, `getAnswerSpec`, `checkAnswer`, `assessAnswer`, `SolutionPanel`, `MathNotation` and existing diagnostics. Existing education and university presenters already supply action/reason and calculation steps; do not generate a second teaching or scoring implementation.
- Imported routes reference their existing source content. Resolve source IDs through the original paths; source prerequisites in the map are a traceable snapshot. Keep #355 static mode where a genuinely unique foundation remains; migrate only overlapping practice into reference mode as approved in a separate PR. Do not republish a second lesson for an imported ID.
- For shared families, the manifest's `sharedFamilies` identifies exactly one canonical navigation owner and the other legitimate route aliases. The same task bank and evidence identity must be reused. Route aliases do not mean duplicate credit, duplicate task generation or automatic cross-skill mastery. For the existing mixed lessons, `practiceFromRoutes` gives candidate review sources; retain the existing approved exercise scope unless PM explicitly expands it. Mixed review does not certify every referenced skill.

| Stage | Native reuse |
|---|---|
| foundations | Existing authored foundation or selected presenter action/reason; existing hint and actual diagnostics for typical errors |
| intuition | Same worked variant without answer; existing lab when applicable (sequence-approach, parabola-tangent, linear-left-sum only) |
| example | Same task identity, progressively reveal existing solution |
| guided | Fresh variant, existing hints and native answer control; record assistance |
| independent | Distinct unseen variants in the same narrow method; no answer/hint reveal before attempt; use native grading and paper method justification where needed |
| retention | Fresh delayed item from same skill; use approved evidence/review policy, not a second progress store |

The current `LearningEvidence` contract differentiates viewed, outcome, firstResponse, assistance, context and method. Reuse it and the ongoing progress owner's design. No learner mastery is inferred from reading, a related calculation, a method-labelled final result, a classification alone, or a repeated content key. Keep method unassessed until actually justified. No new storage or scheduling is added here.

### Gate C — stage/route integration (separate PR, ordered batches)

- First connect one narrow existing family in each major block to prove the reference-mode adapter. Then enable catalog-backed route groups in order of their actual prerequisites, testing both PL/EN and native problem types. Do not create 266 authored lesson documents or another exercise bank.
- Integrate existing #356 artifact when available, keep all current source decisions and gaps; use its matrix prerequisites for systems. Reuse beginner sequence content; do not duplicate it under another route.
- Statistics is a separate native adapter: `createStatisticsPracticeTask` + st101/st102/st103 copy for mean/median/variance; `createFrequencyPracticeTask` + st106Copy, `createModePracticeTask` + st105Copy, `createInterpretationPracticeTask` + st104Copy. Reuse their native answer/choice controls and assessment, including exact rational comparison. Do not translate them into a new math answer spec, replace seed identity or activate unbound topics. Preserve locale switch and unanswered-work protections.
- Release only after source method gates, real runner behavior, responsive and keyboard checks, and exact-HEAD full test results. Existing exercises outside the V2 runner must remain accessible throughout. No publication or deployment in this PR.

## 5. Checks and status

Executed on GitHub-fetched exact content/index and both source path artifacts in an isolated JS environment: **6,738 structural assertions passed**, **257/257 competency-family associations**, **266/266 declared family IDs**, **19/19 shared-family ownership mappings**, **60 imported route identities**, **272 prerequisite edges**, and **7/7 invalid fixtures rejected**. This verifies declarative consistency and matches source declarations/documented inventory, not task generation or mathematical source acceptance.

Reproduce:

```sh
node docs/v2/education/integration/check-content.mjs
# Mandatory after the #356 artifact is present at the integration HEAD:
node docs/v2/education/integration/check-content.mjs --require-matrices
npx vitest run src/learning/content/existing-content-integration.test.ts
npx vitest run src/learning/registry.test.ts
npm test
npm run build
npm run test:e2e
```

The standalone CLI explicitly reports PENDING_EXTERNAL_ARTIFACT if the matrix artifact is absent; the integration gate fails with --require-matrices. The source-level validator was executed as pure JS functions, not as the Node CLI in a checkout. The new Vitest suite checks exact actual `allTemplates` membership/category counts, supported levels, real task pools, representative PL/EN native solutions for every family, and all six statistics bindings/presenters. It logs the current taskPool entry count beside the README baseline rather than silently certifying 20,157.

**Not run here:** Vitest, build, Playwright, runtime pool recount or CI verification. Container GitHub checkout is blocked by DNS. Existing registry tests are source evidence only, not a new passing run. No independent mathematical acceptance is claimed. Final exact-HEAD integration test is mandatory.

## 6. PM approval needed

Approve the central reference-map contract as the sole integration handoff; accept #355 and the #356 dependency independently. Reconcile any previously scheduled per-subject EDU tasks and stop authoring overlapping courses. Assign the common resolver/lesson-runner work to Codex, then integrate existing resources and close only demonstrated gaps. Do not merge this draft or publish any proposed lesson as part of this task.

## INT-03 implementation against #358

This handoff above records the #359 design. The runtime has reconciled its references with #358, including 34 matrix lessons and the pruned beginner content. The generated registry catalogue contains 112 mathematics routes with existing stable lesson and skill IDs. In reference routes, family and level selectors resolve actual task pools. The original course scope retains its reviewed defaults. Supplementary families already in the map can be practised with a numeric grader and bounded evidence. Mixed and related-only references retain their existing purpose. Statistics opens the six native bindings and keeps ten topics planned.

The 64 competency associations and their original 14 bounded / 50 partial classifications retain the source index status. Numeric grading, a catalog-backed route and written-method mastery are distinct. The map contains no exercise copies. V2 review eligibility remains the existing linear sequence pilot.

The live inventory contains 20,157 task-pool entries, 266 distinct families, and 857 supported family/level pairs. The 112 lesson routes expose 734 distinct pairs. Method and separate-variant gates exclude nine route/pair combinations for six pairs, all of which are eligible on another mapped route. The remaining 123 inventory pairs are served by Exercises. The runtime contract samples the bilingual native presenter, solution and hints at every supported pair. These counts measure inventory availability.
