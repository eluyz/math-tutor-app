# V2 stack disposition plan

At the integration baseline #361, the following thirteen PRs were open drafts. The release reviewer should recheck their heads, destinations and comparison diffs immediately before acting.

| PRs | Role | Proposed treatment after explicit release approval |
| --- | --- | --- |
| #349, #350, #351 | Discovery, registry and navigation. Current linear bases are `main`, #349 and #350. | Review in that order. Record the exact heads and use an ancestry-preserving strategy if reviewing the commits as a stack. |
| #355, #358, #361 | Integration layers for runner, evidence, and full catalogue. The bases are #351, #355 and #358. | Review successively. Verify that each resulting comparison shows only the intended layer after its parent lands. |
| #352, #353 | Lab and authored-lesson inputs to #355 | Check semantic equivalence against #355 and the audit. #352 commits carry source provenance. #353 contributes the accepted lesson scope through integration commits rather than its exact head ancestry. Capture any excluded changes before later disposition. |
| #354, #356 | Evidence specification and matrix/determinant input to #358 | Check source commit provenance and final behavior in #358. Retain the source discussion and mark the PRs integrated only after the release commit contains their accepted scope. |
| #357, #359, #360 | Linear algebra laboratories, catalogue mapping and remaining labs, brought into #361 | Verify source commit provenance and integration adjustments. Use #361 as the implementation review. Record any intentionally excluded scope before later disposition. |
| MT-V2-010/011 Draft | Final integration based on #361 | Verify individual acceptance, exact-head CI and owner UAT. MT-V2-012 owns the separate release decision. |

Before a future merge, compare each open input's head against the pinned source SHA. For cherry-picked ranges compare patch IDs and changed files, then use mathematical and UI audits for intentionally adapted work. Save the original PR links in the release record. Take approval separately for merging, changing bases, closing superseded drafts and deploying. Preserve the existing Pages conditions throughout. This document proposes actions only.
