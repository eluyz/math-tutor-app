# MT-V2-LAB-03 — Remaining mathematics laboratories

Base #358, e6bd2650577b4c9b777d47d2e7adf89cf6144364. PR #357 was reviewed, but is a sibling, not an ancestor of this base. Do not copy its files or merge it here. New lab components follow the same frame/control/readings pattern and consume the existing lab CSS and Focus Studio tokens. Its private helpers and #357 helpers cannot be imported from this base. The new shared components support variable bounds, step sizes and square contours; consolidate them later only in an explicitly scoped integration task.

## API and content

Import FunctionLab, LimitLab, SurfaceLab and StatisticsLab from src/learning/labs/remaining. Each accepts {locale:"pl"|"en"}. Native controls maintain values across language changes; mount state only, no storage or evidence. The graphs are supplementary to textual exact readings; all controls work without a pointer. On wide screens controls sit beside the main plot, with readings immediately below; on narrow screens they stack. No new dependencies, global styles, assessment or route changes.

| Proposed preset | Model | Existing engine |
| --- | --- | --- |
| graph-domain-range | f(x)=(x−h)²+k; h,k integer −2…2; x step .25 on [−2,2] or (−2,2]; open/closed marks; range with correct endpoint inclusion | polynomialValue |
| one-sided-hole | separate linear branches with offsets c and c+j; independent f(0), signed approach and positive distance; limit and continuity classifications | pointLimit, polynomialValue |
| bowl-saddle-slices | x²+y², −x²−y², x²−y²; selected point, level set, two slices, gradient, Hessian; classification at origin on R² | rectangleValue, gradient, determinantHessian, hessianClassification |
| outlier-and-frequency | [1,2,2,3,z], z=−10…20; stacked dot plot, mean/median lines, fixed 0–55 population variance comparison, exact frequency table | summarizeIntegerDataset |

The cap/maximum is an explicit addition to the earlier bowl/saddle specification; it demonstrates all three nonsingular Hessian cases. The surface graph is a contour and two slices, not a 3D perspective rendering. The square contour window is [-2,2]², not the mathematical domain. Slice scales are fixed. Contour sampling uses analytic branches, with zero and isolated points handled separately. No generalized plotting parser. The statistics lab only uses population variance; the baseline is z=4 and the outlier shortcut is z=14. The frequency table is exact. Probability is not in this task.

## Integration handoff (not performed)

- Append these four IDs in src/learning/contracts.ts after the old IDs and #357 IDs once #357 is integrated. Preserve old order/identity. Import the four named components in src/learning/labs/index.tsx and extend MathematicsLab.
- src/studio/StudioPanels.tsx currently indexes labNames from src/studio/LabPreview.tsx. Replace parallel arrays with a typed bilingual mapping keyed by LabPresetId, including the two #357 presets if available. Do not send new indices to legacy Plot/Lab, which only support three. Keep lazy import and existing route semantics.
- Skill anchors: mathematics.functions, mathematics.function-limits, W01–03 through existing derivative/competency mappings (no separate two-variable category at #358); statistics.mean, statistics.median, statistics.dispersion, statistics.data-tables and statistics.interpretation. Add bindings only to verified, appropriate authored intuition stages. No invented IDs, no new availability claims. Statistics is a separate subject; integrator must decide how its lab is surfaced without changing mathematics lesson semantics.
- Preserve neutral exploration/self-check (no mastery, review or graded attempt). Update tests that assume three/five labs; verify exam lock, lazy loading, resume and existing exercise behavior. Coordinate with #357 integration; no merge or deployment here.

## Verification

Run from the root with the repository's Node and lockfile:

```sh
npm ci
npm test -- src/learning/labs/remaining/model.test.ts
npm run build
npm run dev -- --host 127.0.0.1 --port 4317 --strictPort
# separate shell:
node docs/v2/labs/remaining/check.mjs
```

The test suite covers 825 function states, 1500 limit states, 867 surface points, 51 contour configurations and 31 statistics datasets (3274 bounded configurations), plus focused boundary and invalid-input tests. Independent oracles use endpoint candidates, direct substitution, central differences, level equations and pairwise squared distances for population variance. Browser harness covers the isolated components at 320/375/390/768/1280 px in PL/EN with keyboard, numeric readings, state retention and overflow checks. It is not connected to CI or the production entry.

Actual verification status: GitHub compare confirms additive scope and exact ancestry; local git ls-remote failed DNS resolution, so repository dependency-backed tests/build/browser checks have not been executed. #358 green CI is only baseline evidence. Run all above checks plus full regression, screenshot review, 200% zoom, physical mobile and screen reader before acceptance.
