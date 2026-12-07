# MT-V2-LAB-02 — matrices and linear systems

Base: #355, 78d729cfbc1ddc3330f347ca2968128756100f18. Design follows the first two entries in ../SPECIFICATIONS.md. Implementation is isolated in src/learning/labs/matricesSystems/. No shared registry, route, application, existing lab or engine file is modified.

## Components and scope

Import MatrixLab and SystemsLab from src/learning/labs/matricesSystems. Both accept {locale:"pl"|"en"}. They retain state across locale changes; remount resets state. No persistence, grading or mastery/review evidence. Self-check is a native disclosure and encourages work on paper.

- MatrixLab: four integer sliders (−3…3), column swap, dependent example and reset. A = [[a,b],[c,d]], vectors u=(a,c), v=(b,d). Reuses determinant from src/matrices.ts and rational from src/rational.ts. Polygon follows O,u,u+v,v; signed area is det A, geometric area is its absolute value. Rank 0,1,2 and orientation are displayed. At dependence no filled polygon: render convex segment or point. Equal axis scale, separate styles/shapes, direction arrow.
- SystemsLab: four integer sliders (−3…3), explicit one/none/many examples. Lines y=m₁x+b₁ and y=m₂x+b₂. Reuses presentSystem classification (existing exact Gauss engine), passing rows [−mᵢ,1], rhs bᵢ. Output uses exact rational coordinates via formatRational; only SVG projection uses floating point. No division at singular systems, no invented point. Coincident lines use double/dashed rendering, out-of-frame solutions remain numerically visible. Vertical lines intentionally excluded per the existing specification.
- Reuse the existing Focus Studio labs.css, CSS classes and tokens. The existing Frame/Slider/Readings/Plot are private to labs/index.tsx, so direct imports are impossible without violating the isolated-change constraint. New scoped shared parts are used by both labs; the square plot specifically preserves equal x/y scale. An integrator may later extract the generic primitives from both implementations, but this is not required for wiring and should not regress the three existing labs.

## Integration handoff (not implemented here)

1. In src/learning/contracts.ts append "determinant-orientation" and "line-intersections" to labPresetIds. Keep existing IDs and order.
2. In src/learning/labs/index.tsx import MatrixLab and SystemsLab from "./matricesSystems"; add the two corresponding cases to MathematicsLab. No changes to the three old cases.
3. In src/studio/StudioPanels.tsx (the lab selector currently indexes labNames imported from src/studio/LabPreview.tsx), add bilingual names (Macierze i wyznaczniki / Matrices and determinants; Układy równań / Systems of equations). Prefer a typed map keyed by LabPresetId over parallel name arrays. Do not pass new indices to the legacy Plot/Lab in LabPreview.tsx: their arrays have only three entries. Check any fixed lab index bounds, route parsing, cards, and deep links; keep old URLs working. Recheck all consumers of labPresetIds.
4. Existing skill anchors: mathematics.matrices, mathematics.determinants, mathematics.systems. The 26 authored lessons in #355 do not include matrix or system lessons. Do not invent lesson IDs or mark lessons published. Standalone labs may be added first; future authored lessons may bind the preset in their intuition stage in registry.ts once validated.
5. Keep paper self-check neutral, no independent solve evidence. Update integration tests that assume exactly three labs; verify exam lock, locale continuity, keyboard, routing and old labs. Do not change CI filters within this task.

## Verification

Run from the repository root:
```sh
npm ci
npm test -- src/learning/labs/matricesSystems/model.test.ts
npm run build
npm run dev -- --host 127.0.0.1 --port 4317 --strictPort
# separate shell:
node docs/v2/labs/matrices-systems/check.mjs
```

The test suite includes 2401 matrix and 2401 system configurations, independent shoelace area and exact equation substitution, rank, swap, classification counts, fractions, degeneracy and invalid domain. The standalone harness exercises keyboard, locale retention and layout at five viewport widths. Manual visual review, 200% zoom, mobile and assistive technology remain separate gates.

Authoring limitation: local GitHub DNS lookup failed; no repository checkout/dependencies are available in the execution environment. Vitest, build and browser harness are prepared but not executed here. The green CI on #355 is baseline evidence only, not a result for this branch. No merge or deployment.
