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
