# Instructions for repository agents

## Scope, approvals and communication

- Use the existing checkout; do not create a worktree unless requested.
- Do not modify `main` or merge without explicit maintainer approval.
- Keep mathematical logic separate from React components; verify final answers and teaching steps independently.
- Write **public documentation, PR descriptions, technical notes and issues in English**.
- Keep the **learning app bilingual (English and Polish)** with no fallback to untranslated content.
- When responding directly to the owner in ChatGPT, use concise Polish status reports, with tested claims, risks and next actions.

## Quality and release checks

Use `npm ci` once per dependency-lock revision. For a working checkpoint, run targeted unit tests and the relevant UI/functional checks; use `npm run build` at module checkpoints. Run `npm test`, `npm run build`, `npm run test:e2e` and the existing B–G acceptance suites at the final full gate. Where the Codex Cloud environment requires it, use `npm_config_cache=/tmp/math-tutor-npm` and `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/chromium`.

- Test correct/incorrect/empty/invalid responses as applicable, exact rational equivalence and supported lesson boundaries.
- Maintain deterministic seeds/variants and independent mathematical oracles. Do not silently regenerate baseline fixtures to hide a regression.
- Follow the canonical **subject heading -> full-width task -> bottom selector panel** layout for every playable lesson. Test PL/EN, focus, no horizontal overflow and mobile/desktop widths (at least 375 and 1280 px).
- Treat physical Safari/iPhone/iPad testing as different from Chromium viewport emulation.
- Run full CI at the exact release-ready PR HEAD (not just the draft quick check). The full gate is mandatory before merge; draft quick checks are not a full PASS. Do not weaken assertions or increase timeouts just to turn a failing check green.
- Merging and Pages deployment require separate approval and subsequent verification.

## Copyright, privacy and truthful scope

Math Tutor is not affiliated with a university. Do not publish private course scans, external copyrighted worksheet figures or institutional branding as original content. Do not invent syllabus coverage, independent audits or user adoption. Do not add accounts, a backend, telemetry, paid APIs or `eval` without separate approval. Preserve exam, progress and unsaved-work safeguards.

## UI/UX skill guidance

Approved design is the default. Optional skills in `.agents/skills/` (`ui-ux-pro-max`, `impeccable`, `web-design-guidelines`) may inform scoped work but do not authorize redesigns or approval-bypassing hooks. Consult `.agents/UI-UX-SETUP.md` and avoid automatic agent modes that bypass confirmations.

Older technical records and the full previous agent instructions are available in [the legacy archive](docs/archive/legacy-2026-11-20/AGENTS.md).

## Economy Mode (2026-12-22, proposed for owner review)

- Draft PRs use the lightweight unit and build job. Mark ready for review at a stable module boundary to run full CI; a manual CI dispatch can run the full suite on demand. A new commit invalidates affected evidence. Preserve independent mathematical and security checks, and run targeted browser tests when UI, accessibility, progress or layout changes.
- Full CI on main and the verified Pages artifact/deploy dependency remain unchanged. No merge or deploy without owner approval; full CI of the actual ready PR HEAD remains mandatory. Never interpret a skipped full job or draft result as full verification.
- The dispatch and repair workflows are manual-only (plus their existing offline PR safety tests); do not re-enable periodic dispatch without owner agreement. Read-only daily audit stays. No autonomous writes or approval bypasses.
- Record exact SHA, commands, actual results and omitted checks; do not rerun an unchanged full suite at every checkpoint. Codespaces: prefer 2-core, stop idle environments once work is safely saved; do not delete unsaved work.
