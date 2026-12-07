# MT-V2-002 lesson and skill registry

The registry lives in [src/learning](../../src/learning/). It joins four subject records, 266 mathematics families in 14 categories, 64 existing mathematics competencies and 16 statistics topics. Six statistics topics resolve to playable exercises at Easy, Medium and Hard. Ten topics have no practice binding. The pilot has six named stages, one lab reference and an Easy rational-sequence exercise. First numbers and first fractions are planned V2 lessons. No lesson is published by this registry.

| Consumer | Contract | Source of truth |
| --- | --- | --- |
| Catalogue and navigation | Subject, lesson and skill IDs | Existing subject roadmap and authored lesson/skill entries |
| Practice | Subject-discriminated reference with an existing family ID or statistics lesson ID and a difficulty | Math generator catalogue and statistics curriculum |
| Course | Ordered stage IDs, bilingual titles and prerequisites | Lesson metadata and acyclic skill prerequisites |
| Laboratory | Stable lab preset reference on a stage | Existing prototype designs for sequence approach, parabola tangent and linear left sums |
| Resume | Lesson and stage IDs | Future lesson runner |
| Review | Skill ID and target practice reference | Future schedule and skill evidence |
| Progress | Viewed or attempt evidence, with original task identity or statistics seed, first response, assistance, context and method | Future evidence and mastery projection |

## Identity and scope

IDs are subject-prefixed slugs. Keep an existing ID when changing titles, stage order or wording. Add a new ID when changing the meaning of an assessed skill. The six prototype screen positions have named equivalents in order: foundations, intuition, example, guided, independent and retention. The current prototype still reads its original bookmark. Migration to named bookmark values belongs to the lesson runner.

Existing generator family IDs, category IDs, competency codes, statistics topic and engine lesson IDs, supported difficulty IDs, task IDs and content keys retain their original semantics. A statistics skill uses the topic ID suffix, so `statistics.dispersion` still binds to engine lesson `variance`. `statistics.data-tables` binds to `frequency-tables`. Competency membership stays the exact many-to-many map in `competencyIndex`. A category-level skill is a broad practice index. Its whole family list does not define mastery of a category or of every competency that shares a family.

The introductory path starts at counting and comparison. Fraction and algebra skills support indexed sequence notation and the finite linear-ratio limit skill. The pilot teaches sequence notation inline and lists fractions and algebra as entry prerequisites. Prerequisite edges describe learning dependencies rather than application locks. Statistics can require math skills such as fractions and signed arithmetic. Other dependencies are deliberately coarse until MT-V2-004 authors and reviews the detailed prerequisite map.

## Availability and evidence

Use `isPracticeAvailable` to decide if an existing engine offers a specific reference. Use the lesson's own `availability` for planned, prototype or published course content. A statistics exercise can be available while its V2 course content awaits authoring. Viewing and solving generate different evidence. Mastery status comes from the future evidence projection and starts unknown. The registry performs no storage reads or writes.

When adding a lesson, supply both language titles, subjects, known skill references and ordered stage IDs. Bind stage exercises to a tested family and level. The tests exercise every declared math category and difficulty, including unavailable combinations. They compare registered families with real task pools and verify one representative task per family and supported level through both locale presenters. Statistics tests invoke all six real generators through the production practice adapters, including rejection of both unsupported levels. Negative fixtures cover missing references, duplicate IDs, cycles, missing translations and unsupported difficulty.

## Stacked review

MT-V2-002 is based on MT-V2-001 Draft PR #349 at `98ad3758fd62fec127723b2c5c65512c9ef30e1b` and targets `mt-v2-discovery`. The current CI pull request filter targets main and the controlled acceptance branch. A branch-specific push trigger runs the same full workflow for this stack with the pushed commit as HEAD. GitHub Pages retains its own main-only conditions. After #349 is merged, recheck ancestry and retarget this PR to main. If #349 lands with different commit IDs, reconcile the branch against the merged tree before retargeting and rerun full CI.
