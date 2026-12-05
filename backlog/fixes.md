# Fixes and open questions

Found during the repo-standard pass on 2026-12-05.

## Three presets lack provenance
`uk-honours`, `german-scale` and `aus-7gpa` have no `verifiedAgainst`, though `CONTRIBUTING.md` says provenance is mandatory. Add official sources and `verifiedOn` dates, or mark them clearly as general conventions rather than verified presets.

## Paid rebuild vs today's rules
The 2026-11-29 plan (sign-in, Cloudflare D1 sync, Razorpay subscriptions) breaks commandment 1 (client-side only), the PR template's "zero telemetry" box, and the MIT licence in the README. If the rebuild goes ahead, rewrite those rules and the licence in the same change; until then the client-side rules hold.

## features.md is a stale plan
`features.md` (2026-08-20, target 3.0.0) describes work that shipped as 2.1.0. Move it to `docs/` as history or delete it.
