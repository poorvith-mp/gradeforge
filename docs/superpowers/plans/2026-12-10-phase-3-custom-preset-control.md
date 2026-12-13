# Phase 3: Full control of your own presets Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Users can create, duplicate (from any built-in preset), edit, rename and delete their own grading scales, including grades that don't count, grade meanings, marks bands, pass rules and "no percentage". Built-in presets stay read-only.

**Architecture:** Custom scales already exist (`CustomScaleModal.tsx`, `saveCustomScale` / `deleteCustomScale` in `GradeContext`). This phase (1) makes `validateState` keep the new optional fields from Phase 2, (2) adds a pure `duplicateScale` helper, (3) adds a reusable `Sheet` component (bottom sheet on phones, centred dialog on desktop) that Phase 5 reuses, and (4) rebuilds the editor inside it.

**Tech Stack:** React 18, TypeScript, Tailwind 3, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-10-gradeforge-v3-design.md`

## Global Constraints
- Branch `phase-3/custom-presets` from verified Phase 2.
- Commandment 4: every older saved shape still loads; add a compat test for the new fields.
- Built-in presets (`isCustom: false`) are never editable or deletable. Editing a built-in = "Make my own copy".
- Limits stay as today: 15 custom scales, 30 grades per scale, label ≤ 5 chars.
- Hit targets ≥ 44px; inputs `text-base` (16px) on phones so iOS does not zoom.
- No new dependencies.

---

### Task 1: Keep new fields in saved custom scales (TDD)

**Files:**
- Modify: `src/utils/storage.ts:22-56` (custom scale mapping in `validateState`)
- Test: `test/storage.compat.test.mjs`

**Interfaces:**
- Consumes: `Grade.excluded`, `Grade.description`, `GradingScale.percentage | markBands | passRules | classBands` (Phase 2 types).
- Produces: `validateState` returns custom scales with those fields cleaned and bounded.

- [ ] **Step 1: Failing test.**

```js
test('keeps v3 custom-scale fields and bounds them', () => {
  const v = validateState({
    selectedScaleId: 'custom-1', semesters: [],
    customScales: [{
      id: 'custom-1', name: 'Mine', maxScale: 10, isCustom: true, percentage: 'none',
      grades: [{ label: 'o', point: 10, description: 'Outstanding' }, { label: 's', point: 0, excluded: true }],
      markBands: [{ label: 'O', min: 90 }, { label: 'F', min: -5 }, { label: 'X', min: 'bad' }],
      passRules: { minAggregate: 40, minEndTerm: 130 },
      classBands: [{ label: 'Distinction', minCgpa: 8 }],
    }],
  });
  const s = v.customScales[0];
  assert.deepEqual(s.grades, [
    { label: 'O', point: 10, description: 'Outstanding' },
    { label: 'S', point: 0, excluded: true },
  ]);
  assert.equal(s.percentage, 'none');
  assert.deepEqual(s.markBands, [{ label: 'O', min: 90 }, { label: 'F', min: 0 }]);
  assert.deepEqual(s.passRules, { minAggregate: 40, minEndTerm: 100 });
  assert.deepEqual(s.classBands, [{ label: 'Distinction', minCgpa: 8 }]);
});

test('2.x custom scales without v3 fields load unchanged', () => {
  const v = validateState({ selectedScaleId: 'c', semesters: [], customScales: [
    { id: 'c', name: 'Old', maxScale: 10, isCustom: true, grades: [{ label: 'A', point: 9 }] },
  ] });
  assert.deepEqual(v.customScales[0].grades, [{ label: 'A', point: 9 }]);
  assert.equal(v.customScales[0].markBands, undefined);
  assert.equal(v.customScales[0].percentage, undefined);
});
```

- [ ] **Step 2:** `node --experimental-strip-types --test test/storage.compat.test.mjs`. Expected: FAIL.
- [ ] **Step 3: Implement.** In the grade map: add `...(g.excluded === true ? { excluded: true } : {})` and `...(bounded(g.description, 40) ? { description: bounded(g.description, 40) } : {})`. After `formula`, add:

```ts
const pct = (n: unknown) => Math.min(100, Math.max(0, Number(n)));
const markBands = Array.isArray(scale.markBands)
  ? scale.markBands.slice(0, 30)
      .filter((b) => bounded(b?.label, 5) && Number.isFinite(Number(b?.min)))
      .map((b) => ({ label: bounded(b.label, 5).toUpperCase(), min: pct(b.min) }))
  : [];
const passRules = scale.passRules && Number.isFinite(Number(scale.passRules.minAggregate))
  ? {
      minAggregate: pct(scale.passRules.minAggregate),
      ...(Number.isFinite(Number(scale.passRules.minEndTerm)) ? { minEndTerm: pct(scale.passRules.minEndTerm) } : {}),
    }
  : undefined;
