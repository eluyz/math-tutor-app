# Paper-first transition

This change isolates the prototype. The production study and exam scratchpads, their data and their tests remain in the base tree.

| Dependency | Current behavior to preserve during transition |
| --- | --- |
| src/scratchpad/model.ts | Text and vector strokes in a 1000×600 coordinate space. Undo/redo history capped at 80. Mode, autoclear and run identity determine reset behavior. |
| src/scratchpad/Scratchpad.tsx | Component-local reducer, symbol insertion/caret restoration, pointer input, eraser, expanded panel, keyboard/focus restoration and beforeunload protection for nonempty work. |
| src/App.tsx | Practice mounts Scratchpad and receives onReplaceRiskChange when next-run autoclear could discard current work. Other draft-answer and guided-step guards are separate. |
| src/exam/ExamMode.tsx | An instance keyed by exam ID with exam-prefixed element IDs is used within an attempt. Preserve timer, answers, navigation lock and report after detaching it. |
| Styles and copy | scratchpad.css, redesign.css and localized scratchpad strings. Inspect selectors shared with solution panels. |
| Tests | src/scratchpad/model.test.ts, e2e/scratchpad-order.spec.ts and e2e/scratchpad-solutions.spec.ts cover order, typing/symbols, drawing, erasing, undo, focus and clearing. Other exam, navigation, progress, determinant and linear-algebra specs use the pad or assert panel placement. |

**Storage finding.** Reducer initialization uses createScratchpad and the component writes no localStorage key for text/strokes. Reload/unmount can lose a live draft. math-tutor.progress.v1 and math-tutor.exam-history.v1 are separate metadata stores. Reference granice-v1 belongs to another app. Search these boundaries again at the retirement SHA before any migration.

**MT-V2-011 sequence.** Offer paper guidance at the next clean session start. Keep the currently mounted editor and its unload warning available until the learner has finished or explicitly discarded its work. Switch new sessions first, then new exams. Remove the pad-specific replacement condition only after the mount is gone. Preserve answer/step guards, exam lock, cancellation and timer behavior. Retain the old entry for rollback during the pilot. Review whether dormant code should be deleted in a later, separately approved change.

**Acceptance rehearsal.** Begin with populated v1 progress and exam history. Type/draw in an existing session, change language, trigger a navigation warning and cancel. Complete the session and open a fresh one. Verify paper guidance, reachable answer/solution controls, preserved old histories and independent exam locking. Test all of this with keyboard and touch-sized layouts. Never clear origin storage or infer that browser data can be removed from the absence of a prototype control.
