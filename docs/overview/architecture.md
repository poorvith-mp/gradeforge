# Architecture

What runs where today.

## Runtime
A static React 18 + TypeScript app built by Vite into `dist/` and served by Cloudflare Workers static assets (`wrangler.jsonc`, worker name `gradeforge`, single-page-application fallback) at `gradeforge.poorvithmp.com`. No backend for the app: grades never leave the browser. A service worker makes it work offline.

## Worker in front (site kit)
`worker/index.js` runs in front of the pages and calls the site kit (`worker/site-kit.js`, a verbatim copy of the admin repo's `site-kit/site-kit.js`; contract in the admin's `docs/build-orders/09-sites-platform/contracts.md`). Hashed bundles (`/assets/*`), `/icons/*` and `/_kit/content-schema.json` skip the Worker (`run_worker_first`).

| Binding | What | Used for |
|---|---|---|
| `ASSETS` | `dist/` | The static site |
| `SITE_KV` | Workers KV, read only, written by the admin | Site mode (live, coming soon, maintenance), blocked countries, messages, published text |
| `ANALYTICS_DB` | D1 `analytics` | Daily counts of crawlers and AI agents (no IPs, no per-request rows) |

The kit serves the 503 and 451 pages, adds the security headers and CSP (`docs/checklists/security.md`), and puts published text into each page: `[data-cms]` and `<title>` in the HTML, plus a `#__site_content` JSON block. React text reads that block through `siteText(key, fallback)` in `src/utils/siteContent.ts`; the fallback is today's text. `public/_kit/content-schema.json` lists what the admin may edit.

## Pages
Vite multi-page entries (`index.html`, `calculator.html`, `about.html`, `docs.html`, `contact.html`) with React Router inside: Home, Calculator, Print (`/print`), About, Docs (including the guide at /docs#guide), Contact. Old /guide links redirect to the same guide. The calculator and print page generate PDF files on the device using the shared print model.

## State and data flow
```
User input ──► GradeContext (GradeState) ──► utils/calculations.ts ──► results on screen
                    │
                    ├─► utils/storage.ts ──► localStorage `gradepath_state_v2` (validated on load)
                    ├─► utils/sharePlan.ts ──► URL hash `#plan=` (deflate-raw, size-capped)
                    ├─► utils/exportImport.ts ──► JSON file download / upload
                    └─► utils/printModel.ts ──► /print page
```

## Logic modules (`src/utils/`)
| File | Job |
|---|---|
| `calculations.ts` | SGPA, CGPA, target plan, scale validation, percentage formulas, worked examples |
| `conversion.ts` | Cross-system score conversion |
| `storage.ts` | Load, validate and save state; onboarding flag |
| `sharePlan.ts` | Encode and decode share links with size limits |
| `exportImport.ts` | JSON export and import |
| `printModel.ts` | Data for the print summary |
| `attribution.ts` | First-visit UTM and referrer, stored locally only |
| `siteContent.ts` | Reads text published from the admin, with today's text as fallback |

## Offline
`scripts/build-sw.mjs` runs after `vite build`, injects built assets and a build hash into `dist/sw.js`. `src/sw/strategies.ts` caches same-origin requests and lets cross-origin ones go straight to the network. Navigations are cache-first, so a visitor with the service worker installed sees the cached HTML (and its published text or mode) until the next build.

## Styling
Tailwind CSS 3, `src/index.css`, light and dark themes (`ThemeContext`), lucide icons.
