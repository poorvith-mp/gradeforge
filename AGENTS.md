# GradeForge

A browser-local SGPA and CGPA calculator and offline PWA (`gradeforge.poorvithmp.com`). 16 grading scale presets, custom scales, a GPA/percentage converter, a target planner, printable summaries and share links. No accounts, no server, no telemetry: everything lives in the browser.

This file is the single source of repo rules for every agent (Antigravity, Gemini, Codex, Claude). `CLAUDE.md` and `GEMINI.md` only point here. Before a non-trivial task, read `docs/overview/architecture.md` and `CONTEXT.md`. For contributor and preset rules, `CONTRIBUTING.md`. Workspace rules (engineer mode, explain before merge) still apply: `../../engineering-system/README.md`.

## The repo

| Folder | What it is |
|---|---|
| `src/pages/` | Home, Calculator, Print, About, Docs, Contact |
| `src/components/calculator/` | Semester cards, subject rows, scale selector, formula panel, converter, target planner, share, export/import, report card |
| `src/context/` | `GradeContext` (all calculator state), `ThemeContext` |
| `src/utils/` | Pure logic: `calculations.ts`, `conversion.ts`, `storage.ts`, `sharePlan.ts`, `exportImport.ts`, `printModel.ts`, `attribution.ts` |
| `src/constants/presets.ts` | The 16 built-in grading scales |
| `src/types/grade.ts` | `Grade`, `GradingScale`, `Subject`, `Semester`, `GradeState` and result types |
| `src/sw/strategies.ts`, `scripts/build-sw.mjs` | Service worker logic and its build step |
| `worker/` | Cloudflare Worker in front of the pages: `index.js` (config) and `site-kit.js` (verbatim copy from the admin repo) |
| `public/_kit/content-schema.json` | Text the admin may edit, with today's text as defaults |
| `*.html` (root) | Vite multi-page entries: index, calculator, about, docs, contact |
| `test/`, `tests/` | `node --test` suites |
| `docs/` | `overview/`, `checklists/`, `TESTING.md`, assets, old Superpowers plans |
| `backlog/` | Work not done |

## Commandments (breaking one blocks the review)

1. **Client-side only.** No network calls from the app code: no `fetch` to a server, no analytics in the bundle, no remote database. (The site kit adds the anonymous visit counter at the edge; it never sees calculator data.) The network allowlist test fails if the built bundle references a domain outside its list.
2. **The math is exact and tested.** SGPA = Σ(credit × point) ÷ Σ(credit); CGPA weights each semester by its credits. Any change to `calculations.ts` or `conversion.ts` comes with a test of worked numbers.
3. **Presets need provenance.** A built-in preset has `verifiedAgainst` (official URL) and `verifiedOn` (date), and its points match the official table exactly. One preset per change.
4. **Saved data must keep loading.** `localStorage` key `gradepath_state_v2` holds user data; `validateState` must accept every older shape (see `test/storage.compat.test.mjs`). Never rename a key or drop a field without a migration and a compat test.
5. **Shared plans stay small and read-only.** Share links compress state into `#plan=` (max 8,000-char URL, 64 KB before inflate). Never put a shared plan on a server.

## Workflow rules
- Tests come with the code, in the same change. See `docs/TESTING.md`.
- Adding a preset: `docs/checklists/add-preset.md`. Releasing: `docs/checklists/release.md`.
- A change that makes a doc wrong fixes the doc in the same change (`README.md`, `CHANGELOG.md`, the in-app Docs page, `docs/overview/`). New word → `CONTEXT.md`. New decision → `docs/overview/decisions.md`.
- Work on `main`. Plain, short words in every document.

## Easy to get wrong
- **`npm test` needs a fresh build** for the network allowlist and service worker tests: run `npm run build` first.
- **The storage key still says `gradepath`** (the old name). It is the user's data; leave it.
- **The service worker caches only same-origin requests** (`shouldBypassCache`), and `build-sw.mjs` injects a build hash after `vite build`. Skipping that step ships a stale cache.
- **The print page always carries an "unofficial" watermark.** Don't remove it: these aren't official transcripts.
- **Attribution is local only:** first-visit UTM and referrer are stored in `localStorage` (`gradeforge_attribution_v1`) and never sent anywhere.
- **`worker/site-kit.js` is a verbatim copy** of `site-kit/site-kit.js` in the admin repo. Never edit it here: change it in the admin and re-copy (`npm run kit:check` in the admin compares them). Site-specific settings (CSP origins) go in `worker/index.js`.
- **Content schema defaults must match the code.** Each editable text is `siteText('key', 'current text')` with `data-cms="key"`, and the same text is the field's `default` in `public/_kit/content-schema.json`. Change both together; `test/site-content.test.mjs` fails if they drift. With nothing published the site must look exactly as before.
- **A new outside origin needs a CSP entry** in `worker/index.js` and a row in `docs/checklists/security.md`, or the browser blocks it. Never add `'unsafe-inline'` to scripts; put scripts in files.
- **The site kit adds the visit counter** (`edge.poorvithmp.com/t.js`, anonymous page visits only, respects Do Not Track). The footer says so. Grades and entries must never be sent anywhere.
- **Pages are network-first in `public/sw.js`** so site modes and published text show at once; don't switch them back to cache-first.
- **Percentage formulas differ by university** (VTU subtracts 0.75, Mumbai is piecewise, German is inverted). Use the preset's formula, never a generic ×10.

## Where to look

| Question | Look in |
|---|---|
| What a word means | `CONTEXT.md` |
| How the app is put together | `docs/overview/architecture.md` |
| What was decided | `docs/overview/decisions.md` |
| How to test | `docs/TESTING.md` |
| Formulas and presets (public) | `README.md`, `src/constants/presets.ts` |
| Contributor rules, preset schema | `CONTRIBUTING.md`, `.github/PULL_REQUEST_TEMPLATE.md` |
| Release history | `CHANGELOG.md` |
| Work not done | `backlog/` |

## Everyday commands
- `npm run dev`: local app (Vite).
- `npm run build`: TypeScript check, Vite build, service worker build.
- `npm test`: all `node --test` suites (build first).
- Deploy: Cloudflare Worker (`worker/index.js`) with static assets from `dist/` (`wrangler.jsonc`, SPA fallback, `SITE_KV` and `ANALYTICS_DB` bindings). Only when Poorvith asks.
- Security: `docs/checklists/security.md`.
