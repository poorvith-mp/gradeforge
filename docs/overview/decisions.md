# Decisions

One line each, newest first.

- **2026-12-13** · Home demos are 60 fps WebP loops (about 1 MB each, 12 MB in all) committed in `public/media/` and served as static files that skip the Worker, with a 7-day cache (`_headers`); the CSP is unchanged and no app code makes a network call. 60 fps only, no 30 fps; the still (in the repo) is the fallback for slow connections, data saver and reduced motion (`src/utils/demoMedia.ts`). The hero demo is not used: the interactive sample semester already shows the same thing.
- **2026-12-05** · Repo adopts the workspace repo standard: `AGENTS.md` is the single source of rules; `CLAUDE.md` and `GEMINI.md` point to it.
- **2026-11-29** · Planned (not built): turn GradeForge into a paid "semester survival" tool with sign-in and sync. Today's code is still fully client-side; see `backlog/`.
- **2026-10-25** · v2.1.0: 16 presets, custom scale editor, converter, onboarding.
- **Standing** · Client-side only: no accounts, no server, no telemetry. Enforced by the network allowlist test and the PR template.
- **Standing** · Every built-in preset cites an official source and an audit date.
- **Standing** · Saved data stays loadable across versions (compat tests).
