# Architecture

What runs where today.

## Runtime
A static React 18 + TypeScript app built by Vite into `dist/` and served by Cloudflare Workers static assets (`wrangler.jsonc`, worker name `gradeforge`, single-page-application fallback) at `gradeforge.poorvithmp.com`. No backend. A service worker makes it work offline.

## Pages
Vite multi-page entries (`index.html`, `calculator.html`, `about.html`, `docs.html`, `contact.html`) with React Router inside: Home, Calculator, Print (`/print`), About, Docs, Contact.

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

## Offline
`scripts/build-sw.mjs` runs after `vite build`, injects built assets and a build hash into `dist/sw.js`. `src/sw/strategies.ts` caches same-origin requests and lets cross-origin ones go straight to the network.

## Styling
Tailwind CSS 3, `src/index.css`, light and dark themes (`ThemeContext`), lucide icons.
