# Independent mathematical review

The integration reviewed all 26 explanations, the 77 worked steps and 104 authored question keys in both languages. The authored audit and the independent witnesses in `mathReview.test.ts` exercise separate paths. The executable witness checks one prompt per lesson. The table records the reasoning used to review the longer examples and remaining questions. A browser or numeric sample illustrates the analytical argument.

| Lesson | Independent worked witness and checks |
| --- | --- |
| Numbers | Place value gives 0 < 4 < 12 and 2 < 11 < 20. The example uses position on the number line rather than the language of immediate successors. |
| Arithmetic | 18 ÷ 6 = 3 since 6·3 = 18. Check the four answers by inverse operations or repeated addition. Division by zero has no unique quotient. |
| Signed numbers | −3−(−5)=2 and (−4)(−3)=12. Clarified the two minus signs and distinguished subtraction from adding the opposite. |
| Operation order | The parenthesis contributes 3. Multiplication and division in order give 6·2, leaving 12−3=9. |
| Fraction meaning | Divide both parts of 18/24 by 6. Multiply both parts of 2/3 by 4. A part count refers to a nonnegative integer numerator. |
| Fraction operations | On denominator 6, 3/6−2/6=1/6. Division by 4/5 is multiplication by 5/4. The other answers reduce by the greatest common divisor. |
| Powers | Cancel three factors from the five factors of 2. A minus outside the power differs from a negative base. Negative powers require a nonzero base. |
| Roots | Squaring −6 gives 36 and the principal square root is 6. The cube root preserves the sign. √(49/4)=7/2. |
| Symbols | Substituting −2 into 2x²−3x gives 8+6. Under the declared convention the natural numbers start at 1. |
| Brackets | Multiply both terms by −2. Difference of squares and the square of a binomial agree after multiplying all term pairs. |
| Like terms | The x² and x coefficients are 5 and 3. The degree is determined after cancellation, including cancellation of both cubic terms. |
| Cancellation | Factor x²−9, divide by x−3 only where nonzero, and retain the excluded value. Other cancellation questions preserve their original conditions. |
| Equations | Dividing −2x>4 by −2 yields x<−2. The distance question uses strict bounds and excludes both endpoints. |
| Functions | Intersect x≥2 with x≠3 for the worked domain. Evaluate at the specified input before writing graph coordinates. |
| Sequence notation | For (n+1)/n, indices 1, 2 and 4 yield 2, 3/2 and 5/4. The recursive example gives 2, 5, 8, 11. |
| Sequence properties | 1/(n+1)−1/n=−1/[n(n+1)]. For 2+1/n the sharp lower bound is the limit 2 and the sharp upper bound is the first term 3. Specified sharp bounds in the prompt because other bounds are valid. |
| Meaning of a limit | For 1/n<ε choose n≥floor(1/ε)+1. The strict thresholds for 1/n<1/10 and 3/n<1/4 are 11 and 13. The two constant parity subsequences refute convergence of (−1)^n. |
| Linear ratios | Dividing by n gives limit 3/2 in the example and ratios of leading coefficients in all four checks. The limiting denominators are nonzero. |
| Polynomial limits | The worked ratio has degree excess 1 and negative leading ratio, so it tends to −∞. Normalize after cancellation and classify the actual degrees. |
| Radical ratios | Extract n from √(4n²+3n) because n>0. The fourth-power example requires n² in both parts. Check signs of radicands and denominator limits. |
| Conjugates | The product of conjugates gives 2n in the worked numerator and a positive denominator. A constant surviving numerator gives zero, and reversing the subtraction reverses the sign. |
| Geometric and exponential | Divide both sums by 5^n in the example. For a base of magnitude below one the magnitudes tend to zero. Opposite unbounded parity subsequences of (−3)^n prevent an extended limit. |
| Logarithms | (e²)³=e⁶, so ln of the result is 6. Check log₂8 and log₃(1/9) through the corresponding powers. Positive arguments and suitable bases are required. |
| Euler limit | The example has uₙ=2/(n+1), vₙ=2n and product limit 4. The other three nontrivial exponents tend through products to −2, 10 and −1. All bases are eventually positive. |
| Convergence theorems | Squeeze (−1)^n/n between ±1/n. The recursive example is increasing and bounded by 2, and its limit solves L=(L+2)/2. Different parity limits rule out convergence. |
| Mixed methods | Conjugation yields 2/(3+3)=1/3 in the example. The four checks use leading terms, Euler, a constant after conjugation and exponential normalization respectively. |

## Three laboratory oracles

- For all 120 sequence positions, multiply the displayed mathematical model by n to obtain 2n+1. The strict threshold for distance below .01 is 101.
- For all 17 quarter-step points and all eight signed secant steps, compute the difference quotient directly from squares. The tangent line touches at x₀ because the difference between curve and line is (x−x₀)².
- For all 32 partitions and three sampling rules, compute the exact area from the triangle. Each strip contributes a missing or excess triangle of area (2/n)²/2. Midpoint sampling splits these triangles into equal differences.

The source of the authored material is Draft PR #353 at `30070b729ed623f7d10100e1619ea6662a5496bf`. The source of the lab models is Draft PR #352 at `da9b40c8942af60df8e671b2891c55042cb430bc`. The integration branch includes their reviewed content and model commits with cherry-pick trailers. This neutral review covers the public mathematical evidence.
