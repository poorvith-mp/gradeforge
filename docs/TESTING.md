# Testing

`npm run build` first, then `npm test`. Tests use Node's built-in runner with TypeScript stripping (`node --experimental-strip-types --test`).

| File | Covers |
|---|---|
| `test/calculations.test.mjs`, `formula.test.mjs` | SGPA, CGPA, target plan, percentage formulas with worked numbers |
| `test/conversion.test.mjs` | Cross-system conversion |
| `test/seo-pages.test.mjs` | Generated HTML, sitemap and llms.txt match `src/seo/pages.ts`; titles, canonicals, social cards, FAQ schema, worked numbers, robots.txt, hero photos |
| `test/presets.test.mjs` | Preset shape and provenance |
| `test/storage.compat.test.mjs` | Older saved states still load |
| `test/share.test.mjs` | Share link encode/decode and size limits |
| `test/print-model.test.mjs` | Print summary data |
| `test/network-allowlist.test.mjs` | Built bundle only references allowed domains (needs `dist/`) |
| `test/sw-build.test.mjs`, `sw-logic.test.mjs` | Service worker build output and caching rules |
| `test/worker.test.mjs` | Worker: security headers and CSP, 503 in maintenance mode, `/robots.txt` stays 200, KV failure serves the site |
| `test/site-content.test.mjs` | Content schema defaults match the `siteText` fallbacks and page titles in the code |
| `tests/brand-assets.test.mjs` | Brand assets present |

State on 2026-12-06: 44 tests, all pass.

## Rules
- Math changes: add a test with hand-checked numbers, including edge cases (zero credits, failed grade, empty semester).
- Storage changes: add a fixture of the old shape to the compat test.
- UI changes: check phone and desktop, light and dark, before calling them done.
