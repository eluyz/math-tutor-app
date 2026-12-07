# Math Tutor V2 handoff

The branch mt-v2-discovery contains discovery, target architecture and an isolated bilingual prototype. The complete playable V2 path is the introductory sequence-limit lesson. The main app still owns production practice, statistics and exams. MT-V2-002 adds the typed registry on a stacked branch based on Draft PR #349. MT-V2-003 adds the subject-aware Focus Studio shell on top of Draft PR #350. MT-V2-004 is the next engineering task.

| Reader needs | Start here |
| --- | --- |
| Baseline, open work, overlaps | [Discovery](DISCOVERY.md) and [curriculum mapping](CURRICULUM_MAPPING.md) |
| Lesson, skill and practice contracts | [Registry](LESSON_SKILL_REGISTRY.md) |
| Product scope and instructional acceptance | [Product](PRODUCT_SPEC.md) and [learning model](LEARNING_MODEL.md) |
| Runtime and migration boundaries | [Architecture](ARCHITECTURE.md), [integration](INTEGRATION_PLAN.md) and [scratchpad retirement](SCRATCHPAD_REMOVAL_PLAN.md) |
| Interactions, evidence and captures | [UX](UX_UI_SPEC.md) and [production shell captures](screenshots/navigation/), [verification and startup](TEST_STRATEGY.md) and [screenshots](screenshots/) |
| Future assignments and tradeoffs | [Roadmap 002–012](ROADMAP.md) and [decisions](DECISIONS.md) |
| Runnable artifact | [Prototype source](../../prototypes/v2/) and [browser checks](check-prototype.mjs) |

**Review scope.** Demonstrations cover sequence limits, a tangent to x² and left sums for a positive linear function. Progress counts observed actions in the prototype session. A persistent review queue, validated mastery thresholds, topic-wide course authoring and production rollout remain future work.

**Evidence boundary.** Use the exact PR head and its Checks tab for the final CI result. The local verification record includes a baseline timeout and the Chromium startup recovery. The full CI workflow also runs on pushes to the registry and navigation branches. Pages retains its main-only gates. The reference repository served only as a read-only comparison.
