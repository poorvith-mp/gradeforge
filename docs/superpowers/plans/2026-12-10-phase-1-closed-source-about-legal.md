# Phase 1: Closed source, About, Legal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove every open-source surface from GradeForge, route support to `contact@poorvithmp.com`, rewrite the About page and add a Legal page.

**Architecture:** Copy and routing changes only. No calculator logic changes. The admin-editable text system (`siteText` + `public/_kit/content-schema.json`) must stay in sync, guarded by `test/site-content.test.mjs`. The network allowlist test gains a guard against GitHub links.

**Tech Stack:** React 18, React Router 6, Vite 6 multi-page, Tailwind 3, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-10-gradeforge-v3-design.md`

## Global Constraints
- Read `AGENTS.md` (repo) and `../../engineering-system/engineer-mode.md` first. Explain-before-merge (3 questions to Poorvith) runs before every commit.
- Branch: `phase-1/closed-source` from `main` at `f066dca` or later. Do not push, deploy or merge without Poorvith asking.
- Contact email: `contact@poorvithmp.com` (as `mailto:`). Secondary: `https://poorvithmp.com`. Never use any Canvas or `canvasclasses` address.
- No new dependencies. No network calls from app code (commandment 1).
- Every `siteText('key', 'text')` default must equal the `default` of the same key in `public/_kit/content-schema.json`.
- `worker/site-kit.js` is a verbatim copy; never edit it.
- Plain, short words in all copy. No "open source", "MIT", "pull request", "GitHub" anywhere in `src/`, `public/`, root `*.html`, `README.md`.
- Do not promise "no paywalls" or "free forever": a paid version is planned.
- `npm test` needs `npm run build` first.

## Blocker before Task 3
Task 3 needs Poorvith's own 2–3 sentences on **why he built GradeForge**. Ask him. Do not invent the story. If he has not answered, finish Tasks 1, 2, 4, 5 and stop before Task 3.

---

### Task 1: Guard against GitHub links (test first)

**Files:**
- Modify: `test/network-allowlist.test.mjs` (remove `'github.com'` from `ALLOWED_DOMAINS`, add a test)

**Interfaces:**
- Produces: a failing test that later tasks make pass.

- [ ] **Step 1: Write the failing test.** Remove the line `  'github.com',` from `ALLOWED_DOMAINS`. Append:

```js
test('no GitHub or open-source wording ships in source or built pages', () => {
  const root = path.resolve(__dirname, '..');
  const files = [];
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(tsx?|html|json)$/.test(p)) files.push(p);
    }
  })(path.join(root, 'src'));
  files.push(path.join(root, 'public/_kit/content-schema.json'));
  for (const f of fs.readdirSync(root)) if (f.endsWith('.html')) files.push(path.join(root, f));
  const banned = /github\.com|open[ -]source|pull request|CONTRIBUTING\.md/i;
  for (const f of files) {
    const text = fs.readFileSync(f, 'utf8');
    assert.ok(!banned.test(text), `${path.relative(root, f)} still mentions GitHub/open source`);
  }
});
```

- [ ] **Step 2: Run it and see it fail.** `npm run build && node --experimental-strip-types --test test/network-allowlist.test.mjs`. Expected: FAIL naming `src/components/layout/Footer.tsx` (or another file with a GitHub link) and the domain test failing on `github.com`.

- [ ] **Step 3: Do not commit yet.** Tasks 2 and 4 make it pass.

### Task 2: Contact page, Footer, Docs FAQ

**Files:**
- Modify: `src/pages/ContactPage.tsx:4,42-58`
- Modify: `src/components/layout/Footer.tsx:39-46`
- Modify: `src/pages/DocsPage.tsx:303-311`
- Modify: `public/_kit/content-schema.json` (contact group: replace the three `contact.github.*` fields; docs group: `docs.faq` default, last item)
- Test: `test/site-content.test.mjs`, `test/network-allowlist.test.mjs`

