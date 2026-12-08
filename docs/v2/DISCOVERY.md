# MT-V2-001 discovery

Math Tutor main was resolved through GitHub and checked locally at `d8b8be61774450cb0d3b3f49ceca74f7b7ef838a`. The reference main was inspected at `9d14025f8f8b4c61fa18c3388793d1717f0cd85a`. These commits bound the findings below. Repository documents supplied the questions. Source modules, the runtime registry, GitHub open-item queries and browser checks supplied the observations.

| Area | Math Tutor on main | Reference implementation | V2 decision |
| --- | --- | --- | --- |
| Entry and navigation | Vite → React 19 → LocaleProvider → App. Subject selection precedes learn/progress/exam. Math practice uses two tracks, search by family/competency, five difficulty IDs, quick start and a bottom selector. Statistics has its own track picker. | Static index.html switches DOM views with go/render. course.js opens an eight-module course index, then routes sequences into a nine-lesson subcourse. Methods, sheet, training, review, exam and stats have separate views. | Promote learning intent to navigation. Retain subjects and exact task IDs as filters. |
| Content and generation | generators.ts joins historical, education, supplemental, higher and university pools, caches by category/level and selects seeded unseen contentKeys until exhausted. 266 distinct family IDs across 14 math categories. Statistics uses separate typed dataset/practice models. | Authored lesson arrays, standalone question bank, generated/adaptive variants using Math.random and module-local IDs. | Borrow the progression and method-choice interaction. Route every scored exercise through its existing subject engine. |
| Assessment and feedback | answers.ts parses rational values exactly, checks typed fields and distinguishes invalid from incorrect. exercises.ts adds diagnostic feedback. diagnostics/model.ts distinguishes confirmed evidence, plausible causes and unknowns. solutions/model.ts and university/teaching.ts provide action, reason and calculation steps, plus a final answer. | norm/num/correct, hints, step reveals, mistake history and guided choices in index.html. Own fraction parsing, numeric comparison and answer strings. | Maintain one grading authority per existing exercise. Locale changes presentation only. A wrong value alone cannot diagnose the learner's reasoning. |
| Evidence and review | session.ts and progress/model.ts store completed math session summaries, including skipped and solution-viewed entries. Storage merges fresh reads, validates versions and tolerates failure. Statistics practice is memory-only. No calendar review queue in this model. | granice-v1 includes viewed, solved, mistakes, method practice, recent independent results and due dates by family. recordAttempt advances 1/3/7/14-day intervals after a due success and resets after assisted/error attempts. courseCount uses solved module questions except for the sequence module, which counts viewed lessons. | Introduce explicit exposure, assistance and delayed evidence. Keep historical summaries intact. Use an explicit schedule origin. |
| Exam | exam/model.ts selects unique content keys across eligible families and levels. Counts 5/10/20, time limits off/15/30 min. Navigation locks and post-submit results have separate history. | Six questions, 20 minutes, result review and interruption confirmation. | Retain Math Tutor selection, clock, review and lock. Do not import a second exam. |
| Writing on paper | Scratchpad is present in math practice and exams. Vector strokes and text live in a React reducer with unload/replacement guards. | Course and guided calculations use question fields and on-screen steps. | Prototype uses paper calculations. The retirement sequence is documented separately. |
| Language and accessibility | Authored PL/EN UI, task presenters, statistics copy and structured answer labels. LocaleProvider updates document language/title. Focus Studio CSS provides focus rings, mobile reflow and reduced motion. Existing browser specs cover navigation, answer controls and scroll. | PL document and Polish lesson strings. Native buttons, MathML formatter, focus helper, reduced-motion CSS and mobile browser checks. | Use original bilingual content, text alternatives and actual keyboard/viewport tests. |
| Build and release | npm lockfile, Vitest, Playwright default suite and B–G acceptance configs. CI runs on PRs. Pages only consumes successful main-push output. Workflow-run review and queue automations are separate. | Static HTML/JS. browser-check.yml installs Playwright and checks three widths on main push or dispatch. | Isolated Vite HTML entry outside public and src. Existing build and workflow files remain authoritative. |

## Claims to carry forward

The coverage document and competency index serve different purposes. For example, the M06 index also references determinant-radical-mixed-two. Family registration, a tested mathematical case and a complete beginner lesson are three different milestones. The runtime cross-check and cross-subject gaps are in [Curriculum mapping](CURRICULUM_MAPPING.md).

The reference is useful for its guided transition from worked example to independent choice. Its storage key, module ordinals, question strings, rendering globals and intervals are incompatible with Math Tutor's typed IDs, evidence and exact parser. New explanations and diagrams in this prototype were authored for the pilot.

## Open work at discovery

GitHub searches used `repo:eluyz/REPO is:open is:pr` and `is:issue` with a 100-result limit, before opening this draft. Math Tutor returned **9 PRs and 59 issues**. The reference returned zero of each. Issue state records backlog, including old release checkpoints. It does not establish that a feature is missing.

| Open PR | Potential overlap |
| --- | --- |
| #348 | Statistics charts and interpretation could change the playable-topic count. |
| #303, #302 | Graph displays and function studies affect future lab bindings. |
| #297 | C04 sequence variants. Keep the introductory C01 lesson independent of this branch. |
| #296, #290 | Integral families. The area demo uses only elementary geometry. |
| #292 | Rectangular systems and ranks. Defer linking new family IDs to the live registry. |
| #231, #199 | Automation and inventory. Keep V2 outside both implementations. |

Open issue numbers at the same snapshot: #333, #318, #317, #316, #315, #314, #313, #311, #310, #309, #308, #306, #294, #277, #276, #275, #274, #272, #254, #229, #227, #224, #223, #222, #221, #220, #219, #218, #217, #216, #215, #214, #213, #212, #211, #210, #209, #208, #207, #206, #205, #204, #203, #202, #201, #200, #197, #196, #195, #187, #185, #148, #122, #108, #106, #104, #102, #49, #32. In particular #195–196 concern inventory/evidence, #201–208 the competency map, #306–318 and #333 statistics, #32 diagnostics. Requery before assigning overlapping work.

[Main source](https://github.com/eluyz/math-tutor-app/tree/d8b8be61774450cb0d3b3f49ceca74f7b7ef838a) · [Reference source](https://github.com/eluyz/granice-ciagow/tree/9d14025f8f8b4c61fa18c3388793d1717f0cd85a) · [Verification](TEST_STRATEGY.md)
