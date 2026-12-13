# Phase 4: Marks estimator and pass rules Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** For any subject, a student enters marks per assessment (CA, Mid-Term, End-Term, lab…) and sees the weighted total out of 100, whether the pass rules are met, the estimated grade, and the End-Term marks needed for a target grade.

**Architecture:** A pure module `src/utils/estimator.ts` holds all the maths and is fully unit-tested. `Subject` gains an optional `assessment` saved with the rest of the state. The UI is a `Sheet` (from Phase 3) opened from each subject row. Estimates use the active scale's `markBands` and `passRules` (Phase 2/3); scales without `markBands` hide the feature.

**Tech Stack:** TypeScript, React 18, Tailwind 3, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-10-gradeforge-v3-design.md` (Presidency weights and pass rules).

## Global Constraints
- Branch `phase-4/marks-estimator` from verified Phase 3.
- Commandment 2: the estimator ships with worked-number tests, including the two "trap" cases below.
- Commandment 4: `assessment` is optional; older states load unchanged. Commandment 5: share links do **not** carry marks (keep `extractSharablePayload` as is and test it).
- Every estimate is labelled **"Estimate"**. Copy under the result: "Many theory courses are graded relative to the class, so your final grade may differ."
- Presidency pass rules: End-Term rule (≥ 30% of End-Term) applies to `kind: 'theory'` only; ≥ 40% aggregate applies to all (PRC 12.6.1–12.6.2).
- Default templates (PRC Table 1): Theory = Continuous assessment 50 + End-Term 50. Lab = Continuous assessment 75 + End-Term 25. Users can split or rename rows; weights must sum to 100.

---

### Task 1: Types and storage (TDD)

**Files:**
- Modify: `src/types/grade.ts`
- Modify: `src/utils/storage.ts` (subject mapping, `validateState`)
- Test: `test/storage.compat.test.mjs`, `test/share.test.mjs`

**Interfaces:**
- Produces:

```ts
export interface AssessmentComponent {
  id: string;
  name: string;          // "CA1", "Mid-Term", "End-Term"
  weight: number;        // share of the final 100
  outOf: number;         // marks the paper is out of
  scored: number | '';   // '' = not written yet
  isEndTerm?: boolean;   // at most one per assessment
}
export interface Assessment {
  kind: 'theory' | 'lab';
  components: AssessmentComponent[];
}
// Subject gains:
//   assessment?: Assessment;
```

- [ ] **Step 1: Failing tests.**

```js
test('keeps a subject assessment and bounds it', () => {
  const v = validateState({ selectedScaleId: 'presidency-univ', customScales: [], semesters: [{ id: 's', name: 'S1', subjects: [{
    id: 'a', name: 'Maths', credits: 4, gradeLabel: 'A',
    assessment: { kind: 'theory', components: [
      { id: 'c1', name: 'CA', weight: 50, outOf: 50, scored: 44 },
      { id: 'c2', name: 'End-Term', weight: 50, outOf: 100, scored: '', isEndTerm: true },
      { id: 'c3', name: 'Bad', weight: 'x', outOf: 0, scored: 999 },
    ] },
  }] }] });
  const a = v.semesters[0].subjects[0].assessment;
  assert.equal(a.kind, 'theory');
  assert.deepEqual(a.components[0], { id: 'c1', name: 'CA', weight: 50, outOf: 50, scored: 44 });
  assert.deepEqual(a.components[1], { id: 'c2', name: 'End-Term', weight: 50, outOf: 100, scored: '', isEndTerm: true });
  assert.equal(a.components.length, 2); // invalid row dropped
});

