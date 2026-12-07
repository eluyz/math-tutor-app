# MT-V2-008 — future laboratory specifications (PL/EN)

Status: design only. None of the following proposals changes registry IDs, enables practice, creates mastery evidence or enters production. Proposed future identifiers are deliberately not registered. Use the existing subject/category/competency mappings at integration time. Each lab follows the same prediction → native control → diagram + exact readings → explanation → paper/self-check pattern. All copy below is bilingual; further UI labels must be translated before acceptance.

## 1. Macierze i wyznaczniki / Matrices and determinants
- Existing anchors: mathematics.matrices, mathematics.determinants; M01–14. Proposed preset: determinant-orientation.
- Controls: column vectors u=(a,c), v=(b,d), integers −3…3; swap columns and reset. Draw both arrows and parallelogram with labelled x/y axes, equal unit scales, orientation arrow; dependent vectors produce a segment or point, not a filled polygon.
- Readings: A=[[a,b],[c,d]], det=ad−bc, area=|det|, orientation positive/negative/degenerate. Accessible labels: „Wektor u / Vector u”, „Zamień kolumny / Swap columns”.
- PL: Przewidź, co zrobi zamiana kolumn z polem i znakiem. Wyznacznik mierzy pole ze znakiem, nie długość wektora. Czy det=0 znaczy, że każdy element jest zerem?
- EN: Predict the effect of swapping columns on area and sign. The determinant measures signed area, not vector length. Does det=0 mean every entry is zero?
- Answer / odpowiedź: no/nie; u=(1,2), v=(2,4) are dependent. Oracle: identity → 1, swapped identity → −1, dependent example → 0, zero matrix → 0. Check product order and matrix columns against the plotted vectors.

## 2. Układy równań / Linear systems
- Existing anchor: mathematics.systems; U01–08. Proposed preset: line-intersections.
- Controls: m₁,m₂,b₁,b₂ integers −3…3 for y=mᵢx+bᵢ. Draw both lines, intersection if any; use different dash patterns, equal scales and a numerical out-of-view message. This bounded preset excludes vertical lines; a later implicit-line preset may cover them.
- Readings: Δm=m₁−m₂, Δb=b₂−b₁, x=Δb/Δm only when Δm≠0; y=m₁x+b₁. Otherwise equal intercepts → infinitely many solutions, unequal → none. Exact classification using integers; exact fractional display for unique solution.
- PL: Przewidź liczbę rozwiązań przed zmianą nachylenia. Rozwiązanie spełnia oba równania. Co się stanie, gdy nachylenia są równe, a wyrazy wolne różne?
- EN: Predict the solution count before changing a slope. A solution satisfies both equations. What happens when slopes agree but intercepts differ?
- Answer: zero solutions / brak rozwiązań. Oracle: y=x+1 and y=−x+3 → (1,2); y=x and y=x+1 → none; same line → infinite. Never show an infinite coordinate or a fabricated intersection.

## 3. Funkcje / Functions
- Anchor: mathematics.functions; F01–07. Proposed preset: graph-domain-range.
- Controls: h,k ∈ integers −2…2 in f(x)=(x−h)²+k; bounded domain x∈[−2,2] or (−2,2], toggle left endpoint; move x in increments 0.25, disallow excluded endpoint. Graph shift, vertex, open/closed endpoint symbols.
- Readings: domain interval, f(x), vertex, infimum/supremum and whether attained. Calculate extrema from included endpoints, vertex within domain, and endpoint limiting values; when equal endpoint values occur, inclusion of either attains the maximum. Display interval brackets accordingly.
- PL: Przewidź wpływ h i k na wykres. Punkt otwarty nie należy do dziedziny; zakres wartości zależy od tego, czy ta sama wartość występuje gdzie indziej. Czy usunięcie lewego końca zawsze zmienia zbiór wartości?
- EN: Predict how h and k move the graph. An open endpoint is excluded from the domain; the range depends on whether its value occurs elsewhere. Does removing the left endpoint always change the range?
- Answer: no/nie, h=k=0 gives range [0,4] even for (−2,2]. Oracle: h=2,k=0, (−2,2] → [0,16); h=−2,k=0, (−2,2] → (0,16]. Do not mark missing endpoints as values.

## 4. Granice funkcji / Function limits
- Anchor: mathematics.function-limits; G01–08. Proposed preset: one-sided-hole.
- Controls: c integer −2…2; side left/right; δ∈{1,1/2,1/4,1/8,1/16}; point value p optional undefined or integer −3…5; optional jump j∈{0,1,2}. f(x)=x+c for x<0, x+c+j for x>0, f(0)=p only if defined.
- Graph: separate branches, open limiting endpoints, filled isolated point only when defined; no connecting path through a hole/jump.
- Readings: x=±δ, f(x), left limit c, right limit c+j, f(0), two-sided existence iff j=0. Distinguish finite approximations from exact limits.
- PL: Zanim zmienisz stronę, przewidź wartości granic. Granica nie zależy od wartości w samym punkcie. Czy przy j=0 i p≠c granica istnieje?
- EN: Predict the one-sided limits before switching sides. The limit does not depend on the value at the point itself. Does the limit exist when j=0 and p≠c?
- Answer: yes/tak, limit=c. Oracle c=2,j=0,p=5 → limit 2; j=1 → no two-sided limit; undefined p does not affect either. Do not equate missing value with zero.

