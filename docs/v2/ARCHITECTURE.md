# Architecture and ownership

The production entry remains root index.html → src/main.tsx → LocaleProvider → App. The development entry prototypes/v2/index.html → main.jsx imports Focus Studio styles, catalogue labels and a narrow sequence adapter. Vite resolves both during development. Only the root entry and public assets enter the ordinary production build. Prototype code is outside src, public, test discovery and the Pages entry.

| Responsibility | Existing authority | Proposed V2 consumer |
| --- | --- | --- |
| Available task and supported level | generators.allTemplates, taskPool, university/catalog, statistics/curriculum | Subject-aware topic index binds a lesson to stable IDs. Check availability before offering practice. |
| Variant identity and locale | createGenerator(seed), contentKey, locales/catalog.localizeTask, subject-specific presenters | Keep subject, template, variant, difficulty and answers stable on locale changes. |
| Input and evaluation | AnswerFields, answers.assessAnswer, exercises.checkAnswer/checkStep, statistics/practiceModel and its topic dispatch | Practice and the mastery check submit typed input. Learning stages never parse answer strings themselves. |
| Help and explanation | solutions/model.solutionFor, university/teaching, diagnostics/model, statistics bilingual copy | Present action, calculation and reason. Record hint, reveal and retry before counting independent evidence. |
| Existing records | progress/storage, exam/history, session and exam state | Keep existing timelines readable. New skill evidence is a separate versioned schema. |
| Lesson-only state | Proposed lesson definition, bookmark and review record | stageId, prerequisite IDs, content references, lab configuration, evidence requirements and localized prose. |

## Pilot implementation

The independent task uses rationalProblem, presentSequence, polynomialText, calculationText and assessAnswer directly. Four catalogue family variants stay within the easy rational-ratio case. A separate fixed guide asks for a method and then uses the shared scalar assessor. The plot module computes coordinates and readings for three elementary functions. It does not accept or grade arbitrary problems. The catalogue reads subjectOrder/subjectStatus, uiCopy and statisticsCurriculum. Locales share one component tree. Changing language keeps the current variant, stage, answer and slider value.

## Integration contracts

Conceptual entities for the next implementation:

- **LessonDefinition** contains immutable ID, subject, prerequisites, ordered stages and bilingual text/links. A stage may reference a family and difficulty or a lab preset. Validate missing IDs, cycles, duplicate stages and incomplete copy at build time.
- **AttemptEvidence** includes an event ID, local date, lesson/skill ID, stable task identity, first-response outcome, hint/reveal flags, method prompt outcome and source mode. Persist compact metadata. A second submission for the same attempt updates interpretation without doubling evidence.
- **ReviewRecord** includes the skill ID, first qualifying local study date, pending offsets, due date and last reviewed event. An idempotent reducer projects the queue from events, including late attempts and local-date boundaries.
- **ResumePoint** stores a version, lesson ID and stage ID. Unknown or retired stages map to the nearest available lesson entry. Resume never implies assessment.

Versioned writes should validate before use, handle unavailable/quota/corrupt storage in memory and preserve unknown future versions. Use transactional IndexedDB or a serialized local writer for new multi-tab event commits. A simple read/modify/write of localStorage cannot guarantee atomic concurrent updates. Keep the existing math and exam storage contracts independent. Routing must consult the existing unsaved-work and exam locks before changing production subject or mode. An exam cannot mount a teaching reveal or schedule mastery credit on a viewed solution.

MT-V2-002 implements the typed lesson, skill, practice and evidence contracts in the [lesson and skill registry](LESSON_SKILL_REGISTRY.md).

## Subject-aware production shell (MT-V2-003)

The shell now resolves a subject and view from query parameters at the existing Vite base path. Back and Forward use indexed same-document history entries. The router applies the same exam and session entry rules to direct controls and history traversal. When a traversal is rejected, it returns to the last accepted history entry. Changing language keeps the current route and mounted workspace.