test('subjects without assessment load unchanged', () => {
  const v = validateState({ selectedScaleId: 'vtu', customScales: [], semesters: [{ id: 's', subjects: [{ id: 'a', name: 'X', credits: 3, gradeLabel: 'S' }] }] });
  assert.equal(v.semesters[0].subjects[0].assessment, undefined);
});
```

  In `test/share.test.mjs`:

```js
test('share payload never carries marks', () => {
  const p = extractSharablePayload({ selectedScaleId: 'vtu', customScales: [], semesters: [{ id: 's', name: 'S1', subjects: [
    { id: 'a', name: 'X', credits: 3, gradeLabel: 'S', assessment: { kind: 'theory', components: [] } },
  ] }] });
  assert.equal(JSON.stringify(p).includes('assessment'), false);
});
```

- [ ] **Step 2:** Run both files. Expected: the storage test FAILS; the share test PASSES already (it guards the future).
- [ ] **Step 3: Implement** in `validateState`'s subject map:

```ts
const cleanAssessment = (a: unknown): Assessment | undefined => {
  if (!a || typeof a !== 'object') return undefined;
  const raw = a as Partial<Assessment>;
  const kind = raw.kind === 'lab' ? 'lab' : 'theory';
  let endSeen = false;
  const components = (Array.isArray(raw.components) ? raw.components : []).slice(0, 12).flatMap((c, i) => {
    const weight = Number(c?.weight), outOf = Number(c?.outOf);
    if (!Number.isFinite(weight) || weight <= 0 || weight > 100 || !Number.isFinite(outOf) || outOf <= 0 || outOf > 1000) return [];
    const s = Number(c?.scored);
    const scored: number | '' = c?.scored === '' || !Number.isFinite(s) ? '' : Math.min(outOf, Math.max(0, s));
    const isEndTerm = c?.isEndTerm === true && !endSeen;
    if (isEndTerm) endSeen = true;
    return [{ id: bounded(c?.id, 80) || `cmp-${i + 1}`, name: bounded(c?.name, 40) || `Part ${i + 1}`, weight, outOf, scored, ...(isEndTerm ? { isEndTerm: true } : {}) }];
  });
  return components.length ? { kind, components } : undefined;
};
```

  and `...(cleanAssessment(sub.assessment) ? { assessment: cleanAssessment(sub.assessment) } : {})` (compute once into a const). Note: in the first test `scored: 999` is on the dropped row; confirm the clamp separately is not needed.
- [ ] **Step 4:** Run. Expected: PASS.

### Task 2: The estimator (TDD)

**Files:**
- Create: `src/utils/estimator.ts`
- Test: create `test/estimator.test.mjs`

**Interfaces:**
- Produces:

```ts
export interface CourseEstimate {
  weightsTotal: number;          // Σ weights; must be 100 to estimate
  enteredWeight: number;         // Σ weights of rows with a score
  total: number | null;          // weighted marks out of 100 (rows with a score only); null if none entered
  endTermPercent: number | null; // End-Term scored ÷ outOf × 100
  complete: boolean;             // every row has a score and weightsTotal === 100
  passed: boolean | null;        // null until complete
  failReasons: string[];
  grade: string | null;          // null until complete; lowest band when failed
}
export function estimateCourse(a: Assessment, scale: GradingScale): CourseEstimate;
export function endTermNeeded(a: Assessment, scale: GradingScale, targetLabel: string): number | null;
// marks (in the End-Term row's own outOf) needed for targetLabel, given all other rows as entered
// (rows without a score count as 0). null if impossible (> outOf) or no End-Term row / band.
export function templateAssessment(kind: 'theory' | 'lab', now = Date.now()): Assessment;
export const TOTAL_TOLERANCE = 1e-9;
```

- [ ] **Step 1: Failing tests** (Presidency preset from `PRESET_GRADING_SCALES`).

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { estimateCourse, endTermNeeded, templateAssessment } from '../src/utils/estimator.ts';
import { PRESET_GRADING_SCALES } from '../src/constants/presets.ts';
const P = PRESET_GRADING_SCALES.find((s) => s.id === 'presidency-univ');

const theory = (ca, mid, end) => ({ kind: 'theory', components: [
  { id: 'a', name: 'CA', weight: 25, outOf: 25, scored: ca },
  { id: 'b', name: 'Mid-Term', weight: 25, outOf: 25, scored: mid },
  { id: 'c', name: 'End-Term', weight: 50, outOf: 50, scored: end, isEndTerm: true },
] });

test('good marks give a band grade', () => {
  const e = estimateCourse(theory(22, 21, 40), P); // 22 + 21 + 40 = 83
  assert.equal(e.total, 83);
  assert.equal(e.passed, true);
  assert.equal(e.grade, 'A+');
});

test('trap 1: 50/100 overall but End-Term below 30% is F', () => {
  const e = estimateCourse(theory(20, 20, 10), P);
  assert.equal(e.total, 50);
  assert.equal(e.endTermPercent, 20);
  assert.equal(e.passed, false);
  assert.equal(e.grade, 'F');
  assert.match(e.failReasons[0], /End-Term/);
});

test('trap 2: End-Term cleared but aggregate below 40% is F', () => {
  const e = estimateCourse(theory(5, 0, 30), P);
  assert.equal(e.total, 35);
  assert.equal(e.passed, false);
  assert.equal(e.grade, 'F');
});

test('band edges: 55 is B, 54.99 is C, 40 is D', () => {
  const mk = (t) => ({ kind: 'lab', components: [{ id: 'x', name: 'All', weight: 100, outOf: 100, scored: t }] });
  assert.equal(estimateCourse(mk(55), P).grade, 'B');
  assert.equal(estimateCourse(mk(54.99), P).grade, 'C');
  assert.equal(estimateCourse(mk(40), P).grade, 'D');
  assert.equal(estimateCourse(mk(39.5), P).grade, 'F');
});

test('lab courses skip the End-Term rule', () => {
  const lab = { kind: 'lab', components: [
    { id: 'a', name: 'Lab CA', weight: 75, outOf: 75, scored: 60 },
    { id: 'b', name: 'End-Term', weight: 25, outOf: 25, scored: 5, isEndTerm: true }, // 20% of End-Term
  ] };
  const e = estimateCourse(lab, P); // 60 + 5 = 65
  assert.equal(e.passed, true);
  assert.equal(e.grade, 'B+');
});

test('incomplete marks give a running total but no grade', () => {
  const e = estimateCourse(theory(20, 18, ''), P);
  assert.equal(e.total, 38);
  assert.equal(e.enteredWeight, 50);
  assert.equal(e.complete, false);
  assert.equal(e.grade, null);
});

test('weights must add to 100', () => {
  const bad = { kind: 'theory', components: [{ id: 'a', name: 'CA', weight: 60, outOf: 60, scored: 60 }] };
  const e = estimateCourse(bad, P);
  assert.equal(e.weightsTotal, 60);
  assert.equal(e.complete, false);
});

test('End-Term needed for a target', () => {
  // CA 22 + Mid 21 = 43 of 50 weight. For A (≥70) need 27 of 50 weight → 27/50 marks.
  assert.equal(endTermNeeded(theory(22, 21, ''), P, 'A'), 27);
  // For D (≥40) the 30% End-Term rule dominates: 30% of 50 = 15.
  assert.equal(endTermNeeded(theory(22, 21, ''), P, 'D'), 15);
  // O needs 47 > 50? 90 - 43 = 47 → 47 (possible)
  assert.equal(endTermNeeded(theory(22, 21, ''), P, 'O'), 47);
  // Impossible case
  assert.equal(endTermNeeded(theory(5, 5, ''), P, 'O'), null);
});

test('templates follow PRC Table 1', () => {
  assert.deepEqual(templateAssessment('theory', 1).components.map((c) => [c.name, c.weight, !!c.isEndTerm]),
    [['Continuous assessment', 50, false], ['End-Term', 50, true]]);
  assert.deepEqual(templateAssessment('lab', 1).components.map((c) => [c.name, c.weight, !!c.isEndTerm]),
    [['Continuous assessment', 75, false], ['End-Term', 25, true]]);
});
```

