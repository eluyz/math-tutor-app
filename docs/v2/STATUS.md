# Math Tutor V2 handoff

MT-V2-010/011 build on #361. Mathematics exercises and exams participate in the existing evidence identity namespace, and new sessions use physical paper. Focus Studio presents 112 mathematics routes, six native Statistics topics and nine labs. The catalogue resolves 266 families and preserves 64 competency mappings. Ten Statistics topics remain planned.

| Reader needs | Start here |
| --- | --- |
| Baseline, open work, overlaps | [Discovery](DISCOVERY.md) and [curriculum mapping](CURRICULUM_MAPPING.md) |
| Lesson, skill and practice contracts | [Registry](LESSON_SKILL_REGISTRY.md) |
| Integrated content and labs | [Mathematical review](education/MATHEMATICAL_REVIEW.md), [lab specs](labs/README.md) and [integration captures](screenshots/integration/) |
| Product scope and instructional acceptance | [Product](PRODUCT_SPEC.md) and [learning model](LEARNING_MODEL.md) |
| Runtime and migration boundaries | [Architecture](ARCHITECTURE.md), [integration](INTEGRATION_PLAN.md), [scratchpad migration](SCRATCHPAD_REMOVAL_PLAN.md) and [PR stack](PR_STACK_PLAN.md) |
| Interactions, evidence and captures | [UX](UX_UI_SPEC.md) and [production shell captures](screenshots/navigation/), [verification and startup](TEST_STRATEGY.md) and [screenshots](screenshots/) |
| Future assignments and tradeoffs | [Roadmap 002–012](ROADMAP.md) and [decisions](DECISIONS.md) |
| Runnable artifact | [Prototype source](../../prototypes/v2/) and [browser checks](check-prototype.mjs) |

**Learning evidence.** The dashboard reads existing IndexedDB snapshots and shows lesson views, assisted and independent results, activity by section, next action and review dates. Exercise and exam histories remain separate. The active review policy covers linear sequence limits. Transfer and demonstrated mastery remain unconfirmed until a validated policy and evidence exist.

**Verification.** Use the exact PR head and its Checks tab for full CI. Browser tests cover seven viewport widths in both languages and the stored evidence, draft and exam guards. Mobile captures use Chromium emulation. [Acceptance findings](QA_FINDINGS.md) · [Catalogue handoff](education/integration/INTEGRATION_PLAN.md) · [Integrated captures](screenshots/full-catalogue/)

**Next.** MT-V2-012 owns the pilot and release decision. Use the [private desktop and phone instructions](PILOT_ACCEPTANCE.md). Record the owner's device and assistive-technology results separately from Chromium automation.
