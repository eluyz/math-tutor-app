# Verified curriculum inventory

At the base SHA in DISCOVERY.md a Vite SSR import of src/generators.ts returned 266 entries and 266 unique allTemplates IDs. An actual join of every src/competencyIndex.ts familyIds entry to that set returned **zero unresolved IDs**. Join by ID, never by translated label. This verifies registration only. Counts below are families rather than generated tasks, completed lessons or statements of mastery.

| Registry category | Families | Registry category | Families |
| --- | ---: | --- | ---: |
| order | 3 | signed | 3 |
| fractions | 3 | algebra | 9 |
| equations | 4 | quadratics | 6 |
| matrices | 45 | determinants | 16 |
| systems | 33 | functions | 36 |
| sequence-limits | 14 | function-limits | 25 |
| derivatives | 46 | integrals | 23 |

| Competencies | Bounded / partial in index | Prerequisite bridge and next evidence |
| --- | --- | --- |
| M01–14 matrices | 4 / 10 | Signed arithmetic → dimensions → row/column product → invertibility. Verify orientation with a signed-area lab. |
| U01–08 systems | 2 / 6 | Equality and graphs → elimination → rank. Compare inconsistent and dependent cases. |
| C01–06 sequences | 2 / 4 | Fractions → term index → distance → limits. Pilot covers C01 rational equal-degree examples. Other sequence families need teaching paths. |
| F01–07 functions | 1 / 6 | Input/output → graphs → domain and range. Include excluded endpoints and inverse conditions. |
| G01–08 function limits | 4 / 4 | Approach from either side → limit versus point value → asymptote. Include removable and jump cases. |
| D01–10 derivatives | 1 / 9 | Slope → secant → derivative → function study. The x² lab explains one case. |
| I01–08 integrals | 0 / 8 | Area units → signed accumulation → definite integral → primitive. Pilot exposes the left sum of x. |
| W01–03 two-variable calculus | 0 / 3 | Coordinate pairs → slices → gradient → extrema. Existing families span production calculus categories. |

The 64 competencies total 14 bounded and 50 partial in the current navigation index. The historical table uses the label “covered” for bounded cases. Neither supplies prerequisite sequencing, a method-transfer assessment or independent acceptance of all possible syllabus questions. The first five registry categories already supply entry-level exercises. A continuous beginner course still needs explicit number sense, symbol literacy, fractions, coordinate reading and transitions between these topics, with bilingual teaching and transfer checks.

Statistics uses a separate curriculum. Six of seven Fundamentals topics have a lesson binding (data/frequency tables, mean, median, mode, population variance and interpretation). Charts has no binding on this revision. Nine advanced topics have no playable lesson, including combinatorics, conditional probability, random variables, distributions and inference. Three levels per playable topic are active. Econometrics and financial mathematics are roadmap subjects. Keep these distinctions visible in subject selection.

Recheck next session by loading allTemplates and competencyIndex with Vite's server.ssrLoadModule, grouping templates by category, deduplicating id and reporting unresolved familyIds. Compare to the mappings and then open a real lesson for both languages before upgrading a coverage status.

MT-V2-002 repeats the registration audit against live task pools and statistics practice adapters in the [registry tests](../../src/learning/registry.test.ts).