- [ ] **Step 1: Contact card.** In `ContactPage.tsx`, change the icon import `GitPullRequest` to `Bug`. Replace the first card (lines 42–58) with:

```tsx
<div className="p-6 border border-gpline bg-paper space-y-3">
  <div className="flex items-center gap-2 text-gpblue font-bold text-base font-serif">
    <Bug className="w-5 h-5" /> <span data-cms="contact.report.title">{siteText('contact.report.title', 'Report a bug or request a preset')}</span>
  </div>
  <p className="text-xs sm:text-sm text-gpmuted leading-relaxed m-0">
    <span data-cms="contact.report.body">{siteText('contact.report.body', 'Tell me what you did, what you expected and what happened. For a preset, send your university name and a link to its official grading rules.')}</span>
  </p>
  <a
    href="mailto:contact@poorvithmp.com?subject=GradeForge"
    className="inline-flex min-h-11 items-center gap-1.5 text-xs font-mono font-bold text-gpblue hover:underline pt-2"
  >
    <span data-cms="contact.report.cta">{siteText('contact.report.cta', 'Email contact@poorvithmp.com')}</span>
  </a>
</div>
```

  Change the direct card body default to `'For anything else, email me or visit my website.'` (update the schema `contact.direct.body` default to the same text).

- [ ] **Step 2: Schema.** In `public/_kit/content-schema.json`, replace the three `contact.github.*` objects with:

```json
{ "key": "contact.report.title", "label": "Report card heading", "type": "text", "default": "Report a bug or request a preset", "max": 60 },
{ "key": "contact.report.body", "label": "Report card text", "type": "long", "default": "Tell me what you did, what you expected and what happened. For a preset, send your university name and a link to its official grading rules.", "max": 300 },
{ "key": "contact.report.cta", "label": "Report card button", "type": "text", "default": "Email contact@poorvithmp.com", "max": 60 }
```

- [ ] **Step 3: Footer.** In `Footer.tsx`, replace the GitHub `<a>` (lines 39–46) with:

```tsx
<Link to="/legal" className="hover:text-gpblue transition-colors">Legal</Link>
```

- [ ] **Step 4: Docs FAQ.** In `DocsPage.tsx` replace the last FAQ answer paragraph text with: `Email <a href="mailto:contact@poorvithmp.com" className="text-gpblue underline">contact@poorvithmp.com</a> with your university name and a link to its official grading regulations. Built-in presets are only added from official sources.` Change the question to `How can I get my university added as a preset?`. In the schema's `docs.faq` default (a JSON string), replace the last item with `{"question": "How can I get my university added as a preset?", "answer": "Email contact@poorvithmp.com with your university name and a link to its official grading regulations. Built-in presets are only added from official sources."}`. Keep the JSON escaping valid.

- [ ] **Step 5: Run.** `node --experimental-strip-types --test test/site-content.test.mjs`. Expected: PASS.

### Task 3: About page rewrite (needs Poorvith's "why")

**Files:**
- Modify: `src/pages/AboutPage.tsx` (whole file)
- Modify: `about.html:7,15` (meta description)
- Modify: `public/_kit/content-schema.json` (about group)

**Structure (top to bottom), each text wrapped in `siteText` with `data-cms`:**
1. Eyebrow `about.eyebrow` = `About GradeForge`. Title `about.title` = `A grade calculator that fits in your pocket.`
2. Section "Why I built it" (`about.why.title`, `about.why.body`): Poorvith's text, lightly edited in his voice (`personal-brand/brand-system/AGENTS.md`). Show him the edit before saving.
3. Section "What it does" (`about.what.body`) = `Pick your university's scale, add your subjects, and see your SGPA and CGPA. Everything stays on your device.` Two links underneath: `How it works →` to `/docs`, `Privacy and terms →` to `/legal` (React Router `Link`).
4. Section "The maker" (`about.author.title` = `The maker`; `about.author.body`) = `I'm Poorvith M P, a B.Tech student in Bengaluru. I build small, careful tools for students.` Confirm the wording with Poorvith. Links: `poorvithmp.com` and `mailto:contact@poorvithmp.com`.
- Remove the four principle cards and their schema keys `about.principles.1–4.*` and `about.intro` (the "no paywalls" claim must go). Remove `SlidersIcon`, `ExternalLink`, unused icons.
- Wrap the page in `main className="w-[min(720px,92vw)] mx-auto py-8 sm:py-12"`; one reading column.

