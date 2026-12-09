# Paper-first migration and rollback

## Verified storage at #361

`Scratchpad` owns text, vector strokes, selection and undo/redo history in a mounted React reducer and browser editor. The reducer stores up to 80 undo records. There is no persisted scratchpad record. Starting a new exercise can clear notes when auto-clear is enabled. A dirty editor registers a browser unload warning. An active exam has a separate unload warning and a navigation lock. Exercise and exam histories are in `math-tutor.progress.v1` and `math-tutor.exam-history.v1`. Learning Evidence uses version 1 of `math-tutor-learning-evidence` in IndexedDB.

## Handoff

1. Keep an existing legacy tab open until its exercise or exam ends. Keep the tab on its current build. Copy out any necessary work before refreshing. The browser's unload confirmation lets the learner cancel a reload or deliberately abandon the in-memory draft.
2. Open the paper-first build in a new tab after finishing. New exercises and exams use physical paper. Their task, answer, feedback and solution remain in the main panel. Existing answer and exam guards still apply.
3. There is no scratchpad data to copy between builds. The paper-first build never clears or upgrades the existing histories or the IndexedDB schema. Completed records remain available on the original origin.

## Rollback during the pilot

`VITE_LEGACY_SCRATCHPAD=1 npm run build` explicitly restores the old entry points in both modes. Keep the scratchpad source, localized controls, CSS and reducer tests. Do not apply a build or change the preview URL in a tab with live work. A rollback build can read the same histories and evidence snapshots. It does not reconstruct discarded in-memory drafts.

The rollback browser suite runs on its own origin via `npm run test:e2e:legacy-pad`. It covers text entry, drawing and erasing, undo/redo, focus, acceptance and rejection of replacement, language changes and completing work. The paper-first suite covers clean entry, no editor or drawing controls, language changes, retained v1 histories and IndexedDB, and existing answer and exam guards. [Test inventory](QA_FINDINGS.md#practice-exams-and-paper-first)
