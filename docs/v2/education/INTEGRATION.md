# MT-V2-004 integration handoff (Codex / registry and lesson runner owners)

This handoff records the authored scope of #353. The integration results, grading bindings and validation are tracked in [the architectural contract](../ARCHITECTURE.md) and [the mathematical review](MATHEMATICAL_REVIEW.md).

## Scope and invariants

Only `src/learning/content/` and `docs/v2/education/` may change in this PR. No changes to shared registry, App, router, navigation, global CSS, CI, existing practice, exam, persistence, or shared STATUS. No merge/deploy. Dependency #350 must be merged or reconciled before retargeting. The content JSON is authored, not published.

### Existing registry identities

The exact #350 contracts were inspected. Use `LocalizedText`, subject-prefixed IDs, `SkillDefinition`, `LessonDefinition`, `stageIds`, `PracticeReference` and `LearningEvidence` as the authorities. Do not import a second engine or parser.

| Authored content | Existing lesson ID | Existing skill ID | Integration |
|---|---|---|---|
| beginner-number-sense | mathematics.first-numbers | mathematics.number-sense | Attach content to planned lesson; preserve ID |
| beginner-fraction-meaning | mathematics.first-fractions | new narrow mathematics.beginner-fraction-meaning | Preserve existing broad mathematics.fractions semantics and lesson ID. Add narrow skill; update teaches only in integration PR after review. |
| beginner-sequence-notation | new mathematics.beginner-sequence-notation | mathematics.sequence-notation | Existing narrow skill; preserve ID; adapt pilot which currently teaches notation inline |
| beginner-linear-ratio | mathematics.first-sequence-limit | mathematics.finite-rational-limit | Preserve prototype lesson ID, sequence-approach lab and sequence-rational / easy practice; attach the detailed prerequisites and content |
| All other lessons | same as content ID | same as content ID | New proposed IDs; verify against live registry before adding |

All prerequisites in JSON are **content IDs**. Map to the referenced skillId; do not copy content IDs into the existing registry blindly. Preserve broad `order`, `signed`, `fractions`, `algebra`, `equations`, `functions`, `sequence-limits` practice indexes and category/competency associations. They are not fine-grained mastery skills. Update prerequisite references deliberately and run registry validation for duplicates, missing references, cycles and all practice levels.

### Data contract

Top level: schemaVersion, language, subject, status, sourceBase, notationConvention, lessons. Each lesson: id, subject, contentStatus, registryLessonId, skillId, prerequisites (content IDs), localized title/objective, stages and proposed mastery. Each question: id, localized prompt/answer/solution, assessment="paper-review"; only guided questions have two localized hints. Each worked step has calculation (shared plain text) and reason (PL/EN). Answers are authored reference display strings, **not an answer spec**. Do not grade using string equality. In particular intervals, expressions, inequalities, multi-answer fields, infinity, rational equivalence, and conceptual answers need separate existing exact assessment support or paper review.

### Runner behavior

- Render only selected locale; switching locale must preserve stage, variant, raw answer, submitted state, hint/reveal flags, method and focus.
- On prerequisite link: offer return to current stage; retain guards and resume point; no implicit skip or credit. Do not expose answer content before response.
- Existing `isPracticeAvailable` must resolve family and difficulty at integration SHA. For `sequence-rational/easy`, use the existing pilot binding and task presentation/assessor. Other family IDs in the content review are category or candidate references, not verified per-item bindings. Exact generator matches, supported difficulty and variant math must be reviewed before enabling.
- Guided/static checks currently have no engine binding. Use explicit paper self-check with no automated mastery evidence, or attach a typed existing engine variant after matching skill and validating. Do not invent fake task IDs or content keys.
- Render equations as structured accessible math (MathML via safe renderer or equivalent); never inject raw markup. Do not evaluate authored text. Preserve grouping and negative signs, use localized labels and decimals. A screen-reader reading for aₙ, x², ≠, →, lim, ∀, ∃, ∞, ε, roots and fractions is required.
- Existing six stages and practice/exam model remain authoritative. Do not modify exams, v1 storage or learner evidence from this content task. No release without independent review and UI acceptance.

### Validation

Run from repo root: `node docs/v2/education/check-content.mjs`. Then integration owner adds actual TypeScript content adapter validation and Vitest cases, runs npm ci, npm test, npm run build, Playwright and B–G at exact integration HEAD. Check width 320/375/390/430/1280, PL/EN and keyboard, long expressions, focus/route/unsaved answer guard, unsupported/malformed input and assisted vs independent evidence. Existing CI filters target main/controlled acceptance plus the #350 branch push; this PR intentionally makes no CI changes. If no check appears, run approved existing workflow against exact HEAD via the owner, not a CI edit in this branch.

### Evidence actually obtained

On authored JSON retrieved via GitHub contents API, standalone audit functions executed in an isolated JavaScript runtime: 1,900 structural assertions, 104 question keys compared in both locales (208 comparisons), 85 numerical identity probes, 35 limit/threshold/divergence witnesses. The oracle computes arithmetic/rational keys separately, applies analytic leading-term/conjugate/Euler rules, and uses manual classified conceptual answers. The sample checks support the reviewed analytic derivations; they are not proofs of universal identities. No independent human reviewer or formal proof checker was available; no TypeScript/build/Vitest/Playwright/CI run for this change in the current environment (git remote DNS unavailable). The script is committed for reproducibility; it has not been executed through Node against a checkout here. Do not inherit #350's CI result as evidence for MT-V2-004.

### Completion gates outside this PR

1. PM accepts content and map, assigns an independent math reviewer and integration owner.
2. Integrator reconciles IDs, adds content adapter and actual engine bindings; publishes only reviewed lessons.
3. Exact-HEAD full test and observed beginner transfer validation; no automatic mastery from paper self-check.