Mathematics practice and visited Statistics practice remain mounted across view changes. Existing task replacement confirmations and browser unload warnings still own draft protection. The local key `math-tutor.studio-route.v1` stores a subject and view for the home resume action. A reload restores the route from the URL. In-memory answers and active exams still rely on the browser warning before reload. Exam routes are excluded from the resume bookmark. Existing progress and exam records keep their own storage keys.

The catalogue and course outline consume the MT-V2-002 registry. The laboratory mounts the three shared prototype diagrams, clearly identified as previews. Mathematics exams and progress use their existing views. Review shows its planned state and links to practice when the subject has exercises.

## Integrated lesson runner (MT-V2-005)

The registry resolves authored content identifiers to stable lesson and skill IDs. The runner consumes the six stage definitions and resolves exact drills by reviewed task ID through existing task pools. The registered level and task must match. Existing AnswerFields, checkAnswer, bilingual presenters, hints and SolutionPanel own generated assessment. The authored question solution is displayed only on request during paper self-check. No answer string from content enters the grader.

A lesson route adds `lesson` and `stage` to the subject/view query. Bookmarks persist only the available route, never an answer or result. The guarded router treats same-document Back and Forward like interface navigation. A dirty lesson response requires confirmation before leaving the stage, and the native unload warning covers reload or close. Language changes neither navigate nor reset the keyed stage. Active exams retain the global route lock.

The lab browser renders the three registry presets. Sequence exploration is also reachable inside the limit intuition stages. All lab controls and observations remain local to the mounted demo.

## Integrated course, evidence and review pilot

The catalogue is generated from the two content paths. Route validation imports metadata, while the lesson module loads both content paths when needed. The reference adapter renders an existing task, its supplied matrices, assessment fields, hints and complete solution. Exact matrix practice uses the registered family and level only. Related coverage opens an existing worked example and leaves the target method for paper work.

In database `math-tutor-learning-evidence` version 1, `meta/state` holds the current projection and `events` holds committed receipts. Exposure reservation and result receipts commit atomically with the projection. Commands have opaque IDs, payload hashes and monotonically allocated sequence numbers. BroadcastChannel messages are invalidations and focus refresh reads from storage. Native mathematics practice and exams share the canonical Math exposure namespace with lessons. Statistics still uses its existing native exact adapters, with no integrated result evidence. The projection holds one active review policy. There is no assessed cross-form transfer rubric or demonstrated-mastery state in this pilot.

## Native practice and exam evidence

Protect each native mathematics prompt before displaying it. Native practice outside evidence assessment can render once its local safety marker is written, then transfers exposure into the durable ledger. The exam reserves its selected pool once before starting the timer and records exposure only, including tasks that will appear in the final report. Native practice scores a fresh, first-valid result only for the existing linear-ratio sequence scope, after a durable reservation. An opt-in hint or solution is assistance. The practice assessment context never advances reviews or verifies method. Historic exposure before instrumentation is unknown.

When IndexedDB is unavailable, an origin-local recovery marker holds only each affected canonical exercise identity to prevent later fresh credit. It holds no scores, answers, reports or learning projections. A durable exposure on the same identity reconciles and clears the marker. When both writes are unavailable, the view asks the learner to retry before opening that task. Existing exercise and exam histories remain in their v1 formats.

A first fresh independent linear ratio result pins the review zone and date. The due sequence consists of four absolute offsets. Each successful review needs the existing exact grader and a separate closed justification. Late completions move only the next eligible date and never close more than one offset. Fresh qualifying errors or help on a current review lapse the cycle. Invalid syntax and stale review IDs cannot complete it. Reservation or storage failure suppresses credit. A failed initial reservation leaves the authored theory and paper activities usable. Local data is intentionally scoped to the current browser and device clock.

Explicit learning reset atomically replaces the evidence epoch and clears its receipts and queue. Open attempts keep the epoch they reserved against and cannot submit after reset. The confirmation names the browser-local learning data being deleted.