- [ ] **Step 2:** `node --experimental-strip-types --test test/estimator.test.mjs`. Expected: FAIL (module missing).
- [ ] **Step 3: Implement.**

```ts
import type { Assessment, GradingScale } from '../types/grade.ts';

export const TOTAL_TOLERANCE = 1e-9;
const r2 = (n: number) => Math.round(n * 100) / 100;

export function templateAssessment(kind: 'theory' | 'lab', now = Date.now()): Assessment {
  const [ca, end] = kind === 'lab' ? [75, 25] : [50, 50];
  return { kind, components: [
    { id: `cmp-${now}-1`, name: 'Continuous assessment', weight: ca, outOf: ca, scored: '' },
    { id: `cmp-${now}-2`, name: 'End-Term', weight: end, outOf: 100, scored: '', isEndTerm: true },
  ] };
}

export function estimateCourse(a: Assessment, scale: GradingScale) {
  const rows = a.components;
  const weightsTotal = r2(rows.reduce((s, c) => s + c.weight, 0));
  const scoredRows = rows.filter((c) => c.scored !== '');
  const enteredWeight = r2(scoredRows.reduce((s, c) => s + c.weight, 0));
  const total = scoredRows.length ? r2(scoredRows.reduce((s, c) => s + (Number(c.scored) / c.outOf) * c.weight, 0)) : null;
  const end = rows.find((c) => c.isEndTerm);
  const endTermPercent = end && end.scored !== '' ? r2((Number(end.scored) / end.outOf) * 100) : null;
  const complete = Math.abs(weightsTotal - 100) < TOTAL_TOLERANCE && scoredRows.length === rows.length && rows.length > 0;
  const failReasons: string[] = [];
  let passed: boolean | null = null;
  let grade: string | null = null;
  if (complete && total !== null) {
    const rules = scale.passRules;
    if (rules?.minEndTerm !== undefined && a.kind === 'theory' && endTermPercent !== null && endTermPercent < rules.minEndTerm)
      failReasons.push(`End-Term is ${endTermPercent}%, below the ${rules.minEndTerm}% minimum.`);
    if (rules && total < rules.minAggregate)
      failReasons.push(`Overall is ${total}%, below the ${rules.minAggregate}% minimum.`);
    passed = failReasons.length === 0;
    const bands = scale.markBands ?? [];
    grade = passed ? bands.find((b) => total >= b.min)?.label ?? null : bands[bands.length - 1]?.label ?? null;
  }
  return { weightsTotal, enteredWeight, total, endTermPercent, complete, passed, failReasons, grade };
}

export function endTermNeeded(a: Assessment, scale: GradingScale, targetLabel: string): number | null {
  const end = a.components.find((c) => c.isEndTerm);
  const band = scale.markBands?.find((b) => b.label === targetLabel);
  if (!end || !band) return null;
  const others = a.components.filter((c) => c !== end)
    .reduce((s, c) => s + (c.scored === '' ? 0 : (Number(c.scored) / c.outOf) * c.weight), 0);
  const needTotal = Math.max(band.min, scale.passRules?.minAggregate ?? 0);
  let needPct = ((needTotal - others) / end.weight) * 100;
  if (a.kind === 'theory' && scale.passRules?.minEndTerm !== undefined) needPct = Math.max(needPct, scale.passRules.minEndTerm);
  needPct = Math.max(0, needPct);
  if (needPct > 100 + TOTAL_TOLERANCE) return null;
  return Math.ceil(r2((needPct / 100) * end.outOf) * 100) / 100;
}
```

  Check the `endTermNeeded` expectations by hand before running: A → (70−43)/50×100 = 54% of 50 = 27. D → max(40,40)=40 → (40−43) < 0 → 0, then max with 30% → 30% of 50 = 15. O → (90−43)/50 = 94% → 47. (5,5): (90−10)/50 = 160% → null.
