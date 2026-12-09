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

## Learning evidence and reviews (MT-V2-006/007)

Versioned IndexedDB owns learning evidence under a separate origin-local database. Reserve a canonical existing task identity before presentation in the lesson runner. Audit reading and paper self-check independently from scored work. A retry or a correction of a previously seen item cannot earn fresh independent evidence. Existing exercise and exam histories remain independent records.

Use the linear sequence limit pilot for the four-offset queue. Its closed rubric verifies a normalization and justification within one task form. The pool supports that bounded review, with no distinct transfer form certified for mastery. Show limited evidence and leave demonstration unset. Matrix coverage labels distinguish related and partial practice. The review time zone is acquired when the cycle starts and pinned for that cycle. All thresholds and the device-clock model are pilot assumptions.

Load lesson bodies, the runner and laboratories on demand. Check that the generated compact catalogue matches the authored lists in CI.

## Catalogue, lab presentation and progress (MT-V2-INT-03)

Treat the #359 manifest as the route and family reference map. Preserve the 60 existing lesson identities, original narrow assessments and all existing generator identities. Use catalog-backed routes for the other 52 topics. A route can label partial assessment and draw practice from the same existing families as another route. Shared question keys keep their existing evidence identity. Statistics keeps its native adapter and six playable topics.

Share lab frames and numeric readings across all nine labs. Keep their mathematical models and separate plot geometry. Store the last lesson and last view separately. Resume names the lesson and stage even after a catalogue or lab visit.

Use native MathML for supported formulas, overflow containment within large formulas and local matrix tables. Bound the principal formula size to 24–32 px. Complete solutions require deliberate action and follow the existing help protocol.

Read learning evidence from the existing database. Count assisted and independent results separately. Repeat practice without independent credit cannot inflate the assisted count unless guidance, help or correction occurred. Keep historical practice and exams separate. Verified mastery requires a validated transfer policy and sufficient evidence.


## Assisted study and worked variants

Anchor the foundation, intuition and example stages of a reference lesson to one existing task ID. Reserve its exposure and exclude that content key from independent practice. A learner can open help before a valid response by explicitly switching to guided study. Ordinary retention and mixed practice are recorded as practice. Verified review keeps its own policy and due clock. Share native task visuals, localized matrix hints and diagnoses with the practice app.

## Shared mathematical presentation (MT-V2-012-FIX-01)

Use existing typed task visuals and the shared MathML renderer for written formulas. Format notation at the presentation boundary and keep generated task data, answer syntax, identifiers and grading intact. Split mixed-language strings into prose and formula spans. Preserve grouping and the distinction between simultaneous equations and successive transformations. Test semantic structure and rendered geometry in Chromium, then confirm the iPhone view during owner acceptance. [Mathematical notation](UX_UI_SPEC.md#mathematical-notation)
