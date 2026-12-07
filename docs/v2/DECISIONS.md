# Decisions for MT-V2-001

| Decision | Basis | Consequence / revisit point |
| --- | --- | --- |
| Keep the existing app as the mathematical and release baseline | Exact rational grading, seeded finite pools, bilingual solutions, exams and regressions already exist. | Integrate through subject adapters. A new task family still needs an independent oracle. |
| Separate development-only HTML entry | Product navigation, Pages and user data must be insulated. | Run Vite from the repo root. Prototype screenshots and source are review artifacts. Production build retains its original entry. |
| Model subjects separately from modes | Statistics and planned subjects have different readiness. | Reuse current statuses and per-topic availability. Refresh bindings after relevant PRs land. |
| Use one complete beginner sequence pilot | Learner needs an end-to-end experience to evaluate method choice, errors and transfer. | Six navigable screens cover ten instructional functions. Catalogue breadth is documented separately. |
| Use calendar offsets +1/+3/+7/+14 from first independent success | The brief specifies days after learning. The reference advances intervals after due successes, yielding different absolute dates. | Show dates in the pilot session. Define late review, lapse and rescheduling in 007. |
| Keep a reading bookmark local and learning evidence in session memory for discovery | Users need resume without contaminating current histories. | The prototype names the scope of its counters and labels its example schedule. Reload clears scores and schedule. |
| Keep mastery unconfirmed until delayed transfer and method justification | One correct number or an opened page is weak evidence. | Proposed product threshold is two unseen independent variants plus delayed transfer. Calibrate with real beginner observations. |
| Keep Focus Studio tokens and the existing sum wordmark | Approved visual language and accessibility treatments already exist. | No web fonts, theme dependencies or external graph service. Use native inputs, MathML and parameterized vector plots. |
| Retire entry points in a later task | Removing an editor during a live session can lose unsaved notes. | Paper-first prototype now. Future retirement follows both practice and exam dependencies. |
| Deliver one draft against main | Discovery is a review milestone. | Future release, deployment and full curriculum acceptance have separate decisions. |

## Interface copy (MT-V2-003)

Use concise, functional wording in both PL and EN. Titles identify the destination and buttons identify the action. Remove promotional and motivational slogans, filler and redundant explanations from the shell. Preserve the instructional detail required to understand a concept, perform a calculation or learn from feedback. Apply this standard to new and revised views.

## Reuse first (MT-V2-005)

Use existing teaching content, exercise families, task identities, answer fields, graders, hints and solution steps whenever a reviewed task matches the lesson objective and difficulty. Store a reference to that task and its family in the registry. Add authored material for prerequisite explanations, method selection and practice gaps. Paper self-check uses reference reasoning for comparison and supplies no automated mastery evidence.
