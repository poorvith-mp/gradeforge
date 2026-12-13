# Phase 6: Mobile-first pass Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every page works well on a phone held in one hand (360–430px), stays fast, and keeps today's look on desktop.

**Architecture:** First add an automated Playwright check (overflow, tap target size, input font size, keyboard focus) that fails today. Then fix pages one at a time until it passes: bottom tab bar on phones, card layout for subject rows, a sticky result bar on the calculator, all remaining modals moved into `Sheet`. Visual identity (colours, fonts in `src/index.css` and `tailwind.config.js`) stays the same.

**Tech Stack:** React 18, Tailwind 3, `@playwright/test` (new dev dependency, approved with this plan), Vite preview.

**Spec:** `docs/superpowers/specs/2026-12-10-gradeforge-v3-design.md`

## Global Constraints
- Branch `phase-6/mobile-pass` from verified Phase 5.
- Do not change the palette, fonts or brand mark. Do not add UI libraries.
- Tap targets ≥ 44×44 CSS px. Inputs, selects and textareas ≥ 16px font on phones (stops iOS zoom). Respect `env(safe-area-inset-*)`. Respect `prefers-reduced-motion`.
- Widths checked: 360×740, 390×844, 430×932, 768×1024, 1280×800.
- Page weight must not grow: record `dist/assets` JS+CSS gzip size before and after (`npx vite build` output) and report both.
- Only `@playwright/test` may be added (dev). Install Chromium only: `npx playwright install chromium`.

---

### Task 1: Failing mobile checks

**Files:**
- Modify: `package.json` (devDependency `@playwright/test`; script `"e2e": "playwright test"`)
- Create: `playwright.config.ts`, `e2e/mobile.spec.ts`
- Modify: `.gitignore` (`test-results/`, `playwright-report/`)

- [ ] **Step 1:** `npm i -D @playwright/test && npx playwright install chromium`.
- [ ] **Step 2: Config.**

```ts
import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'e2e',
  webServer: { command: 'npm run build && npx vite preview --port 4173 --strictPort', port: 4173, reuseExistingServer: true, timeout: 180_000 },
  use: { baseURL: 'http://localhost:4173' },
  projects: [
    { name: 'phone-360', use: { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true } },
    { name: 'phone-390', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: 'tablet', use: { viewport: { width: 768, height: 1024 } } },
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
  ],
});
```

- [ ] **Step 3: Spec.**

```ts
import { test, expect } from '@playwright/test';
const ROUTES = ['/', '/calculator', '/result', '/about', '/docs', '/contact', '/legal'];

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('gradepath_onboarded', 'true')); // keep onboarding out of the way
});

for (const route of ROUTES) {
  test(`${route}: no sideways scroll`, async ({ page }) => {
    await page.goto(route);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test(`${route}: tap targets and input size on phones`, async ({ page }, info) => {
    test.skip(!info.project.name.startsWith('phone'));
    await page.goto(route);
    const small = await page.$$eval('main a, main button, header a, header button, nav a, nav button, footer a', (els) =>
      els.filter((e) => {
        const r = e.getBoundingClientRect();
        const inline = getComputedStyle(e).display === 'inline' && e.closest('p, li');
        return r.width > 0 && !inline && (r.height < 44 || r.width < 44);
      }).map((e) => (e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 30)));
    expect(small, `small tap targets: ${small.join(', ')}`).toEqual([]);
    const tinyInputs = await page.$$eval('input, select, textarea', (els) =>
      els.filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16).length);
    expect(tinyInputs).toBe(0);
  });
}

test('calculator: keyboard reaches the first grade select', async ({ page }) => {
  await page.goto('/calculator');
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab');
    if (await page.evaluate(() => document.activeElement?.tagName === 'SELECT')) return;
  }
  throw new Error('no select reached by keyboard');
});
```

  Links inside running text (`p`, `li`) are excused from the 44px rule (WCAG 2.5.8 inline exception).
- [ ] **Step 4:** `npm run e2e`. Expected: FAIL on several routes (e.g. 14px inputs in `SubjectRow`, small footer links, small header links at 360). Save the list of failures; it is the to-do list for Tasks 2–5.

### Task 2: Navigation on phones

**Files:**
- Modify: `src/components/layout/Header.tsx` (remove the `/print` early return; it no longer exists after Phase 5)
- Create: `src/components/layout/BottomNav.tsx`
- Modify: `src/App.tsx` / `Layout` (render `BottomNav` below `lg`, hidden on `/result`; add `pb-[calc(64px+env(safe-area-inset-bottom))] lg:pb-0` to the page wrapper)
- Modify: `src/components/layout/Footer.tsx` (links become `min-h-11 inline-flex items-center`)

