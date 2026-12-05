# Decisions

One line each, newest first.

- **2026-12-05** · Repo adopts the workspace repo standard: `AGENTS.md` is the single source of rules; `CLAUDE.md` and `GEMINI.md` point to it.
- **2026-11-29** · Planned (not built): turn GradeForge into a paid "semester survival" tool with sign-in and sync. Today's code is still fully client-side; see `backlog/`.
- **2026-10-25** · v2.1.0: 16 presets, custom scale editor, converter, onboarding.
- **Standing** · Client-side only: no accounts, no server, no telemetry. Enforced by the network allowlist test and the PR template.
- **Standing** · Every built-in preset cites an official source and an audit date.
- **Standing** · Saved data stays loadable across versions (compat tests).
