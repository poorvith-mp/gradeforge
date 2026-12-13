# Phase 5: Step-by-step onboarding and full-screen result Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A first-time student is walked, one screen at a time, from "pick your university" to a full-screen result page with their SGPA/CGPA that they can save as PDF, keep in this browser, or print.

**Architecture:** Replace `QuickstartModal.tsx` with `OnboardingFlow.tsx`, a step machine rendered inside the `Sheet` from Phase 3 (bottom sheet on phones, centred pop-up on desktop, like `own/poorvithmp/src/components/LabDownloadModal.jsx`). Step state is a pure reducer in `src/utils/onboarding.ts` so it can be unit-tested. The result is a new route `/result` (no header/footer) built on the existing `buildPrintModel`, with print CSS for PDF/print. `/print` redirects to `/result`.

**Tech Stack:** React 18, React Router 6, Tailwind 3, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-10-gradeforge-v3-design.md`

## Global Constraints
- Branch `phase-5/onboarding-result` from verified Phase 4.
- **PDF decision (spec open question 2):** default is the browser's print dialog ("Save as PDF"), no new dependency. Do not add `jspdf` or similar unless Poorvith has said yes in writing; if he has, add a separate task for it.
- Keep the flag key `gradepath_onboarded` and its helpers in `storage.ts`. Keep the unofficial watermark on every printed/PDF page (`PRINT_WATERMARK`).
- Everything the user types is saved through the existing `GradeContext` actions (autosave to `gradepath_state_v2`). No new storage keys except as listed.
- The flow must work one-handed on a 360px-wide phone: primary button bottom-right inside the sheet footer, ≥ 44px, inputs `text-base`.
- Respect `prefers-reduced-motion`.

---

### Task 1: Onboarding step machine (TDD)

**Files:**
- Create: `src/utils/onboarding.ts`
- Test: create `test/onboarding.test.mjs`

**Interfaces:**
- Produces:

```ts
export type OnboardingStep = 'welcome' | 'university' | 'scale' | 'semester' | 'subjects' | 'done';
export const STEP_ORDER: OnboardingStep[] = ['welcome', 'university', 'scale', 'semester', 'subjects', 'done'];
export interface OnboardingState { step: OnboardingStep; scaleId: string | null; semesterId: string | null }
export type OnboardingAction =
  | { type: 'next' } | { type: 'back' }
  | { type: 'pickScale'; scaleId: string }
  | { type: 'semesterReady'; semesterId: string }
  | { type: 'skipTo'; step: OnboardingStep };
export function initialOnboarding(): OnboardingState;  // { step: 'welcome', scaleId: null, semesterId: null }
export function onboardingReducer(s: OnboardingState, a: OnboardingAction): OnboardingState;
export function stepIndex(step: OnboardingStep): number;   // 0-based, for "Step 2 of 5" ('done' not counted)
```

  Rules: `next` from `university` is ignored while `scaleId` is null; `next` from `semester` is ignored while `semesterId` is null; `pickScale` sets `scaleId` and moves to `scale`; `semesterReady` sets `semesterId` and moves to `subjects`; `back` never goes before `welcome`; `skipTo` jumps (used by "Use sample data" → `done`).

- [ ] **Step 1: Failing tests.**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { initialOnboarding, onboardingReducer as r, stepIndex } from '../src/utils/onboarding.ts';

test('cannot leave university step without a scale', () => {
  let s = r(initialOnboarding(), { type: 'next' });
  assert.equal(s.step, 'university');
  assert.equal(r(s, { type: 'next' }).step, 'university');
  s = r(s, { type: 'pickScale', scaleId: 'presidency-univ' });
  assert.deepEqual([s.step, s.scaleId], ['scale', 'presidency-univ']);
});

test('semester must exist before subjects', () => {
  let s = { step: 'semester', scaleId: 'x', semesterId: null };
  assert.equal(r(s, { type: 'next' }).step, 'semester');
  s = r(s, { type: 'semesterReady', semesterId: 'sem-1' });
  assert.equal(s.step, 'subjects');
});

test('back stops at welcome; index counts 5 steps', () => {
  assert.equal(r(initialOnboarding(), { type: 'back' }).step, 'welcome');
  assert.equal(stepIndex('subjects'), 4);
});
```

