# MT-V2-006/007 — Learning evidence, mastery and spaced repetition

Status: proposed technical design, not an implementation or release acceptance. Base: PR #351, e6d5267bd0c7c06d42775aec3a8cd4d24f893705 (branch mt-v2-003-navigation). Implementation BLOCKED until MT-V2-005 is accepted and its actual runner contracts have been reconciled. This document alone does not publish any lesson, change a storage key, or enable review. MT-V2-006 owns evidence and projection; 007 consumes it; 009 reads it; 010 may later add adapters. No XP, badges, rankings, server, accounts or scratchpad changes.

This document records the original design. The [current architecture](../ARCHITECTURE.md#native-practice-and-exam-evidence) describes the shipped integration boundaries for Math practice, exam exposure and the single review pilot.

## 1. Verified baseline and boundary

| Source at base | Observation / consequence |
| --- | --- |
| [LEARNING_MODEL](../LEARNING_MODEL.md), [DECISIONS](../DECISIONS.md), [ROADMAP](../ROADMAP.md) | Two distinct unseen independent variants, verified method and delayed transfer; dates +1/+3/+7/+14 from FIRST independent success, not successive intervals; thresholds proposed, not empirically validated. |
| [ARCHITECTURE](../ARCHITECTURE.md), [INTEGRATION_PLAN](../INTEGRATION_PLAN.md), [PRODUCT_SPEC](../PRODUCT_SPEC.md) | Existing graders remain authority; lesson views/bookmarks and existing histories are independent; static local app, no new grading engine. |
| [contracts.ts](../../../src/learning/contracts.ts), [registry.ts](../../../src/learning/registry.ts), [validateRegistry.ts](../../../src/learning/validateRegistry.ts) | LearningEvidence union has viewed/attempt, outcome, firstResponse, assistance, context, method; MasteryStatus = unknown/developing/demonstrated. PracticeInstance math has taskId/contentKey; stats has seed. ReviewTarget has skillId/practice. No persistence yet. Registry validates references/levels, not learner evidence. |
| [generators.ts](../../../src/generators.ts) | Math contentKey is whitespace-normalized original question; generator's seen set can reset on pool exhaustion. Task ID includes family/level/parameters; locale must not make new identity. |
| [session.ts](../../../src/session.ts), [progress/model.ts](../../../src/progress/model.ts), [progress/storage.ts](../../../src/progress/storage.ts), [progress/useProgress.ts](../../../src/progress/useProgress.ts) | Ten-question completed sessions, first valid main result only, max 200; math-tutor.progress.v1. Summaries retain templateId/outcome, not contentKey, hints or method. Fresh-read merge is not a concurrent transaction. |
| [exam/model.ts](../../../src/exam/model.ts), [exam/history.ts](../../../src/exam/history.ts) | 5/10/20 questions, distinct contentKeys per exam, timer/lock and final submission; reports max 50, math-tutor.exam-history.v1; no per-item identity/assistance in persisted report. |
| [StatisticsPractice.tsx](../../../src/statistics/StatisticsPractice.tsx), [practiceModel.ts](../../../src/statistics/practiceModel.ts) | Statistics memory-only; separate grading adapters, uint32 seeds reset on lesson/level changes; seeds alone cannot prove unseen content. Six playable topics at this SHA, not six published V2 paths. |
| [LESSON_SKILL_REGISTRY](../LESSON_SKILL_REGISTRY.md), [CURRICULUM_MAPPING](../CURRICULUM_MAPPING.md) | Category skill is broad index; 64 competency mappings and prerequisites are NOT evidence. The narrow pilot mathematics.finite-rational-limit binds sequence-rational/easy; mathematics.sequence-notation has no practice binding. Pilot availability prototype, not published. |
| [UX_UI_SPEC](../UX_UI_SPEC.md), [TEST_STRATEGY](../TEST_STRATEGY.md), [STATUS](../STATUS.md) | Review is a planned view; progress uses current records. Paper-first, PL/EN and no exam bypass. Existing CI on base is not proof of this design. |

Only a reviewed, explicitly assessed skill/scope can qualify. Initial implementation enables at most the accepted sequence pilot; stats and legacy Practice/Exam remain non-qualifying until explicit adapter and rubric acceptance. Broad categories, competencies, prerequisites and all taught skills are never credited transitively. A skill with no eligible policy remains unknown (no artificial zero-percent mastery).

## 2. Evidence semantics (normative)

| Interaction | Reading/exposure | Supported success | Independent success | Mastery / review |
| --- | --- | --- | --- | --- |
| Open/read stage, resume, lab exploration, worked example | viewed | no | no | none |
| Guided correct / correct after hint, step, diagnostic probe, feedback or earlier wrong | optional | yes | no | no advance |
| Show solution without solving | exposed | no | no | none; content no longer fresh |
| Paper self-check, self-declared method or correct answer | self-reported, separately labelled | no verified success | no | none |
| Correct first valid main response, unassisted, fresh, eligible independent/transfer context | exposed | no | yes | may qualify |
| Wrong valid first response | exposed | no | no | reset relevant streak / lapse as defined below |
| Empty/invalid syntax, before feedback revealing mathematics | no new scored evidence | no | no | neutral; retry allowed |
| Skip/abandon before valid response | exposed if displayed | no | no | neutral; no completion |
| Post-finalization reveal | exposure only | does not rewrite locked success | does not revoke prior evidence | no new credit |

A valid wrong answer is never treated as an input error; exact existing grader is final. A supported success is counted at most once per attempt; report exposure, first outcome and eventual supported success as distinct metrics, not additive totals. A diagnostic hint explaining mathematics counts as help, even if automatically displayed. Invalid formatting feedback may stay neutral only if it reveals no mathematical clue. Correct after previous valid wrong is supported even without explicit hint. Method choice must be assessed by an authored, independently reviewed closed/structured rubric, including reason, not just label selection or a checkbox. A required method prompt is part of the assessment, not guided work if it gives no strategy cue/feedback until both answer and reason are locked. Wrong method cannot qualify for mastery or review; a correct numerical answer may still be independent numerical evidence, displayed separately. An unseen task with final answer but unassessed method can anchor the schedule, but does not earn demonstrated status. No claim to verify handwritten proof.

## 3. Proposed contracts (pseudotypes, not edits to src)

Extend/adapt the current discriminated unions; never reinterpret firstResponse as first click. Keep original IDs and enums, add versioned envelope. No locale text, raw answers, handwritten material or complete solutions in evidence. UTC ISO timestamps and canonical YYYY-MM-DD dates are validated. All IDs opaque bounded strings (UUID for generated IDs; existing IDs validated against registry/adapter). Persist canonical metadata only.

```ts
type LocalDate = string; // strict valid Gregorian YYYY-MM-DD
type Instant = string;   // canonical UTC ISO with milliseconds
type EventId = string;
type AttemptId = string;
type ReviewOffset = 1 | 3 | 7 | 14;
type Source = "lesson" | "review" | "practice" | "exam";
type AssessmentPolicy = {
  skillId: SkillId; policyVersion: number;
  allowed: readonly PracticeReference[];
  transferTargets: readonly PracticeReference[];
  methodRubricId: string; rubricVersion: number;
  // authored and validated mapping of transfer form IDs and eligible tasks
};
type BoundInstance = {
  instance: PracticeInstance;
  generatorRevision: string;
  freshnessKey: string; // versioned canonical question identity, locale independent
  transferFormId?: string;
};
type ReviewRef = {
  cycleId: string; offset: ReviewOffset; reviewId: string; // cycleId:offset
};
type AttemptStart = {
  attemptId: AttemptId; source: Source;
  skillId: SkillId; policyVersion: number;
  location?: ResumePoint; target: BoundInstance;
  context: "guided" | "independent" | "delayed-transfer";
  review?: ReviewRef;
};
type Payload =
  | { kind: "viewed"; location: ResumePoint }
  | { kind: "exposed"; freshnessKey: string; source: Source }
  | { kind: "paper-self-check"; location: ResumePoint }
  | ({ kind: "started" } & AttemptStart)
  | { kind: "help"; attemptId: AttemptId; help: "hint"|"solution"|"step"|"diagnostic" }
  | { kind: "answer"; attemptId: AttemptId; submissionId: string;
      outcome: "correct"|"incorrect"|"invalid"; feedbackRevealsMath: boolean }
  | { kind: "method"; attemptId: AttemptId; rubricId: string; rubricVersion: number;
      outcome: "justified"|"needs-work"|"unassessed"; feedbackRevealsMath: boolean }
  | { kind: "finalized"; attemptId: AttemptId; reason: "submitted"|"abandoned" }
  | { kind: "zone-changed"; from: string; to: string };
type EvidenceEventV1 = {
  schemaVersion: 1; eventId: EventId; epoch: string;
  seq: number; // allocated in committing transaction; total order
  at: Instant; zone: string; localDate: LocalDate;
  payload: Payload;
};
type AttemptProjection = {
  firstValid: "correct"|"incorrect"|null;
  assistance: "none"|"hint"|"solution"; // step/diagnostic fold to hint
  method: "unassessed"|"justified"|"needs-work";
  firstMethodLocked: boolean; everWrong: boolean;
  freshAtStart: boolean; finalized: boolean; credited: boolean;
};
type SkillProjection = {
  skillId: SkillId; policyVersion: number; status: MasteryStatus;
  independentKeys: readonly string[]; methodEvidenceId?: EventId;
  candidateDate?: LocalDate; transferEvidenceId?: EventId;
  review?: ReviewCycle; lastLapseId?: EventId;
};
type ReviewCycle = {
  cycleId: string; skillId: SkillId; anchorDate: LocalDate;
  zoneAtAnchor: string; nextIndex: 0|1|2|3|4;
  steps: readonly { offset: ReviewOffset; nominalDate: LocalDate;
    eligibleDate: LocalDate; completedBy?: EventId; completedDate?: LocalDate }[];
  state: "active"|"complete"|"lapsed";
};
```

All commands go through a single repository API (illustrative signatures): startAttempt, recordExposure, recordAnswer, recordHelp, recordMethod, finalizeAttempt, getSnapshot, subscribe, retryPending, resetEvidence, exportMetadata. Existing LearningEvidence is an adapter/read model: firstResponse = first valid main response, assistance folds help kinds, outcome invalid remains diagnostic only; repeated submissions do not emit additional mastery credit. ReviewTarget resolves only after registry availability and policy check. ResumePoint is a separate bookmark and never assessment.

Runtime schema validation whitelists fields, checks IDs, uint32 seeds, date/zone, enum and registry relationships, event references, sequence uniqueness, permitted state transitions and maximum bounded payload (proposed 16 KiB per event; no free-form strings apart from bounded IDs). A retired registry ID is preserved as historical metadata with no active projection until explicit mapping; malformed events or future schemas fail closed. Policy changes affecting the meaning of evidence require new skill ID or explicit version transition; never silently upgrade old evidence. Wording-only updates preserve IDs and freshness aliases.

### Identity and freshness

Math: authoritative original contentKey (not translated prompt or taskId alone), normalized by the existing generator; use subject namespace and canonical key, irrespective of family/level where the actual question is identical. Preserve taskId for reproducibility. A generator revision is audit metadata, not permission to re-credit the same question. If canonicalization changes, ship reviewed aliases or disable credit until reconciled.

Stats: preserve lesson/level/seed and generated revision but compute canonical question key from semantic task data, not seed or option order. For scalar mean/median/variance and mode, use operation plus sorted numeric multiset; for frequency tasks use sorted rows plus semantic query (sort unordered subsets); for interpretation use kind plus original multiset and replacement semantics (from/to or resulting multiset); ignore labels, option shuffle and locale. Canonicalization must be validated by adapter oracle; no credit until it exists. Same data with genuinely different question operation can be distinct. Cross-family mathematical equivalence beyond exact canonical question is not generally decidable; author transfer forms and aliases for known near-duplicates. Hash keys only with stable canonical serialization, namespace and collision handling; compare canonical bytes or disable credit on conflict. No raw answers included.

On presentation reserve the exposure key and write started event in the same transaction before showing the assessable content; first reservation owns freshness. The start's own exposure is not a prior exposure. If the reservation fails, never present the item as a qualifying assessment; any fallback exposure is tracked as ineligible and must be reconciled or quarantined before future credit for that identity. Prior view of identical worked example/solution, guided task, abandoned attempt or other tracked mode consumes freshness; subsequent attempts are practice only. Exposure scope is entire local evidence epoch, across skill, locale, difficulty, tabs and modes. Historical exposure before instrumentation is unknown (not reconstructed or advertised as lifetime unseen). Until 010 integrates other modes, eligibility is limited to the instrumented runner/review scope; document this limitation. If no unused eligible variant remains after bounded search, report pool exhausted, offer supported practice only, do not manufacture credit or clear seen keys. Validate transfer supply before enabling a policy.

## 4. Mastery reducer

Pure deterministic projection from committed events ordered by seq (never wall-clock sort); one attempt has at most one locked finalization and one outcome credit. Help before finalization is sticky; later UI actions cannot mutate prior evidence. UI must collect answer and required method before giving mathematical feedback; if feedback precedes method, method cannot qualify on that attempt. On a correct answer with a later wrong method, numeric success can remain independent but the attempt does not advance review; method feedback itself does not convert an already locked numeric answer to supported. Use one transaction for answer+method+finalization when both are submitted together; any earlier help or invalid feedback is already persisted. Wrong first valid response invalidates the run immediately (even before finalization) so closing a tab cannot evade lapse. Finalization abandoned does not earn a success.

Proposed policy (not a calibrated learning-science threshold):
1. unknown: no verified skill-directed work; reading alone stays unknown. developing: any valid assessed attempt (including guided) or scored supported success; a wrong method in a verified rubric is assessed work.
2. Select two qualifying distinct fresh first-valid-correct independent/transfer variants per current mastery run as candidate witnesses (keep actual counts separately). Until a pair with a justified method exists, keep searching: if A and B have unassessed methods and C is justified, select A+C (earliest qualifying partner by seq). Freeze the earliest valid pair and candidate date once formed; never discard later evidence or move the date forward just because another item passes. No help, no previous valid wrong, no needs-work method on those candidate items. At least one of the two has verified first method justification. Candidate date is the date the complete pair exists; use date in cycle zone. A correct answer with unassessed method may be one of the pair, but not both. A method marked justified after hints is not qualifying.
3. demonstrated only after a third, fresh independently solved transfer item with verified first method and reason, on a later calendar day than candidate AND during a due review. Require authored transferFormId different from the forms of the candidate items (e.g. changed representation/structure or choice of method, not just coefficients), within the same bounded skill and accepted target. If no valid transfer form, stay developing. A review before candidate can advance schedule but not prove transfer; after candidate, if the four steps are exhausted without qualifying transfer, provide a new due transfer check the next local day, no fifth scheduled-offset credit, until pass/lapse. Keep transfer check separate from four-step completion. This is a proposed exceptional rule; pilot should verify it.
4. Lapse: valid wrong first main answer or verified wrong first method in an eligible fresh independent/review attempt demotes demonstrated to developing, clears candidate/transfer and the active cycle; record evidence of historical demonstration, not current mastery. A due review using help or a solution before success also lapses (explicit assistance request counts immediately). Ordinary guided reading/practice, repeat work and opening old solutions outside review do not demote. An invalid input, abandoned clean review or overdue date alone is not a lapse. A correction after a lapse is supported; new cycle starts on a later fresh qualifying independent item (may be same calendar day; first review next day). Never delete prior events/seen keys.
5. Overdue is an orthogonal queue status, not proof of forgetting; show demonstrated + overdue separately and never imply current retention is verified today. After four passes there is no automatic new scheduled cycle unless lapse; keep last verified date visible. A transfer can demonstrate mastery before final review; subsequent reviews continue. No global/category mastery by averaging or prerequisite propagation.

Only active eligible published policy can create a cycle or affect current mastery. For the prototype prior to acceptance all events remain non-production. A skill projection is one policy scope, not mastery at every difficulty or all related competencies. A numeric answer alone is insufficient to establish method. Evidence does not establish what happened on paper outside the app.

## 5. Calendar algorithm (MT-V2-007)

Anchor on first fresh independent correct result with no needs-work method, after durable finalization, even before candidate. Nominal offsets are fixed absolute calendar dates A+1, A+3, A+7, A+14. Example A=2026-12-07 -> 08, 10, 14, 21 December (not 08, 11, 18 December and 01 January). Only one pending offset per skill; order strictly ascending. Never stack four catch-up tasks for a single skill.

```text
onStartCycle(event):
  anchor = calendarDate(event.at, event.zone)
  steps = offsets.map(o => nominal=addCalendarDays(anchor,o),
                            eligible=nominal)
  nextIndex=0, state=active
onDueReviewSuccess(event, ref):
  require active cycle AND ref equals current reviewId
  require start AND finalization dates >= current eligibleDate in cycle zone
  require fresh, first-valid correct, no help, verified method
  complete current step once; increment nextIndex
  if nextIndex == 4: state=complete
  else next.eligibleDate = max(next.nominalDate, addCalendarDays(completionDate,1))
```

A review starts with explicit ReviewRef, cannot be retroactively attached to an earlier practice task. Transfer-only exception uses a distinct reviewId derived from cycleId and transfer-check eligible date (not a ReviewOffset; extend ReviewRef as a discriminated union for offset versus transfer-only). The current transfer-only ID persists when overdue, advances at most once, and is closed on success or lapse; no changes to completed steps. An eligible correct but non-transfer form cannot settle this check; keep pending and select a genuinely different fresh form. If no such form exists, show unavailable, not a repeatedly due unfinishable task. Review completion uses the finalization date in cycle zone; early attempts never consume an offset even if later submitted after midnight. Ordinary practice before/after due may supply mastery candidate evidence but cannot satisfy an offset. On late completion no auto-pass of missed offsets: anchor unchanged; next earliest date moves forward only enough to avoid same-day stacking. Example first review due Dec 8, completed Dec 12 => next eligible Dec 13 (nominal Dec 10), then Dec 14 and Dec 21 if passed on time. If first three completed Dec 22/23/24, last eligible Dec 25. All nominal dates remain auditable. Due = today==eligible; overdue = today>eligible; pending = today<eligible. Queue sort: oldest eligible date, then skillId lexical; max one per skill; no hidden overdue limits or automatic completions. User can defer/leave without penalty; no new evidence from opening queue.

Use IANA zone from device on first durable study (fallback UTC explicitly labelled when unavailable). Persist UTC instant, zone, local date per event. Cycle zone is pinned at creation; travel or timezone setting changes only future cycles, not existing due dates. UI shows zone if different from current device; per-cycle today derived from instant in pinned zone. Explicit zone-change event updates future default; invalid zone rejected. Date arithmetic uses validated Gregorian calendar date parts (or equivalent tested civil-date function), not milliseconds/86400000 or parsing date-only strings into local instants. Compare canonical dates; no midnight timer reliance, refresh on focus/visibility/day boundary and before commit. Clock rollback: seq authoritative; if wall time < last accepted instant OR calendar date goes backwards in cycle zone, flag clock issue, block time-dependent credit and review advancement until clock is corrected (ordinary uncredited practice remains possible). No trusted time source offline; forward jumps cannot be authenticated, so display local-clock limitation, do not claim tamper-proof mastery. No timezone manipulation to shorten delay. Corrected clock never reorders committed evidence.

## 6. Persistence and multi-tab protocol

Proposed new IndexedDB database math-tutor-learning-evidence (schema version 1), separate from localStorage legacy keys and bookmarks. Use one shared physical database per origin/profile; no network. Stores: meta (epoch, nextSeq, schema/policy versions, default zone, lastInstant, revision); events (primary eventId, unique seq, index attemptId); attempts (primary attemptId, immutable target, projection and submission-ID index); exposures (primary canonical freshnessKey); credits (unique attemptId, unique reviewId where applicable); skills (cache keyed skill/policy); reviews (cycleId, active pointer unique per skill); optional snapshots/cache metadata. Avoid storing empty keys in unique indexes. All authoritative mutations use one overlapping readwrite transaction including meta and affected stores; IndexedDB serializes across connections. Projection caches are derived, not independent authority. Replay/repair uses event log plus verified schema; no automatic deletion/compaction of seen or credited keys. Quota requires user action/export; do not silently prune. No synchronous localStorage read-modify-write fallback.

Command protocol:
- Generate stable event/attempt/submission IDs once per logical interaction, before retry; include expected epoch and attempt revision/current reviewId. Validate duplicate receipts before stale-revision/clock checks, but only within the current epoch. A replay of an already committed event must not be rejected just because time or attempt revision advanced. A duplicate eventId with same canonical payload returns original committed result; same ID different payload is conflict; same submissionId or finalization with equivalent semantic request is no-op even if eventId differs. A different payload under reused submissionId is conflict. Duplicate help cannot clear flags. Stale revision cannot apply newer state; reload snapshot and re-evaluate, never auto-rebase a conflicting answer. UI disables duplicate submit until transaction outcome.
- In transaction read epoch/schema/current state; validate command, reserve freshness for first presentation, allocate seq, apply pure reducer, add event(s), update derived stores/credit keys and revision. If two tabs start same question, first committed exposure wins. Two tabs with same due review may start distinct attempts, but only current ReviewRef can settle; first committed terminal resolution wins. Stale other review submissions do not count as ordinary mastery or lapse; record conflict separately in UI, allow retry as new practice. Wrong/help on current review lapses immediately; stale old-cycle events cannot revive it.
- Publish result only on transaction complete, not individual request success. On abort all writes roll back, no persisted credit or queue change. If commit succeeds but acknowledgement is lost, retry same IDs and read committed result. Math feedback may appear in ephemeral practice but no durable mastery/review credit until committed. When durability cannot be confirmed, fail closed for credited assessment and show persistence warning.
- BroadcastChannel invalidation message contains revision/epoch only, never authoritative event payload. Receivers reread committed snapshot on message, focus, visibility, before mutation; fallback polling/focus if channel unavailable. No dependence on notifications or tab clocks. On versionchange close old connection; blocked upgrade shows close-other-tabs message. Stale tab cannot write after reset or incompatible schema; epoch check is mandatory.
- Reset only explicit learning-evidence deletion, with confirmation. Atomic transaction removes records, increments/replaces epoch, invalidates pending writes in all tabs; old in-memory events are never auto-imported. Keep v1 history and bookmarks unchanged. Existing history clear remains scoped to its own data. A clear-all action, if ever added, requires separate spec and explicit scope. Reset is new observation epoch, not proof of lifetime freshness.

Failure handling:
- Denied/unsupported IndexedDB, quota, abort, corruption or blocked upgrade: preserve last known durable snapshot; allow practice in memory with clearly labelled unsaved state, no persisted credit or due completion. Keep pending commands only if ordering and exposure are known; retry ordered with original IDs/epoch and original assessment instant, revalidate against current state; if newer accepted events make timing ambiguous or original instant fails monotonic clock validation, retain as uncredited practice rather than changing the timestamp to obtain credit. If help/exposure could not be durably tracked, mark attempt nonqualifying; do not promote after the fact. Uncertain pending attempt timing cannot advance review; user may start fresh after recovery. Reload may lose unsaved work; warn before leaving when possible. Never claim successful save from memory. If no trustworthy snapshot, show progress unavailable, not zero mastery.
- Validate on open, reject future schema and preserve bytes. Corrupt event or broken causal chain -> read-only/quarantine, no partial positive projection or destructive overwrite; offer metadata export/recovery instructions. Cache-only corruption -> rebuild from complete valid log in transaction, compare revision, publish only after commit. Upgrades additive/versioned, transactional and reversible at deployment level; old app ignores new DB. Never silently downgrade a future version or rewrite legacy stores.
- Privacy: local device/browser only; no telemetry, raw responses, paper images or account sync. Browsers can evict data, private mode may be ephemeral; optional storage persist request only with explanation, not a guarantee. A shared browser shares evidence; no multi-user isolation promised. User export metadata is optional recovery artifact; import/merge across devices is out of scope. Local users can modify storage; not exam certification.

## 7. Legacy and consumer integration

Keep math-tutor.progress.v1 and math-tutor.exam-history.v1 byte-compatible, including their retention limits, filters, level suggestion and mixed-level optional fields. No backfill mastery, unseen sets, review schedules or method from legacy summaries. Legacy correct ≠ independent correct. Existing Practice remains its first-valid semantics; V2 adapter, when approved, tracks hints/identity in new events without modifying legacy totals. Existing Statistics uses exact adapters and no history; future evidence is separate. Exam report remains sole exam summary; no learning mastery in this phase even for a perfect exam. 010 may add explicit exposure-only instrumentation after exam submit or reservation without altering lock/timer; no help or review inside active exam. If exam/practice event adapters later qualify, stable source runId/itemId and one assessed skill policy must be explicit, not inferred from family mappings. No adding counts across legacy sessions, exam reports and learning evidence: same underlying solve could appear in separate views. Progress 009 consumes projection read-only; shows separate reading, supported, independent, mastery, due and legacy history. Never use global denominator of all 64 competencies.

PL / EN functional labels: Przeczytane / Viewed; Z pomocą / With help; Samodzielnie / Independent; W trakcie nauki / Developing; Opanowanie wykazane / Mastery demonstrated; Brak dowodów / No evidence; Do powtórki / Due for review; Zaległa powtórka / Overdue review; Sprawdzone samodzielnie na kartce / Self-checked on paper (unverified); Nie zapisano postępu / Progress not saved; Zapis niedostępny / Storage unavailable; Brak nowych wariantów / No fresh variants. Never use "mastered" to label a viewed lesson. Preserve Focus Studio and locale-stable state.

## 8. Acceptance test specification (not executed)

All fixtures use injected clock, deterministic IDs, real grading adapter with independent oracle, and isolated browser storage. Each row asserts persisted event count, unique credit count, projected status and queue dates where relevant. Unit tests for reducer and date arithmetic; contract tests for codecs/registry/adapter; real browser tests for transactions, two tabs, failure and locale. Tests must not infer correctness from implementation alone.

| ID | Given / when | Expected |
| --- | --- | --- |
| E01 | Open all stages, revisit, change language, resume | Viewed only; unknown; no cycle. |
| E02 | Guided correct; hint correct; step correct; reveal only | First three supported, reveal no success; zero independent. |
| E03 | Wrong then corrected | First outcome wrong; one supported success maximum, no independent. |
| E04 | Empty/invalid formatting then exact equivalent rational | Invalid neutral; first valid correct eligible if fresh; zero-denominator invalid. |
| E05 | Invalid input receives mathematical hint then correct | Supported only. |
| E06 | Correct numeric result, self-checked paper method | Independent numeric if otherwise eligible; no verified method/mastery. |
| E07 | Two fresh correct items, one justified method | Candidate developing; no demonstrated before delayed transfer. |
| E08 | Two correct items with no justified method; third unassessed | No mastery; candidate not ready. |
| E08b | A and B unassessed, C fresh justified | Candidate witnesses A+C; candidate date is C's date, still developing. |
| E09 | Fresh transfer same day or wrong form | No demonstrated; no early review credit. |
| E10 | Later due fresh transfer, correct first answer+reason, distinct form | Demonstrated; one review completion. |
| E11 | Correct answer but wrong assessed method; or method after help | No qualifying transfer/review; wrong method lapses when eligible. |
| E12 | Answer finalized then show explanation | Original locked credit unchanged; no duplicate. |
| E13 | Same contentKey different taskId, locale, difficulty or family | Same freshness key; no second independent credit. |
| E14 | Stats distinct uint32 seeds produce same semantic question, options reordered | Same canonical key; no second credit; seed 0 valid, max wraps without credit reset. |
| E15 | Guided/example exposure then identical independent variant; abandoned variant | Not fresh. |
| E16 | Missing policy, planned skill, unsupported difficulty, mismatched subject | Reject credit and scheduling; legacy unaffected. |
| E17 | One family linked to several competencies and category | Only explicitly assessed skill scope gets credit. |
| E18 | Exhaust finite pool or no authored transfer | No fake independent credit or mastery; clear empty state. |
| E19 | Wrong fresh assessment after demonstrated; close before finalize | Lapse committed immediately; historical proof retained; new fresh success anchors new cycle. |
| E20 | Overdue only, or guided retry outside review | No automatic lapse; overdue status visible. |
| R01 | Anchor 2026-12-07 Europe/Warsaw | Nominal Dec 08,10,14,21. |
| R02 | Complete on each nominal date | Four unique completions; no fifth offset. |
| R03 | First due Dec 8 passed Dec 12 | Next due Dec 13, then Dec 14 and Dec 21; original anchor unchanged. |
| R04 | Very late Dec 22,23,24 | Last eligible Dec 25; no multiple catch-up credit same day. |
| R05 | Attempt before due, submit after midnight | No review advance; no retroactive attaching. |
| R06 | Wrong, hint or solution on due review | Lapse once; corrected same item not eligible; cycle not advanced. |
| R07 | Invalid/skip/abandon without help | Pending same offset; no lapse, no success. |
| R08 | Duplicate same review, old cycle or wrong ref | No second completion; stale attempt no mastery/lapse effect. |
| R09 | Four steps done but candidate transfer still absent | Developing; separate transfer check next day; offsets remain complete. |
| R10 | Demonstrated before fourth review | Remaining queue intact; completion does not duplicate mastery. |
| T01 | Warsaw spring DST anchor Mar 27 2027, first review Mar 28 | Civil dates Mar 28,30,Apr 3,10; due at local midnight, not +24h. |
| T02 | Warsaw autumn DST anchor Oct 30 2027 | Oct 31,Nov 2,6,13; repeated 02:30 cannot duplicate. |
| T03 | UTC 2026-12-07T23:30:00.000Z in Warsaw | Local anchor Dec 8, first review Dec 9. |
| T04 | Leap anchor 2028-02-28; year-end 2026-12-31 | Feb 29/Mar 2/6/13; Jan 1/3/7/14 2027. |
| T05 | Travel Warsaw→New York before due | Existing cycle remains Warsaw; new cycle uses new explicit default. |
| T06 | Clock rollback before commit; invalid timezone | Block time credit, preserve seq and state; correct clock to resume. |
| T07 | Forward jump, focus after midnight, asleep tab | Recompute queue from local date on focus; no auto-completion; acknowledge untrusted clock. |
| P01 | Double click/React replay/retry exact event | One committed event/credit; same receipt. |
| P02 | Same event or submission ID, differing payload | Conflict; no mutation. |
| P03 | Abort after event put before projection update | Atomic rollback; old revision; no credit; retry idempotent. |
| P04 | Commit but lost acknowledgement | Same IDs recover receipt, no extra credit. |
| P05 | Two tabs, different skills, simultaneous writes | Both committed, unique seq, no lost update. |
| P06 | Two tabs reserve same key | Only one fresh; second practice-only. |
| P07 | Two tabs same due offset: success vs success, or success vs lapse | First valid terminal transaction wins; stale review cannot advance/demote. |
| P08 | Two tabs same attempt, help vs submit | Committed order/revision controls; no help erased; stale submit rejected. |
| P09 | BroadcastChannel missing/late/out of order | Focus/mutation reread converges; revision never regresses. |
| P10 | Quota, denied access, transaction abort, reload | Prior durable data intact; warning; unsaved cannot count as durable. |
| P11 | Unknown future schema/corrupt log or unknown retired skill | Preserve storage; no optimistic credit; retired metadata retained/inactive. |
| P12 | Corrupt derived cache with intact log | Deterministic replay repair; same mastery/reviews. |
| P13 | Reset in A while B has queued event | New epoch; B write rejected; no resurrection; legacy bytes intact. |
| P14 | Upgrade blocked by old tab / crash during migration | No partial migration; close message; compatible data preserved. |
| P15 | Reload after durable first success; PL/EN toggle | Same attempt/credit/queue, no extra events on render. |
| P16 | Storage failed at exposure or help, later available | Attempt never promoted retroactively; new fresh attempt required. |
| L01 | Existing 200-session and 50-exam fixtures including mixed levels | Read/render unchanged; zero mastery import; no byte modification. |
| L02 | Complete old practice and perfect exam | Existing reports accurate; no new mastery; lock/timer and post-submit unchanged. |
| L03 | Clear existing history, then learning-only reset | Each action touches only documented store; no accidental loss. |
| L04 | Future instrumented practice is also in legacy session | Separate views; no summation/double attribution. |
| L05 | Statistics topic switch/seed reset, no adapter approved | Existing play unaffected; no V2 credit. |

Additional property tests: replay deterministic; duplicate commands idempotent; permutation of notifications irrelevant; seq strictly increasing; no negative counts; at most one active cycle per skill and one credit per attempt/offset; demonstrated implies qualifying pair+verified later transfer under same run; every completed offset has unique committed witness; due date never before nominal date; unknown/corrupt schema never grants credit. Test date arithmetic across month/year and actual DST in at least Europe/Warsaw, America/New_York, UTC, Asia/Kolkata. Test both locale presenters and keyboard/mobile at existing supported widths. Browser storage integration must include real Chromium and Firefox/WebKit where supported; report unavailable browsers separately, no mock-only claim of concurrency.

## 9. Handoff and gates

006: after accepted 005, confirm actual runner event ordering (including method lock before feedback, all help routes, exposure before render), stable generator identity and transfer rubric. Confirm policy and finite pool supports two fresh initial variants plus four fresh reviews, plus reserve for transfer/lapse. Add negative fixtures and no-credit path for incomplete scope. Implement versioned repository, reducer and persistence first; no UI progress redesign. 007: consume 006 projection, add calendar/queue and review flow with actual browser tests. 009: consume separate source summaries. 010: evaluate explicit practice/exam adapters; no changes implied now.

Proposed decisions needing review: verified method on every due review, first-valid not first-click, conservative exposure consumption, one-day catch-up spacing with fixed nominal dates, lapse policy, extra transfer-only check, pinned cycle zone, IndexedDB and fail-closed persistence. These operational thresholds are not validated against real students; calibrate with bounded pilot and independent didactic review. Device time, browser eviction, pre-instrumentation exposure and finite content supply limit claims. Reconcile all contracts and policy choices with actual MT-V2-005 HEAD before implementation. This design does not assert that a qualifying transfer bank already exists.

Acceptance for THIS design PR: only new documentation under docs/v2/evidence-design; exact parent #351 HEAD; no shared file changes, no runtime code, no new tests executed, no merge/deployment. Future implementation must pass all applicable fixtures plus existing npm test/build/Playwright and B–G regression with exact-SHA evidence; do not claim PASS from a checklist.