- [ ] **Step 1:** Ask Poorvith for the "why" text and approve the maker line.
- [ ] **Step 2:** Write the page and update the schema (add the new keys, delete removed ones, defaults identical to code).
- [ ] **Step 3:** `about.html` description: `Why GradeForge exists and who makes it. A private SGPA and CGPA calculator for students.`
- [ ] **Step 4:** `npm run build && node --experimental-strip-types --test test/site-content.test.mjs test/network-allowlist.test.mjs`. Expected: PASS.

### Task 4: Legal page

**Files:**
- Create: `src/pages/LegalPage.tsx`
- Create: `legal.html` (copy of `about.html` with title `Legal — GradeForge`, canonical `/legal`, `@type` `WebPage`)
- Modify: `src/App.tsx` (routes), `vite.config.ts` (input `legal`), `tailwind.config.js` (content `./legal.html`), `public/sw.js:3-18` (add `'/legal.html'`), `sitemap.xml` and `public/sitemap.xml` (add `/legal`, monthly, 0.4)
- Test: `test/sw-build.test.mjs` must still pass

- [ ] **Step 1: Routes.** In `App.tsx` import `LegalPage` and add:

```tsx
<Route path="/legal" element={<LegalPage />} />
<Route path="/legal.html" element={<Navigate to="/legal" replace />} />
```

- [ ] **Step 2: Page.** Plain JSX (not admin-editable, so legal text only changes on purpose). Use `MetaTags` with `title="Legal — GradeForge"`, `canonicalPath="/legal"`. Content:

```tsx
<main className="w-[min(720px,92vw)] mx-auto py-8 sm:py-12 space-y-10 text-sm sm:text-base leading-relaxed">
  <header>
    <p className="text-xs font-mono font-semibold uppercase tracking-widest text-gpblue mb-1">Legal</p>
    <h1 className="text-3xl sm:text-4xl font-serif font-bold text-ink">Privacy and terms</h1>
    <p className="text-gpmuted mt-2">Last updated 10 December 2026.</p>
  </header>
  <section id="privacy" className="space-y-3">
    <h2 className="text-xl font-serif font-bold text-ink">Privacy</h2>
    <ul className="list-disc pl-5 space-y-2 text-gpmuted">
      <li>Your grades, subjects, scales and name are saved only in this browser (local storage). They are never sent to a server.</li>
      <li>There are no accounts and no advertising or tracking cookies.</li>
      <li>We count anonymous page visits at the edge to see how many people use the site. This never includes anything you type. Do Not Track is respected.</li>
      <li>The first time you visit, the page that sent you here is noted in your own browser only, never sent anywhere.</li>
      <li>A share link carries your plan inside the link itself. Anyone with the link can see it, so share it with care.</li>
      <li>To delete everything, use "Clear all data" in the calculator or clear this site's data in your browser.</li>
    </ul>
  </section>
  <section id="terms" className="space-y-3">
    <h2 className="text-xl font-serif font-bold text-ink">Terms</h2>
    <ul className="list-disc pl-5 space-y-2 text-gpmuted">
      <li>GradeForge gives estimates for planning. It is not an official transcript or grade card. Your university's results are final.</li>
      <li>Grades estimated from marks are guesses where your university uses relative grading.</li>
      <li>The service is provided as is, without warranty. Check important numbers with your university.</li>
      <li>© 2026 Poorvith M P. All rights reserved. You may use the site; you may not copy or resell its code or design.</li>
    </ul>
  </section>
  <section className="space-y-2">
    <h2 className="text-xl font-serif font-bold text-ink">Contact</h2>
    <p className="text-gpmuted">Questions: <a className="text-gpblue underline" href="mailto:contact@poorvithmp.com">contact@poorvithmp.com</a></p>
  </section>
</main>
```

  Before writing the privacy list, re-verify each line against the code: `src/utils/storage.ts`, `src/utils/attribution.ts`, `worker/index.js`, and the footer text. If any line is not true, fix the line, not the code. Tell Poorvith this is a plain-language draft, not legal advice.

