# Delivery sequence after discovery

Each row is a separately reviewable task. Dependencies reference MT-V2 task suffixes. Acceptance applies to a bounded deliverable, with current main and fresh evidence recorded in each PR.

| Task | Deliverable | Depends on | Acceptance evidence | Primary risk | Parallel work |
| --- | --- | --- | --- | --- | --- |
| MT-V2-002 | Stable lesson/skill schema and registry audit | 001 | Join subject/skill/family IDs against main, validate missing references, duplicate IDs, cycles and absent PL/EN fields. Existing task identities round-trip. | Registry drift from open content PRs | UX investigation for 003 |
| MT-V2-003 | Subject-aware navigation and Focus Studio shell | 001, 002 for binding | Six modes, four subjects and restore route. Test dirty answers, session/exam locks, keyboard and seven widths. | Lost drafts or exam exit | 004 and 008 after schema |
| MT-V2-004 | Beginner prerequisite map and bilingual explanations | 002 | Walk number sense → fractions → first limit without unexplained notation. Check every pilot prerequisite and accessible worked example. | Prerequisite gaps disguised by familiar vocabulary | 003, 008 |
| MT-V2-005 | Lesson runner, guide and independent sequence pilot | 003, 004 | Same variant survives locale switch. Exact old grader handles correct/wrong/invalid/equivalent answers. Solution explains every transformation. | Duplicated grading or early reveal | 006 contract work |
| MT-V2-006 | Local learning evidence and mastery projection | 002, 005 | Views, assisted responses, fresh independent responses and delayed transfer are distinguishable. Idempotent writes, storage failure, two tabs and legacy histories tested. | Overstated mastery | 008 lab expansion |
| MT-V2-007 | Due review queue and return flow | 006 | Day +1/+3/+7/+14 due by local calendar, including DST, late completion and lapse. Retrying an event cannot add a second review. | Date shifts and repeated credit | 009 |
| MT-V2-008 | Accessible lab components and presets | 002 | Nine presets are integrated. Preserve independent oracles, keyboard controls, numeric equivalents and prediction prompts. Define remaining labs against real curricular needs. | Misleading samples, axes or approximation | 003, 004, 006 |
| MT-V2-009 | Progress dashboard and next action | 003, 006 | Integrated in INT-03. Show recorded evidence and explicit empty or unavailable states. Separate legacy sessions, exam reports, reading and mastery. Reconcile counts after repeated submissions. | Double counting | 007, 010 |
| MT-V2-010 | Practice/exam integration across subjects | 003, 005 | Preserve deterministic selection, config capacity, exam timer/lock and post-submit reports. Only supported statistics lessons/levels selectable. | Unsupported topic or teaching help during exam | 007, 009 |
| MT-V2-011 | Retire scratchpad from main UI | 003, 010 | Test active-draft handoff, paper guidance, retained storage, answer guards, solution reachability and exam isolation. Document rollback. | Loss of live notes or generic draft warnings | Final content review |
| MT-V2-012 | Pilot acceptance and release decision | 004–011 | Exact-SHA CI, math review, bilingual mobile/desktop evidence, real assistive technology and beginner walkthrough. Record go/hold with unresolved risks. | Mistaking limited pilot success for complete curriculum | Prepare QA fixtures earlier |

The first engineering dependency is 002. Educational copy and the lab design can then progress alongside navigation. Persistent scheduling and progress both consume the same evidence contract. Neither should define mastery independently.


## Current integration

MT-V2-INT-03 connected the mathematical catalogue and native Statistics routes, integrated nine labs and added the MT-V2-009 dashboard. MT-V2-010 joins native mathematics practice and exams to the same exposure ledger. It records result evidence for the existing linear sequence pilot only, and exam exposure does not affect scores or review schedules. MT-V2-011 uses paper for any new practice or exam at the default build and keeps a separate rollback build. MT-V2-012 owns the [private owner walkthrough and decision](PILOT_ACCEPTANCE.md).