const classBands = Array.isArray(scale.classBands)
  ? scale.classBands.slice(0, 10)
      .filter((b) => bounded(b?.label, 40) && Number.isFinite(Number(b?.minCgpa)))
      .map((b) => ({ label: bounded(b.label, 40), minCgpa: Math.min(maxScale, Math.max(0, Number(b.minCgpa))) }))
  : [];
```

  and spread into the returned scale: `...(scale.percentage === 'none' ? { percentage: 'none' as const } : {})`, `...(markBands.length ? { markBands } : {})`, `...(passRules ? { passRules } : {})`, `...(classBands.length ? { classBands } : {})`.
- [ ] **Step 4:** Run all storage and share tests (`test/share.test.mjs` uses `validateState`). Expected: PASS.

### Task 2: `duplicateScale` and grade validation (TDD)

**Files:**
- Create: `src/utils/scales.ts`
- Modify: `src/utils/calculations.ts` (`validateScaleEntries` keeps `excluded`, `description`)
- Test: create `test/scales.test.mjs`

**Interfaces:**
- Produces: `duplicateScale(source: GradingScale, existingNames: string[], now = Date.now()): GradingScale` — deep copy, `id: \`custom-${now}\``, `isCustom: true`, `name: \`${source.name} (my copy)\`` (append ` 2`, ` 3`… if taken), drops `verifiedAgainst` / `verifiedOn` (a user copy is not verified), keeps everything else.
- `validateScaleEntries` returns entries `{ label, point, excluded?, description? }`.

- [ ] **Step 1: Failing tests.**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { duplicateScale } from '../src/utils/scales.ts';
import { validateScaleEntries } from '../src/utils/calculations.ts';
import { PRESET_GRADING_SCALES } from '../src/constants/presets.ts';

const pres = PRESET_GRADING_SCALES.find((s) => s.id === 'presidency-univ');

test('duplicating a preset makes an unverified custom copy', () => {
  const c = duplicateScale(pres, [], 42);
  assert.equal(c.id, 'custom-42');
  assert.equal(c.isCustom, true);
  assert.equal(c.name, 'Presidency University, Bengaluru (10-point) (my copy)');
  assert.equal(c.verifiedAgainst, undefined);
  assert.deepEqual(c.grades, pres.grades);
  assert.notEqual(c.grades, pres.grades); // deep copy
  assert.deepEqual(c.markBands, pres.markBands);
});

test('duplicate names do not clash', () => {
  const taken = ['Presidency University, Bengaluru (10-point) (my copy)'];
  assert.equal(duplicateScale(pres, taken, 1).name, 'Presidency University, Bengaluru (10-point) (my copy) 2');
});

test('validateScaleEntries keeps excluded and description', () => {
  const r = validateScaleEntries([{ label: 's', point: 0, excluded: true, description: 'Done' }], 10);
  assert.deepEqual(r.entries, [{ label: 'S', point: 0, excluded: true, description: 'Done' }]);
});
```

- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3: Implement.**

```ts
import type { GradingScale } from '../types/grade.ts';