- [ ] **Step 4:** Run. Expected: PASS. Fix the implementation, not the expected numbers, unless the hand check above shows the test is wrong (then tell Poorvith).

### Task 3: Marks sheet UI

**Files:**
- Create: `src/components/calculator/MarksSheet.tsx`
- Modify: `src/components/calculator/SubjectRow.tsx` (Marks button + estimate chip)

**Interfaces:**
- Consumes: `Sheet` (Phase 3), `estimateCourse`, `endTermNeeded`, `templateAssessment`, `updateSubject(semId, subId, { assessment, gradeLabel })` (existing context; pass `semId` into `SubjectRow` if it is not already available through `onUpdate`).
- Produces: `<MarksSheet open subject scale onClose onSave={(assessment, gradeLabel?) => void} />`.

**Layout inside `<Sheet title={`Marks: ${subject.name}`} size="lg">`:**
1. Course type toggle: Theory / Lab (switching asks before replacing rows, then loads `templateAssessment`).
2. Rows: Name, Weight %, Marks scored, Out of, End-Term radio (one). "Add row" (max 12), remove. Phone: card per row; `inputmode="decimal"`, `text-base`.
3. Live strip: `Weights: {weightsTotal}/100` (red if ≠ 100). `Total so far: {total}/100 ({enteredWeight}% entered)`.
4. Result card (when complete): big estimated grade, Pass/Fail with `failReasons`, the "Estimate" label and the relative-grading note.
5. "What do I need in the End-Term?": select target grade (counted grades with a band) → "You need {n} / {outOf}" or "Not reachable with these marks".
6. Footer: Cancel; Save marks; **Save and use grade {grade}** (sets `gradeLabel`) only when complete.

- In `SubjectRow`, show `Marks` (icon button, 44px) only if `activeScale.markBands?.length`. When the subject has an assessment, show a chip `≈ {grade or total}` next to the grade select.
- [ ] **Step 1:** Build `MarksSheet`. **Step 2:** Wire `SubjectRow`. **Step 3:** `npm run build && npm test`. Expected: PASS.

### Task 4: Verify and close
- [ ] Playwright at 390×844 and 1280×800 on Presidency: open Marks on a subject, enter trap 1 (20/25, 20/25, 10/50) → shows F and the End-Term reason; enter 22/21/40 → A+, "Save and use grade" sets the dropdown to A+; reload keeps marks; share link from Share modal does not include marks (decode the hash in the test, or check that the preview shows no marks).
- [ ] Docs page section "Estimate a grade from marks" (weights, pass rules, relative grading note). README features list. `CHANGELOG.md`. `CONTEXT.md`: **Assessment**, **Estimate**, **End-Term needed**.
- [ ] Explain-before-merge, commit, report, stop for Phase 5 approval.
