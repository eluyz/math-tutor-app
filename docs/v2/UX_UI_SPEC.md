# Focus Studio interaction specification

The shell uses the existing sum mark and math/tutor wordmark, system type, the CSS variables in src/redesign.css, white surfaces, emerald selection and the current focus token. Desktop places a single primary lesson action beside a mathematical figure. Three cards offer a specific exploration each. The catalogue is secondary. Mobile moves navigation into a labelled menu and stacks the feature card. At 320 px mathematical content, actions and lesson stages reflow independently.

The path leads from a familiar paper-and-fractions example to a graph, a worked limit, a method choice, an exact-answer task and a review plan. Full-width task content follows the subject header. A six-stop navigation compresses ten instructional functions into readable units. Focus mode removes the side navigation and retains the exit and language controls. Back/forward uses fragment history. Opening a destination focuses its heading. Buttons and links retain visible keyboard focus. Status regions announce corrections. Fraction bars are native MathML. A lab exposes readings as text and changes continuously via a native range control. The SVG is supplementary to the labelled control, readings and analytic explanation.

## Laboratory design inventory

| Topic | Learner changes | Observable relationship and paper question |
| --- | --- | --- |
| Matrices and determinants | Move one column vector | Signed area, orientation and zero area at dependence. Predict the effect of exchanging columns. |
| Linear systems | Vary a line intercept and slope | Compare intersection, parallel and coincident cases with elimination/rank. What changes the solution count? |
| Sequence limits (pilot) | Move the integer index | Discrete terms approach y=2. Give an index after which the distance is below a chosen tolerance. |
| Functions and graphs | Translate a graph or move a domain endpoint | Compare value, domain and range. Decide whether an endpoint is included. |
| Function limits | Approach a hole from each side | Compare one-sided values with a separately displayed point value. Can the two-sided limit exist? |
| Derivative (pilot) | Move the point on x² | Tangent slope 2x changes sign. Locate a horizontal tangent and explain via secant slopes. |
| Integral (pilot) | Refine a left partition of [0,2] | Sum grows toward the exact triangle area. Account for the missing triangular pieces. |
| Two-variable functions | Move parallel slices and a contour level | Contrast bowl and saddle at a stationary point. Why can one slice mislead? |
| Statistics and probability | Change a count or one extreme observation | Compare exact relative frequency, mean and median. Distinguish observed share from assumed model probability. |

Production lab acceptance requires a statement of the domain, labelled input, a nonvisual numerical reading, a prediction and a reason. Draw continuous curves only for continuous domains and discrete points for sequence terms. Keep dash/shape distinctions where colors repeat. Test keyboard interaction, focus on navigation, text zoom, narrow widths and reduced motion. Current captures and verification limits are in [Test strategy](TEST_STRATEGY.md).

## Production shell (MT-V2-003)

The home view pairs a Focus Studio introduction with a sequence figure on wider screens and keeps the existing quick-start exercise within reach. The subject row keeps all four subject statuses visible. Six mode controls respond to the subject. Catalogue entries display practice availability separately from the course outline. The review view describes the planned queue and the progress view shows existing records only.

The mobile shell wraps the modes in a grid and moves quick start above the practice introduction. Focus mode hides the subject and mode navigation while keeping the exit, language picker and workspace reachable. Accepted route changes focus the destination heading, and the short panel transition respects reduced motion. The lab retains the prototype's keyboard-operable range controls and numeric readings.

[Desktop home](screenshots/navigation/home-1280-pl.png) · [Mobile home](screenshots/navigation/home-390-en.png) · [Laboratory](screenshots/navigation/lab-1280-pl.png)

### Interface copy standard

Name views and controls by their function. Use short, specific labels and state what an action does. Use the same standard in Polish and English. Omit marketing slogans, motivational filler, decorative labels and copy that repeats information already visible. Keep complete mathematical explanations, instructions for calculations and feedback that helps learners diagnose an error or choose a method.

## Lesson runner acceptance

A compact home keeps the first learning and practice actions visible. The lesson header shows the current stage and a keyboard-operable selector. At 375×812 a simple exercise presents its prompt, answer and Check together. Complex forms and worked steps can scroll naturally. Use structural MathML for displayed fractions, roots, powers and limit notation, with readable linear wording for authored prose. Check hints and worked solutions appear on explicit action. Offer a whole-solution view along with step-by-step explanation. Keep paper self-check labels explicit in both languages, preserve the current response on language changes and keep focus and reduced motion behavior testable.

## Catalogue and progress refinement

Use **Learn**, **Progress**, **Catalogue**, **Task types** and **Result** on the appropriate controls, with matching concise Polish labels. Keep the compact lesson menu and language switch available at mobile widths. Show the problem, result field and Check on a simple 375×812 lesson. Give principal formulas 24–32 px and contain any horizontal movement inside very wide mathematical content. Keep explicit solution reveal and assistance recording. Show the last lesson title and stage independently of the most recent view. Catalogue entries open their actual route or show planned status. The progress view puts learning evidence ahead of separate session and exam histories.

## Mathematical notation

Use the shared MathML presentation for formulas in both languages and preserve prose around them. Reuse typed tables, plots and answer fields where the task already supplies structured data. Display matrices with aligned rows and full brackets, determinants with vertical bars, and simultaneous equations in aligned rows under one brace. Keep successive transformations on separate lines. Render fractions as stacked numerator and denominator, write scripts at their intended positions and extend radical bars over the entire operand. Show the approach below a limit, attach bounds to integrals and sums, preserve derivative marks, and keep the original absolute-value and interval endpoints. Check grouping and order of operations against the source formula. Long formulas may scroll within the formula area at narrow widths. The surrounding page must reflow. Raw generator serialization belongs in test fixtures and accepted input formats. Treat a visible raw-format fallback in learner-facing content as a release defect.