export function duplicateScale(source: GradingScale, existingNames: string[], now = Date.now()): GradingScale {
  const { verifiedAgainst: _v, verifiedOn: _o, ...rest } = structuredClone(source);
  const base = `${source.name} (my copy)`;
  let name = base;
  for (let n = 2; existingNames.includes(name); n++) name = `${base} ${n}`;
  return { ...rest, id: `custom-${now}`, name: name.slice(0, 60), isCustom: true };
}
```

  Note the 60-char name cap in `validateState`: the test name is under 60? `Presidency University, Bengaluru (10-point) (my copy)` is 53 chars, fine. In `validateScaleEntries`, push `{ label, point, ...(entry.excluded ? { excluded: true } : {}), ...(entry.description ? { description: String(entry.description).slice(0, 40) } : {}) }`.
- [ ] **Step 4:** Run all tests. Expected: PASS.

### Task 3: `Sheet` component

**Files:**
- Create: `src/components/ui/Sheet.tsx`

**Interfaces:**
- Produces (Phase 5 relies on this exact API):

```tsx
interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;          // used for aria-labelledby
  children: React.ReactNode;
  footer?: React.ReactNode; // sticky action bar
  size?: 'md' | 'lg';     // desktop max width: md = 32rem, lg = 48rem
}
export const Sheet: React.FC<SheetProps>;
```

**Behaviour:**
- Overlay: `fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm lg:items-center lg:p-6`. Click on the overlay (not the panel) closes.
- Panel: `w-full max-h-[92dvh] flex flex-col bg-paper border border-gpline rounded-t-[1.5rem] shadow-2xl lg:rounded-2xl` plus `lg:max-w-lg` / `lg:max-w-3xl`. Bottom padding `pb-[env(safe-area-inset-bottom)]`.
- Phone: a 40×4px drag handle at the top (`lg:hidden`). Dragging the handle down more than 80px closes (pointer events on the handle only; no library). Under `prefers-reduced-motion`, no slide animation.
- Slide-up animation: CSS keyframes in `src/index.css` (`@keyframes sheet-up { from { transform: translateY(100%) } to { transform: none } }`, 200ms ease-out, desktop uses fade).
- Header: title `h2` + close button (44×44, `aria-label="Close"`). Body scrolls (`overflow-y-auto overscroll-contain`). Footer sticky at the bottom.
- `role="dialog" aria-modal="true"`. Escape closes. Focus moves to the first focusable element on open, is trapped inside, and returns to the opener on close. Body scroll is locked while open (`document.body.style.overflow = 'hidden'`, restored on close).

- [ ] **Step 1:** Write the component.
- [ ] **Step 2:** `npx tsc --noEmit`. Expected: no errors. (Behaviour is checked with Playwright in Task 5.)

### Task 4: Scale editor in the sheet + "Make my own copy"

**Files:**
- Modify: `src/components/calculator/CustomScaleModal.tsx` (render inside `Sheet`; new fields)
- Modify: `src/components/calculator/ScaleSelector.tsx:105-150` (actions)
- Modify: `src/context/GradeContext.tsx` (`duplicateScaleAsCustom`)

**Interfaces:**
- Produces: `duplicateScaleAsCustom(scaleId: string): GradingScale | null` on the context: finds the preset or custom scale, calls `duplicateScale(scale, state.customScales.map(s => s.name))`, saves it with `saveCustomScale`, returns the copy (so the editor can open on it). Returns `null` and does nothing when 15 custom scales already exist.

**Editor layout (top to bottom, inside `<Sheet title="Your grading scale" size="lg">`):**
1. Name (text, max 60). Max grade point (number 1–100).
2. Grades table, one row per grade: Label (max 5), Point, Meaning (max 40), "Counts in GPA" switch (unchecked = `excluded: true`), remove. On phones each row is a 2-line card; on `sm+` a grid. "Add grade" button.
3. Percentage: select with the four existing options plus `None (no official conversion)` → `percentage: 'none'` and no `formula.percentage`.
4. Collapsible "Marks to grade (optional)": rows of Grade + Minimum mark (out of 100); "Fill from grades" button pre-fills one row per counted grade with empty mins. Validation: mins are 0–100, strictly decreasing, labels exist in the grades list. Empty section = no `markBands`.
5. Collapsible "Pass rules (optional)": Minimum overall % and Minimum End-Term % (both optional numbers 0–100).
6. Footer: Cancel, Save. Errors listed above the footer (reuse `errors` state).

- [ ] **Step 1:** Add `duplicateScaleAsCustom` to `GradeContext` (type + implementation + provider value).
- [ ] **Step 2:** In `ScaleSelector`, when the active scale is a built-in preset, show `Make my own copy` (calls `duplicateScaleAsCustom(activeScale.id)` then opens the editor with the returned scale). Keep `Create new scale`. For custom scales keep `Edit` and `Delete`, and make Delete ask `confirm('Delete "<name>"? Subjects keep their grade letters.')`. Show "15 of 15 custom scales used" and disable create/copy at the limit.
- [ ] **Step 3:** Rebuild `CustomScaleModal` inside `Sheet` with the layout above. Save builds the `GradingScale` with the new optional fields only when filled. Keep `id` when editing.
- [ ] **Step 4:** `npm run build && npm test`. Expected: PASS.

### Task 5: Verify and close
- [ ] Playwright against `npm run preview` at 390×844 and 1280×800:
  1. Select Presidency → "Make my own copy" → editor opens as a bottom sheet at 390 (panel bottom edge = viewport bottom) and as a centred dialog at 1280.
  2. Rename, set U to counted, save. Reload: the copy is still there and selected (localStorage).
  3. Escape closes; drag handle down closes at 390; focus returns to the button that opened it.
  4. Delete the copy → selection falls back to a preset, subjects remain.
  5. No horizontal scroll at 390.
- [ ] Docs: `DocsPage` section on custom scales (copy, counts in GPA, marks bands); `CHANGELOG.md`; `CONTEXT.md` adds **Sheet** (`src/components/ui/Sheet.tsx`) and **My own copy**.
- [ ] Explain-before-merge, commit, report, stop for Phase 4 approval.