- Phone header: brand mark + theme toggle only (44px). The text nav hides below `lg`.
- `BottomNav`: fixed bottom, 64px + safe area, 4 tabs with icon + label: Calculator (`Calculator`), Result (`BarChart3`), Docs (`BookOpen`), More (`Menu` → small `Sheet` with About, Contact, Legal, theme). Active tab uses `--blue`. `aria-label="Primary"` moves here on phones; `aria-current="page"` on the active tab.
- [ ] Implement, run `npm run e2e`, check the header/footer failures are gone.

### Task 3: Calculator on phones

**Files:**
- Modify: `src/components/calculator/SubjectRow.tsx`, `SemesterCard.tsx`, `SemesterList.tsx`, `ScaleSelector.tsx`, `ResultsSummary.tsx`, `src/pages/CalculatorPage.tsx`
- Create: `src/components/calculator/StickyResultBar.tsx`

- `SubjectRow` below `sm`: a card. Row 1 = name input (full width). Row 2 = Credits (stepper: − / value / +, step 0.5, 44px buttons) + Grade select + Marks button + delete. All inputs `text-base sm:text-sm`. Incomplete hint stays.
- `SemesterCard`: actions (rename, duplicate, delete) go into a `⋯` menu on phones; SGPA shown in the card header.
- `ScaleSelector`: on phones it shows the current scale as one tappable row ("Presidency University… · Change") that opens a `Sheet` with the same search list used in onboarding step 2 (extract it into `src/components/calculator/ScalePicker.tsx` and reuse in `UniversityStep`).
- `StickyResultBar` (phones only, above `BottomNav`): `SGPA x.xx · CGPA y.yy · {credits} cr` and a `View result` button → `/result`. Hidden while a sheet is open and when there are no subjects.
- Toolbar buttons on `CalculatorPage` (share, export, convert, target, guided setup) collapse into one "Tools" button on phones opening a `Sheet` with the list.
- [ ] Implement, run `npm run e2e` (phone projects) until the calculator routes pass.

### Task 4: Remaining modals into `Sheet`

**Files:**
- Modify: `src/components/calculator/ConvertModal.tsx`, `TargetPlannerModal.tsx`, `ShareModal.tsx`, `ExportImportModal.tsx`
- Delete: `src/components/calculator/ReportCardModal.tsx` (the result page replaces it; point its button to `/result`)

- Wrap each modal's body in `<Sheet title=… footer=…>`; delete each one's own overlay/close/escape code. Keep their logic untouched.
- [ ] `npm run build && npm test && npm run e2e`. Expected: PASS.

### Task 5: Content pages, speed, PWA

**Files:**
- Modify: `src/pages/HomePage.tsx`, `DocsPage.tsx` (wide formula tables: wrap in `overflow-x-auto` with a visible scroll hint; long formulas `break-words`), `AboutPage.tsx`, `ContactPage.tsx`, `LegalPage.tsx` (spacing only)
- Modify: `src/index.css` (`html { -webkit-text-size-adjust: 100%; }`, `body { overscroll-behavior-y: none }` only on `/result` if needed)
- Modify: `index.html` and other entries: `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`
- Check: `public/manifest.webmanifest` (`start_url: /calculator`, `display: standalone` already right; add `"shortcuts"` for Calculator and Result)

- Home page on phones: the primary CTA ("Start calculating") is visible without scrolling at 390×844.
- Speed: run `npx lighthouse http://localhost:4173/calculator --preset=perf --form-factor=mobile --screenEmulation.mobile --quiet --output=json` (via `npx`, nothing installed). Report Performance, LCP and CLS for `/` and `/calculator`. If fonts are the main cost, trim the Google Fonts request to the weights actually used (check with grep for `font-bold`, `font-semibold` etc.), do not change the families.
- [ ] Implement; `npm run e2e` all projects PASS.

### Task 6: Verify and close
- [ ] `npm run build && npm test && npm run e2e`: paste the summary lines.
- [ ] Screenshots of `/`, `/calculator` (with Presidency sample), `/result` at 360, 390, 768, 1280 into the scratchpad; show Poorvith the phone ones.
- [ ] Bundle size before/after table; Lighthouse numbers.
- [ ] Docs: `docs/TESTING.md` (how to run `npm run e2e`), `docs/overview/architecture.md` (BottomNav, Sheet everywhere, ScalePicker), `CHANGELOG.md`; bump version to `3.0.0` in `package.json` and CHANGELOG only if Poorvith wants to release (see `docs/checklists/release.md`).
- [ ] Explain-before-merge, commit, report. v3 is complete; next are the pocket features (spec open question 3) and the paid version (login, pricing) as separate specs.