## 5. Funkcje dwóch zmiennych / Two-variable functions
- Anchor: W01–03; registry has no separate two-variable category at #350, so map through verified competencies later. Proposed preset: bowl-saddle-slices.
- Controls: σ=+1 or −1 in f(x,y)=x²+σy², x,y∈[−2,2] step .25, contour level k∈[−4,4] step .5. Show labelled coordinate plane/contour and two slice plots; do not require WebGL. Use distinct styles and numerical slice values. Clip contours to domain; k=0 saddle gives intersecting lines, bowl gives a point; negative bowl levels are empty.
- Readings: f(x,y), gradient (2x,2σy), Hessian diag(2,2σ), determinant 4σ; origin classification. Slices y=y₀ and x=x₀ with selected point in both.
- PL: Przewidź, czy obie przekrojowe krzywe otwierają się w górę. Jeden przekrój nie wystarcza do klasyfikacji ekstremum. Dlaczego początek siodła nie jest minimum?
- EN: Predict whether both slices open upwards. One slice cannot classify an extremum. Why is the saddle origin not a minimum?
- Answer: along y=0 values are positive for x≠0; along x=0 values are negative for y≠0. / Wzdłuż y=0 wartości są dodatnie, wzdłuż x=0 ujemne. Oracle (1,2): bowl 5, saddle −3, gradients (2,4)/(2,−4); both gradients zero at origin, different classifications.

## 6. Statystyka / Statistics
- Anchors: statistics.data-tables, statistics.mean, statistics.median, statistics.dispersion, statistics.interpretation; existing practice remains separate. Proposed preset: outlier-and-frequency.
- Controls: fixed observations [1,2,2,3,z], z∈integers −10…20; editable last value only, optional toggle between count and relative-frequency chart. Display ordered values, dot plot and frequency table with zero-baseline bars, count/relative frequency axis labels.
- Readings: n=5, sum, mean, median after sorting, population variance (divide by 5), count and exact fraction for each distinct value. No assumption that last item is always largest.
- PL: Przewidź reakcję średniej i mediany po zmianie z. Średnia wykorzystuje wszystkie wartości, mediana ich kolejność. Co zmieni się przy przejściu z z=4 do z=14?
- EN: Predict the response of the mean and median when z changes. The mean uses all values; the median uses their ordering. What changes from z=4 to z=14?
- Answer: mean 2.4→4.4, median stays 2 / średnia 2,4→4,4, mediana 2. Oracle z=2 → frequency of 2 is 3/5, variance 0.4; z=4 → variance 1.04; z=−10 → median 2. Check count conservation and proportions sum to one.

## 7. Prawdopodobieństwo / Probability
- Advanced statistics topic, no playable binding confirmed in #350; proposed preset: finite-probability-and-frequency. Do not register as available.
- Controls: r red and b blue balls each integer 0…10, require r+b≥1; replacement model fixed and stated. Trial count 10, 50, 100, 500; explicit Run/Reset with deterministic seeded PRNG and disclosed seed. Changing composition invalidates old sample; no automatic resampling on locale change.
- Show urn via labelled counts/patterns, theoretical versus observed red share with zero baseline, explicit trial count and seed. Readings: P(red)=r/(r+b), observed successes K/N only after N>0, difference K/N−P(red). State independence under the model, not a guarantee of matching frequencies.
- PL: Przewidź, czy 50 prób musi dać dokładnie prawdopodobieństwo modelowe. Częstość empiryczna może się różnić; większa liczba prób zwykle stabilizuje wynik, lecz pojedynczy przebieg nie musi poprawiać się monotonicznie.
- EN: Predict whether 50 trials must reproduce the theoretical probability exactly. Empirical frequency can differ; more trials tend to stabilize it, but a single run need not improve monotonically.
- Question / pytanie: 3 red and 1 blue: must 10 draws give exactly 7.5 red? / 3 czerwone i 1 niebieska: czy 10 losowań musi dać dokładnie 7,5 czerwonych?
- Answer: no, K is an integer; P=3/4. / Nie, K jest całkowite; P=3/4. Oracle r=0 → K=0, b=0 → K=N, r=b=0 invalid. Test reproducibility, boundaries and no divide by zero. No tests assuming exact empirical convergence.

## Shared acceptance gates
- Native keyboard controls with labels, focus visibility, 44 px control targets, no pointer-only manipulation; numeric readings and explanations independent of SVG/color.
- 320/375/390/768/1280 px, 200% zoom, no document horizontal overflow; keyboard Tab, arrows, Home/End, Enter/Space; Polish and English with unchanged interaction state.
- Use Focus Studio tokens, distinct shapes/dash styles; no decorative animations. Graph geometry and numeric outputs derived from the same bounded model.
- Independent analytical oracles and invalid-input tests; explicitly label approximation, domain, units and excluded cases. No arbitrary expression parser or parallel answer grading. Exploration and self-check do not count as assessment.
