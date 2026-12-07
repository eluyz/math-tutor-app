# MT-V2-004 — Beginner prerequisite map / Mapa wymagań wstępnych

Base: `1bf1483265475261d0c5fe8f13819de3192411e2` (Draft #350, branch `mt-v2-002-registry`). Content-only branch. No publishing or learner-state writes.

## Ordered path / Kolejność

IDs below have the prefix `mathematics.beginner-`. Edges point from a lesson to its direct prerequisites; transitive prerequisites are inherited. This is a recommended study path, not a navigation lock. There is one root. Every lesson is reachable from the final mixed-method lesson through prerequisite edges.

| # | Content ID suffix | PL / EN | Direct prerequisites |
|---:|---|---|---|
| 1 | `number-sense` | Liczby, zero i porównywanie / Numbers, zero and comparison | — |
| 2 | `arithmetic` | Cztery działania / Four operations | `number-sense` |
| 3 | `signed` | Liczby ze znakiem / Signed numbers | `arithmetic` |
| 4 | `order` | Kolejność działań i grupowanie / Order of operations and grouping | `signed` |
| 5 | `fraction-meaning` | Ułamek i ułamki równoważne / Fractions and equivalent fractions | `order` |
| 6 | `fraction-operations` | Działania na ułamkach / Fraction operations | `fraction-meaning` |
| 7 | `powers` | Potęgi i wykładniki / Powers and exponents | `fraction-operations` |
| 8 | `roots` | Pierwiastki, wartość bezwzględna / Roots and absolute value | `powers` |
| 9 | `symbols` | Litery i zapis matematyczny / Letters and mathematical notation | `order`, `fraction-operations`, `powers`, `roots` |
| 10 | `brackets` | Nawiasy i rozdzielność / Parentheses and distributivity | `symbols` |
| 11 | `like-terms` | Wyrazy podobne i iloczyny algebraiczne / Like terms and algebraic products | `brackets`, `powers` |
| 12 | `factor-cancel` | Czynniki, skracanie i dziedzina / Factors, cancellation and domain restrictions | `like-terms`, `fraction-operations` |
| 13 | `equations` | Równania, nierówności i odległość / Equations, inequalities and distance | `factor-cancel`, `signed` |
| 14 | `functions` | Funkcja, argument i dziedzina / Function, input and domain | `equations`, `roots`, `symbols` |
| 15 | `sequence-notation` | Ciąg i indeks wyrazu / Sequences and term indices | `functions`, `powers`, `fraction-operations` |
| 16 | `sequence-properties` | Monotoniczność i ograniczoność / Monotonicity and boundedness | `sequence-notation`, `equations` |
| 17 | `limit-meaning` | Co oznacza granica ciągu / What a sequence limit means | `sequence-properties`, `equations` |
| 18 | `linear-ratio` | Granica ilorazu liniowego / Limit of a linear ratio | `limit-meaning`, `factor-cancel` |
| 19 | `polynomial-limits` | Wielomiany i ilorazy różnych stopni / Polynomials and ratios of different degrees | `linear-ratio`, `like-terms`, `powers` |
| 20 | `radical-ratio` | Granice ilorazów z pierwiastkami / Limits of ratios involving roots | `polynomial-limits`, `roots` |
| 21 | `conjugate` | Sprzężenie i postać ∞−∞ / Conjugates and the ∞−∞ form | `radical-ratio`, `brackets` |
| 22 | `geometric-exponential` | Ciągi geometryczne i ilorazy wykładnicze / Geometric sequences and exponential ratios | `polynomial-limits`, `sequence-notation` |
| 23 | `logarithms` | Funkcja wykładnicza i logarytm / Exponential function and logarithm | `geometric-exponential`, `functions` |
| 24 | `euler` | Liczba e i granice typu 1^∞ / Euler's number and 1^∞ limits | `geometric-exponential`, `functions`, `factor-cancel`, `logarithms` |
| 25 | `convergence-theorems` | Twierdzenia o zbieżności i podciągi / Convergence theorems and subsequences | `limit-meaning`, `sequence-properties`, `geometric-exponential` |
| 26 | `mixed-limits` | Dobór metody granicy – zadania mieszane / Choosing a limit method – mixed problems | `conjugate`, `euler`, `convergence-theorems` |

## Instructional units

- 1–8: arithmetic and numeracy. Read the number and operation, preserve signs, evaluate grouping, work with fractions, powers and roots. Do not start algebra without distinguishing addition from multiplication.
- 9–13: notation, distributivity, like terms, factoring and reversible operations. Learners must be able to explain why an equality is valid on its domain and why negative division reverses inequalities.
- 14–17: input/output, indexed terms, monotonicity, boundedness and meaning of limits, including strict epsilon and divergence. Interpret plots as discrete illustrations, not proofs.
- 18–22: ratio of linears, degrees, radical ratios, conjugation, and geometric/exponential growth.
- 23–26: logarithm bridge, Euler form, convergence theorems, method transfer. Logarithms and real exponents come before the Euler theorem.

## Lesson contract

[beginner-path.json](../../../src/learning/content/beginner-path.json) contains 26 content objects (schemaVersion 1). Stable content and question IDs are separate from translated strings and from generated content keys. Every lesson has exactly six registry-compatible stage IDs:

| Stage | Learner action | Presentation requirement |
|---|---|---|
| foundations | Read definition, symbols, and common error/correction | Plain bilingual language; distinguish identity vs limit, domain, and assumptions |
| intuition | Predict or draw a simple relationship | Ask for prediction before revealing explanation; paper or nonvisual equivalent |
| example | Work through a calculation | Reveal one step at a time; each has the calculation and an explanation of legality |
| guided | Answer a new question with two optional targeted hints | On error offer a diagnostic probe; do not infer cause from answer alone; reveal worked solution only on request/after attempt |
| independent | Two distinct fresh paper questions and explicit method prompt | Hide hints, answers and method suggestion until submission; preserve first-attempt status |
| retention | Fresh delayed paper transfer | No previous hint/answer; ask for reason before displaying solution |

PL and EN use identical mathematical identities. The content data is plain text, not HTML or LaTeX; renderer must safely present comparison signs, Unicode subscripts/superscripts and accessible math. Render grouping explicitly rather than evaluating strings. For mixed lessons do not show family/method labels before the response.

## Mastery / Kryteria opanowania

The thresholds below are proposed by LEARNING_MODEL.md, not validated learner outcomes. They apply **per narrow skill**, not broad category membership.

1. Two distinct previously unseen independent items, both correct on the first attempt without any hint, reveal, retry or guided mode.
2. A valid paper explanation of the operation/method, including the relevant domain or theorem condition. Self-checking is not automated proof of reasoning.
3. At least one new delayed, unaided, first-attempt transfer with valid method. Proposed review offsets 1, 3, 7, 14 local calendar days, aligned with the V2 proposal; MT-V2-007 owns actual schedule and evidence.
4. Reading, lab exploration, hint-supported success and correct repeated content keys remain learning activity, never independent mastery.
5. On a gap, retain prior evidence, offer the directly related prerequisite, and use a different task on reassessment. Do not lock access to other lessons.

For the supplied static questions, the user must self-review on paper. If a question has already been viewed, revealed, or solved in another role, it is not fresh. Use existing validated seeded tasks where available; where no validated engine matches, keep the content as teaching-only and do not award demonstrated status automatically.

## Source and verification

[Source trace](SOURCE_TRACE.md) maps methods to the university worksheet and C01–C06; [integration handoff](INTEGRATION.md) describes the non-implemented runtime work. The separate [check-content.mjs](check-content.mjs) performs structural and answer/identity checks without production imports.

Scope deliberately stops at sequence limits. Full formal real-analysis proofs (including construction of real exponentiation, completeness, logarithm limit and monotone convergence theorem) are not assumed as beginner prerequisites; standard theorems are explicitly named with hypotheses and applied. They are not falsely presented as finite numeric proofs. The path is not a claim of exhaustive syllabus coverage, published content, or student learning outcomes.