- [ ] **Step 2:** Run. Expected: FAIL. **Step 3:** Implement with a `switch`. **Step 4:** Run. Expected: PASS.

### Task 2: `OnboardingFlow` UI

**Files:**
- Create: `src/components/onboarding/OnboardingFlow.tsx`
- Create: `src/components/onboarding/steps/` — `WelcomeStep.tsx`, `UniversityStep.tsx`, `ScaleStep.tsx`, `SemesterStep.tsx`, `SubjectsStep.tsx` (one small file each)
- Delete: `src/components/onboarding/QuickstartModal.tsx` (after `CalculatorPage` no longer imports it)
- Modify: `src/pages/CalculatorPage.tsx:9,25,47-48,150,185-190`

**Interfaces:**
- Consumes: `Sheet`, `onboardingReducer`, `useGrade()` (`setSelectedScaleId`, `updateProfileName`, `addSemester`, `addSubject`, `updateSubject`, `removeSubject`, `loadSampleData`, `duplicateScaleAsCustom`), `CustomScaleModal` (Phase 3 editor), `MarksSheet` (Phase 4), `setOnboardingCompleted`.
- Produces: `<OnboardingFlow open onClose onOpenImport />`. On finish it calls `setOnboardingCompleted(true)` and `navigate('/result')`.

**Screens** (sheet header shows "Step n of 5" and a thin progress bar; footer has Back + primary button):
1. **Welcome.** "Let's set up your calculator. It takes about two minutes and stays on this device." Optional name field. Secondary links: "Try with sample data" (→ `loadSampleData()`, `skipTo: done`), "Restore a backup" (→ `onOpenImport`).
2. **University.** Search box (filters by name/region, `autoFocus` only on desktop to avoid the phone keyboard covering the list), region chips (India, US, …), list of presets + "My scales" (custom). Each row: name, region, `✓ Official` badge when `verifiedAgainst` is set. Tap = `pickScale`. Bottom: "My university isn't here" → opens `CustomScaleModal` empty; after save, `pickScale(newId)`.
3. **Scale.** Read-only grade table of the picked scale (label, points or "not counted", meaning). Lines for pass rules / class bands if present. Buttons: "Looks right" (next) and "Make my own copy to edit" (`duplicateScaleAsCustom` → editor → back here with the copy selected). Calls `setSelectedScaleId` on entry.
4. **Semester.** "Which semester are you entering?" Name field prefilled `Semester {n}` (n = existing count + 1). Next creates it with `addSemester(name)` and then removes its three placeholder subjects (`addSemester` currently adds 3 sample rows: either remove them here, or better, add an optional `withPlaceholders = true` parameter to `addSemester` and pass `false`). Dispatch `semesterReady` with the new id (read it back from `state.semesters` after the update, e.g. via a `useEffect` on length change, or make `addSemester` return the id: preferred, update its type).
5. **Subjects.** One subject at a time: Name, Credits (number, step 0.5), and either Grade (select) or "I have marks instead" (opens `MarksSheet`; on save, the estimated grade fills the select). "Add subject" appends and clears the form; the list above shows added subjects with edit/remove and a live SGPA line (`overall.semesterResults`). Primary button: "See my result" (enabled with ≥ 1 complete subject). Secondary: "Add another semester" (→ `skipTo: 'semester'`).

- [ ] **Step 1:** Make `addSemester(name?, withPlaceholders = true): string` return the new id (update `GradeContextType`). Existing callers unchanged.
- [ ] **Step 2:** Build the steps and the flow. Close (X / Escape / drag) at any step keeps what was entered and sets the onboarded flag only if at least one subject exists.
- [ ] **Step 3:** `CalculatorPage`: swap `QuickstartModal` for `OnboardingFlow`; rename the "Setup Guide" button to "Guided setup". Keep the auto-open rule at line 47.
- [ ] **Step 4:** `npm run build && npm test`. Expected: PASS.

