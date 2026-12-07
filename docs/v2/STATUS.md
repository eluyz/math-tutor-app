# Math Tutor V2 handoff

MT-V2-INT-03 stacks the full catalogue, nine labs and the MT-V2-009 dashboard on PR #358. Focus Studio presents 112 mathematics routes, comprising 60 previously integrated lessons and 52 routes backed by existing practice. Statistics opens six native topics and labels ten planned topics. The catalogue resolves 266 families and preserves the 64 competency mappings. Counts describe runtime availability and retain the original syllabus and assessment boundaries.

| Reader needs | Start here |
| --- | --- |
| Baseline, open work, overlaps | [Discovery](DISCOVERY.md) and [curriculum mapping](CURRICULUM_MAPPING.md) |
| Lesson, skill and practice contracts | [Registry](LESSON_SKILL_REGISTRY.md) |
| Integrated content and labs | [Mathematical review](education/MATHEMATICAL_REVIEW.md), [lab specs](labs/README.md) and [integration captures](screenshots/integration/) |
| Product scope and instructional acceptance | [Product](PRODUCT_SPEC.md) and [learning model](LEARNING_MODEL.md) |
| Runtime and migration boundaries | [Architecture](ARCHITECTURE.md), [integration](INTEGRATION_PLAN.md) and [scratchpad retirement](SCRATCHPAD_REMOVAL_PLAN.md) |
| Interactions, evidence and captures | [UX](UX_UI_SPEC.md) and [production shell captures](screenshots/navigation/), [verification and startup](TEST_STRATEGY.md) and [screenshots](screenshots/) |
| Future assignments and tradeoffs | [Roadmap 002–012](ROADMAP.md) and [decisions](DECISIONS.md) |
| Runnable artifact | [Prototype source](../../prototypes/v2/) and [browser checks](check-prototype.mjs) |

**Learning evidence.** The dashboard reads existing IndexedDB snapshots and shows lesson views, assisted and independent results, activity by section, next action and review dates. Exercise and exam histories remain separate. The active review policy covers linear sequence limits. Transfer and demonstrated mastery remain unconfirmed until a validated policy and evidence exist.

**Verification.** Use the exact PR head and its Checks tab for full CI. Browser tests cover seven viewport widths in both languages and the stored evidence, draft and exam guards. Mobile captures use Chromium emulation. [Acceptance findings](QA_FINDINGS.md) · [Catalogue handoff](education/integration/INTEGRATION_PLAN.md) · [Integrated captures](screenshots/full-catalogue/)

**Next.** MT-V2-010 owns further cross-subject practice and exam integration. MT-V2-011 owns scratchpad retirement.