- [ ] **Step 3: Build wiring.** Add the vite input `legal: resolve(__dirname, 'legal.html')`, the tailwind content path, the service-worker precache entry, both sitemap entries.
- [ ] **Step 4:** `npm run build && npm test`. Expected: all PASS, including the Task 1 test.

### Task 5: Repo files and docs that are now wrong

**Files:**
- Replace: `LICENSE` with:

```
Copyright (c) 2026 Poorvith M P. All rights reserved.

This software and its source code are proprietary and confidential.
No part of it may be copied, modified, distributed or used to make
derivative works without written permission from the copyright holder.
```

- Delete: `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `.github/PULL_REQUEST_TEMPLATE.md` (and the empty `.github/`).
- Modify: `docs/checklists/add-preset.md` step 2: replace "following the schema in `CONTRIBUTING.md`" with the schema inline: `id` (kebab-case, unique), `name`, `maxScale`, `isCustom: false`, `region`, `description`, `formula` {`sgpa`, `cgpa`, `percentage`?, `note`?}, `grades` [{`label`, `point`}], `verifiedAgainst` (https URL of the official document), `verifiedOn` (YYYY-MM-DD).
- Modify: `SECURITY.md`: report privately to `contact@poorvithmp.com`; no public issues.
- Modify: `README.md`: remove licence badge/section, contributing section and any GitHub links; add "Proprietary. All rights reserved." and "Support: contact@poorvithmp.com".
- Modify: `AGENTS.md`: "Where to look" row "Contributor rules, preset schema" becomes `docs/checklists/add-preset.md`; the opening line about `CONTRIBUTING.md` points there too.
- Modify: `CHANGELOG.md`: add `## Unreleased` → `- GradeForge is now closed source. GitHub links removed; support by email. New Legal page. About page rewritten.`
- Modify: `CONTEXT.md`: add **Legal page.** Privacy and terms in plain words. Lives in: `src/pages/LegalPage.tsx`.
- Modify: `docs/overview/decisions.md`: add `2026-12-10: GradeForge is closed source (private repo, proprietary licence). Support moves to contact@poorvithmp.com. Why: paid version planned.`
- Modify: `backlog/fixes.md`: in "Paid rebuild vs today's rules", mark the MIT licence point as done.
- Check: `grep -rniE "github|open.?source|MIT licen|contribut" --exclude-dir=node_modules --exclude-dir=dist --exclude-dir=.git .` returns only historical files (`docs/superpowers/specs/2026-08-15-*`, `CHANGELOG.md` old entries, `worker/site-kit.js`). Show the output to Poorvith.

### Task 6: Verify and close the phase
- [ ] `npm run build && npm test`: all PASS. Paste the summary line.
- [ ] Run `npm run preview`. With Playwright (use the one in `../poorvithmp`: `npx playwright` from there, pointing at the preview URL) open `/about`, `/legal`, `/contact`, `/docs` at 390×844, 768×1024 and 1280×800. For each: no horizontal scroll (`document.documentElement.scrollWidth <= innerWidth`), footer shows Legal and no GitHub, the mailto link has `href="mailto:contact@poorvithmp.com..."`, Tab reaches every link with a visible focus ring. Save screenshots to the scratchpad and report widths and results.
- [ ] Explain-before-merge: ask Poorvith 3 questions on the diff (e.g. why the legal text is not `siteText`; what `site-content.test.mjs` catches; what breaks if `/legal.html` is left out of `vite.config.ts`).
- [ ] Commit (one per task is fine) ending with the attribution line from the session. Report files changed, evidence, and what was not checked. Stop and wait for approval of Phase 2.
