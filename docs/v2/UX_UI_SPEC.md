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
