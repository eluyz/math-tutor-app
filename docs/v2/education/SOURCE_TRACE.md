# MT-V2-004 source trace and mathematical cross-check

## Read sources

- Math Tutor #350 head `1bf1483265475261d0c5fe8f13819de3192411e2`: docs/v2 DISCOVERY, LEARNING_MODEL, PRODUCT_SPEC, CURRICULUM_MAPPING, ARCHITECTURE, INTEGRATION_PLAN, UX_UI_SPEC, TEST_STRATEGY, SCRATCHPAD_REMOVAL_PLAN, LESSON_SKILL_REGISTRY (via PR diff); registry.ts, contracts.ts, validateRegistry.ts and registry.test.ts via PR/read, competencyIndex.ts sequence references. Not a complete repository checkout.
- Reference `eluyz/granice-ciagow@9d14025f8f8b4c61fa18c3388793d1717f0cd85a`, course.js, plus README and V2 discovery's reference review. Reused the educational progression concept only, not its source, question data, grading or storage.
- User-supplied archive `OneDrive_1_10-15-2026.zip`: section 3, granice ciagów – wykład.pdf, granice ciągów – zadania.pdf and granice ciągów – odpowiedzi.pdf; section 4 function lecture, exponential/logarithmic lecture, domain exercises and answer sheet, function properties answer text. Extracted relevant text; sequence worksheet pages 1–2 inspected visually. Other archive topics not necessary for this task; original PDFs are not committed.

## Method coverage (not generator or syllabus completeness)

| Competency from actual index | Authored lessons | Worksheet scope |
|---|---|---|
| C01 sequence-rational, sequence-polynomial-source-shapes | linear-ratio, polynomial-limits, factor-cancel | 1(a,c–g,i–l) |
| C02 sequence-conjugate, sequence-radical-ratio, sequence-root-quartic, sequence-negative-root-linear | roots, radical-ratio, conjugate | 1(b,h,m–u) |
| C03 sequence-conjugate, sequence-conjugate-source-shapes | conjugate, mixed-limits | 1(m–t) |
| C04 sequence-geometric, sequence-exponential-ratio, sequence-power-exponential | powers, geometric-exponential, mixed-limits | 1(v–y) |
| C05 sequence-euler-product, sequence-euler-quadratic | logarithms, euler | 2(a–g) |
| C06 sequence-monotonic-bounded | sequence-properties, limit-meaning, convergence-theorems | lecture monotonicity, boundedness and convergence |

All references above are registered competency-family links at the specified base, not assertions about tested family availability or exact syllabus completeness. The worksheet spans rational, radical, exponential and Euler cases. Content includes original simpler scaffolding and transfer examples, not a duplicate worksheet.

## Worksheet independent derivation (answer-key comparison, 32/32)

Notation: all limits are as n→+∞. The following recomputations match the supplied answer sheet. These are method-level source verification, not engine tests. The identifiers refer to the supplied worksheet, not generated tasks.

| Item | Result | Independent derivation |
|---|---|---|
| 1a | 0 | polynomial degrees 2<3 |
| 1b | −3/2 | leading −3n², radical behaves as 2n² |
| 1c | −1/3 | degree 3 in both, leading coefficients 1 and −3 |
| 1d | +∞ | degree gap 1, positive coefficient 4 |
| 1e | −1/2 | degree 6, 5/(−10) |
| 1f | 5 | numerator degree 3, leading 5; denominator degree 3, leading 1 |
| 1g | 1/7 | leading terms n² and 7n² |
| 1h | −1 | divide numerator and denominator by n>0 |
| 1i | +∞ | leading n³ |
| 1j | −∞ | leading −2n² |
| 1k | +∞ | leading n⁴ |
| 1l | −∞ | leading −3n⁴ |
| 1m | 0 | conjugate gives constant 17 divided by growing positive sum |
| 1n | 1/4 | conjugate gives n divided by sum asymptotic to 4n |
| 1o | 0 | conjugate gives −1 divided by growing positive sum |
| 1p | 0 | conjugate gives 3 divided by sum asymptotic to 2√n |
| 1q | 1/2 | conjugate gives n−6 divided by sum asymptotic to 2n; domain eventually |
| 1r | 0 | conjugate gives 5 divided by growing positive sum |
| 1s | −1/2 | conjugate gives −n divided by sum asymptotic to 2n |
| 1t | −1 | conjugate gives −2n divided by sum asymptotic to 2n |
| 1u | +∞ | both positive terms grow; no subtraction |
| 1v | 0 | divide by 4^n; numerator bases 3/4 and 1/2 vanish |
| 1w | +∞ | (2+1/n)·(3/2)^n/(1+1/2^n); positive coefficient tends to 2 |
| 1x | 0 | divide by 3^n; (2/3)^n and 1/3^n vanish |
| 1y | 3 | divide by 3^n; numerator →3, denominator →1 |
| 2a | e³ | uₙvₙ=(3/n²)n²=3 |
| 2b | e² | 2(n+3)/(n+1)→2 |
| 2c | e⁵ | 5(n+4)/(n+1)→5 |
| 2d | e¹² | 4·6n/(2n+1)→12 |
| 2e | e¹² | (6/n)2n=12 |
| 2f | e^(1/2) | (n+2)/(2n)→1/2 |
| 2g | e¹⁵ | (5/n)3n=15 |

## Mathematical safeguards reviewed

- Zero is not positive/negative, and division by zero is undefined (including 0/0). Cancellation requires a nonzero common factor, not a summand. Equality domains retained.
- Real principal square root nonnegative; √(x²)=|x|, and n≥1 permits √(n²)=n. Conjugate must be nonzero. A negative outside a square root survives normalization.
- Indeterminate forms are not numbers. For rational quotients apply quotient theorem only with nonzero finite denominator limit after transformation; divergent ratios handled by a growing power times a nonzero limiting ratio with fixed eventual sign.
- Strict epsilon uses N>1/ε, not N≥1/ε. Finite samples cannot prove convergence. Boundedness alone does not imply convergence. Distinguish oscillation from divergence to ±∞.
- For real exponential/logarithm, base positive and not 1, argument positive. Euler form requires uₙ→0, eventually positive base, finite limiting uₙvₙ. No general ±∞ claim for Euler form in the assessed scope.
- Convergence theorems state hypotheses, not just results. Squeeze and subsequence arguments distinguish existence from value.
- All 26 authored worked examples read through separately from the answer table; arithmetic, signs, domain, normalization and limiting steps reviewed. The content oracle covers all fixed answer keys and selected identities/witnesses; it is authored in a separate implementation by the same assistant, not a blinded external reviewer.

## Remaining scope

A fully exhaustive proof course, all advanced variations (e.g. nth roots with variable index and trigonometric limit in lecture), all generators and source-shaped task families, exact-input adapters and learner trial are outside the current bounded arithmetic-to-sequence path. They must not be marked published or mastered by this change. If PM requires every lecture theorem, extend and validate a separate content follow-up.
