# MT-V2-008 — isolated interactive mathematics laboratories

Depends on Draft PR #350 (mt-v2-002-registry, 1bf1483265475261d0c5fe8f13819de3192411e2). No registry, app shell, navigation, global CSS, CI, existing assessment engine or storage changes.

## Public API

```tsx
import { MathematicsLab, SequenceLab, DerivativeLab, IntegralLab } from "./learning/labs";
// Render inside a future lesson runner, not an exam:
<MathematicsLab preset="sequence-approach" locale="pl" />
```

The other existing preset IDs are parabola-tangent and linear-left-sum. Each component accepts locale ("pl" | "en"), owns its control state and retains it on locale changes. Switching preset mounts a different component and resets its local state. No storage, network calls, grading or progress events. The question uses a native disclosure for voluntary self-check; it is not an assessed response. The SVG is supplementary and hidden from assistive technology; labelled native controls, readings and text are the equivalent mathematical information. The styles are prefixed and use the exact Focus Studio tokens with matching fallbacks.

| Preset | Interaction and numeric oracle |
| --- | --- |
| sequence-approach | n=1…120; discrete points for 2+1/n; n=100 gives distance .01, n=101 strictly below .01. |
| parabola-tangent | x₀=−2…2 step .25; signed nonzero h∈{±1,±.5,±.25,±.125}; tangent slope 2x₀, secant 2x₀+h. Axes explicitly use different scales. |
| linear-left-sum | n=1…32, default left; optional right and midpoint sampling. Exact area 2; sums 2−2/n, 2+2/n and 2. The signed error refers to sum minus exact area; f≥0 so area equals integral only in this example. |

The slider ranges extend the prototype deliberately so the strict epsilon example can be demonstrated and more partitions can be compared. These are bounded mathematical demonstrations, not full syllabus coverage, general equation solvers, arbitrary-function plotting or published lessons. Future designs: [SPECIFICATIONS.md](SPECIFICATIONS.md).

## Verification commands (run in repository checkout)
```sh
npm ci
npm test -- src/learning/labs/math.test.ts
npm run build
npm run dev -- --host 127.0.0.1 --port 4317 --strictPort
```

Open http://127.0.0.1:4317/math-tutor-app/docs/v2/labs/demo.html for the isolated harness; Vite base is configurable, so use the URL printed by Vite if different. In a separate shell run:
```sh
node docs/v2/labs/check.mjs
```
Override LAB_URL or PLAYWRIGHT_CHROMIUM_EXECUTABLE when necessary. The harness is not wired into the production entry or CI. Run the existing full regression independently before integration. Do not reuse the earlier #350 CI as proof for this branch. Existing CI filters may not schedule checks on this stacked branch; do not change CI here.

Manual QA remains required: actual screenshots at 320/375/390/768/1280 px, 200% zoom, high contrast, physical mobile and screen reader, visual legibility of dense sequence points, tangent/rectangle clipping, no horizontal overflow. Browser assertions alone do not certify accessibility.

## Verification performed in the authoring environment

- Compiled the pure math.ts with TypeScript 5.8.3, strict/noUnusedLocals/noUnusedParameters and ES2022 target. PASS.
- Node 22 independent oracle sweep: 390 cases PASS (all 120 slider indices, strict epsilon boundary, all 17 tangent positions × eight secant steps, every 32 partitions × three methods, invalid inputs). The local source Git blob f97b6d0eb19448dc9b9dcb31abf87c2bbee79334 matches the remote math.ts blob.
- Repository checkout is unavailable (GitHub DNS resolution failed in the local execution sandbox); dependency-backed Vitest, full build and Playwright harness are authored but NOT RUN. No full CI or accessibility acceptance is claimed. Verify with the commands above in Codex or a repository checkout before merge.
