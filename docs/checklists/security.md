# Security checklist

Run through this before a release and whenever you add an outside script, style, font or link target.

## Headers (set by the site kit)
`worker/index.js` runs the site kit (`worker/site-kit.js`, a verbatim copy from the admin repo) in front of every page. It adds to every response it serves:
- `Strict-Transport-Security` (2 years, subdomains, preload)
- `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` (camera, microphone, geolocation, payment, usb off), `Cross-Origin-Opener-Policy: same-origin`
- on HTML: `Content-Security-Policy`

Files under `/assets/*`, `/icons/*` and `/_kit/content-schema.json` skip the Worker (`run_worker_first` in `wrangler.jsonc`), so they get Cloudflare's default headers only. There is no `_headers` file.

`test/worker.test.mjs` checks the headers, the 503 in maintenance mode and that `/robots.txt` stays 200.

## CSP inventory
The kit always allows `'self'`, `https://edge.poorvithmp.com` (script, connect) and inline styles. GradeForge adds only:

| Directive | Origin | Why |
|---|---|---|
| `style-src` | `https://fonts.googleapis.com` | Google Fonts stylesheet (`@import` in `src/index.css`) |
| `font-src` | `https://fonts.gstatic.com` | Google Fonts files |

Nothing else loads from outside: no outside scripts, images, frames or forms, and no `fetch`. Links to other sites (GitHub, poorvithmp.com, WhatsApp and X share links, university sources) are navigations and need no CSP entry. The only inline `<script>` blocks are `application/ld+json` data, which the CSP does not run, so `script-src` has no `'unsafe-inline'`.

Adding an outside origin: add it to `csp` in `worker/index.js`, to the table above and, if it is in the JS bundle, to `ALLOWED_DOMAINS` in `test/network-allowlist.test.mjs`. Then load every page and check the console for CSP errors.

## Dependencies
- `npm audit` on 2026-12-06: fixed vite, postcss-selector-parser and source-map-js with `npm audit fix`.
- Still open: `react-router` / `react-router-dom` 6.30.6 (high). The fix is react-router 7, a breaking upgrade. The advisories cover open redirects in `redirect()` and backslash paths in `<Link>`, SSR hydration and a ReDoS in route matching. GradeForge uses static links, no SSR and no data-router redirects, so the real risk is low. Plan the v7 upgrade.

## Secrets
- No keys, tokens or `.env` files in the repo or its history (checked 2026-12-06). `.env*` and `.wrangler` are git-ignored.
- The KV namespace id and D1 database id in `wrangler.jsonc` are not secrets.

## Reporting a problem
See `SECURITY.md`: report privately through [poorvithmp.com](https://poorvithmp.com) or GitHub's private vulnerability reporting, not a public issue.

### Preset sources
presidencyuniversity.in and registrar.mit.edu are outbound links to grading rules. Neither site supplies scripts, fonts or API data. GradeForge bundles DM Sans and Fraunces locally.

www.tasteskill.dev is a footer attribution link only. The About portrait is served locally.