### Task 3: Full-screen result page

**Files:**
- Create: `src/pages/ResultPage.tsx`
- Modify: `src/App.tsx` (route `/result`; `/print` → `<Navigate to="/result" replace />`; no Header/Footer on `/result`)
- Modify: `src/utils/printModel.ts` (add `degreeClass: string | null` using `getDegreeClass`)
- Modify: `src/index.css` (`@media print` block at line 102)
- Delete: `src/pages/PrintPage.tsx` once `/result` covers it (check `ReportCardModal` / `CalculatorPage` links to `/print` and point them to `/result`)
- Test: `test/print-model.test.mjs`

- [ ] **Step 1: Failing test.**

```js
test('print model carries the degree class', () => {
  const state = { selectedScaleId: 'presidency-univ', customScales: [], semesters: [
    { id: 's', name: 'Semester 1', subjects: [{ id: 'a', name: 'Maths', credits: 4, gradeLabel: 'A' }] },
  ] };
  assert.equal(buildPrintModel(state, '2026-12-10').degreeClass, 'First Class with Distinction');
});
```

  Run: FAIL. Implement (`degreeClass: getDegreeClass(overall.cgpa, scale)`). Run: PASS.
- [ ] **Step 2: Layout.** Move `Header`/`Footer` into a `Layout` component inside `BrowserRouter` that hides both when `useLocation().pathname === '/result'`.
- [ ] **Step 3: Page** (`min-h-dvh`, one column, `w-[min(760px,94vw)]`):
  - Top bar: "← Back to calculator" (Link to `/calculator`), GradeForge mark.
  - Hero: student name (if set), scale name, big CGPA (`displayGrade`), degree class line, total credits; when only one semester, label it "SGPA" not "CGPA".
  - One card per semester: name, SGPA, credits, subject table (Subject, Credits, Grade, Points; `—` for excluded).
  - Watermark line (`PRINT_WATERMARK`) and generated date at the bottom, always visible and printed.
  - Sticky action bar at the bottom on phones (top-right on desktop): **Save as PDF** (`window.print()`, with a one-line hint "Choose 'Save as PDF' as the printer"), **Print** (`window.print()`), **Save on this device** (calls `saveState(state)`; shows "Saved on this device" with the time; explains it stays in this browser and offers "Download backup file" via the existing JSON export in `src/utils/exportImport.ts`).
  - Empty state (no subjects): message + "Start guided setup" button (navigate to `/calculator` and open onboarding via `?setup=1`; read that param in `CalculatorPage`).
- [ ] **Step 4: Print CSS.** In `@media print`: hide the action bar and top bar (`print:hidden`), white background, black text, A4 margins (`@page { size: A4; margin: 14mm }`), semester cards `break-inside: avoid`.
- [ ] **Step 5:** `npm run build && npm test`. Expected: PASS.

### Task 4: Verify and close
- [ ] Playwright, fresh profile (empty localStorage), at 390×844 and 1280×800:
  1. `/calculator` opens onboarding automatically; at 390 the sheet is anchored to the bottom, at 1280 it is centred.
  2. Pick Presidency (search "presi"), see the table, add Semester 1, add three subjects (one with marks via the Marks sheet), "See my result" lands on `/result` with header/footer hidden and the right SGPA (compute by hand and write it in the report).
  3. Reload `/result`: same numbers. "Save on this device" shows the confirmation.
  4. `page.emulateMedia({ media: 'print' })` screenshot: no buttons, watermark visible.
  5. `/print` redirects to `/result`.
  6. Escape / drag handle closes the sheet; keyboard-only run through all five steps works.
- [ ] Docs: Docs page "Getting started" rewritten for the new flow; FAQ answer about printing points to `/result` (update the `docs.faq` schema default to match); `CHANGELOG.md`; `CONTEXT.md` (**Onboarding** now `OnboardingFlow.tsx`; **Result page** `/result`; remove **Report card / print summary** `/print` or mark it as redirect); `docs/overview/architecture.md` routes.
- [ ] Explain-before-merge, commit, report, stop for Phase 6 approval.
