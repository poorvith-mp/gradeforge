# Phase 2: Presidency University preset Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the official Presidency University (Bengaluru) preset, which needs three new scale features: grades that do not count in GPA (S, NC, U, I), scales with no official percentage, and degree class labels.

**Architecture:** Extend `Grade` and `GradingScale` with optional fields so no saved data changes shape. `calculateSGPA` / `formatWorkedSGPA` skip excluded grades. `convertToPercentage` / `getPercentageFormula` honour `percentage: 'none'`. A new pure `getDegreeClass` reads `classBands`. One preset object is added.

**Tech Stack:** TypeScript, React 18, `node --test` with `--experimental-strip-types`.

**Spec:** `docs/superpowers/specs/2026-12-10-gradeforge-v3-design.md` (section "Official Presidency rules": copy values from there, not from memory or coursework notes).

## Global Constraints
- Branch `phase-2/presidency-preset` from the verified Phase 1 branch.
- Commandment 2: every change to `calculations.ts` comes with a worked-number test. Commandment 3: `verifiedAgainst` = `https://presidencyuniversity.in/uploads/images/68903c797f1721754283129.pdf`, `verifiedOn` = the day you re-check the PDF (re-open it; if the table differs from the spec, stop and tell Poorvith).
- Commandment 4: `gradepath_state_v2` must keep loading. New fields are optional only.
- Only public regulation facts go in the app. Nothing from `coursework/`.
- One preset in this change.
- Never show a ×10 percentage for Presidency.

---

### Task 1: Types

**Files:**
- Modify: `src/types/grade.ts:1-24`

**Interfaces:**
- Produces (used by every later task and phase):

```ts
export interface Grade {
  label: string;
  point: number;
  /** Selectable, but left out of SGPA/CGPA (e.g. Presidency S, NC, U, I). */
  excluded?: boolean;
  /** Short meaning shown next to the label, e.g. "Outstanding". */
  description?: string;
}

export interface MarkBand { label: string; min: number }      // min out of 100, list highest first
export interface PassRules { minAggregate: number; minEndTerm?: number } // percentages
export interface ClassBand { label: string; minCgpa: number }  // highest first

export interface GradingScale {
  id: string;
  name: string;
  maxScale: number;
  isCustom: boolean;
  grades: Grade[];
  description?: string;
  region?: string;
  formula?: ScaleFormula;
  verifiedAgainst?: string;
  verifiedOn?: string;
  /** 'none' = the institution publishes no CGPA→% conversion. */
  percentage?: 'none';
  markBands?: MarkBand[];
  passRules?: PassRules;
  classBands?: ClassBand[];
}
```

- [ ] **Step 1:** Edit the types. `npx tsc --noEmit`. Expected: no errors (fields are optional).

### Task 2: Excluded grades in SGPA/CGPA (TDD)

**Files:**
- Modify: `src/utils/calculations.ts` (`calculateSGPA`, `formatWorkedSGPA`)
- Test: `test/calculations.test.mjs`

- [ ] **Step 1: Failing test.** Append:

```js
import { calculateSGPA, calculateOverall, formatWorkedSGPA } from '../src/utils/calculations.ts';

const pres = {
  id: 't-pres', name: 't', maxScale: 10, isCustom: false,
  grades: [
    { label: 'O', point: 10 }, { label: 'A+', point: 9 }, { label: 'F', point: 0 },
    { label: 'NP', point: 0 }, { label: 'S', point: 0, excluded: true },
  ],
};

test('excluded grades are skipped, F and NP count as zero', () => {
  // 4×10 + 3×9 + 3×0(F) + 2×0(NP) = 67 over 12 credits; S course (2 credits) ignored
  const r = calculateSGPA([
    { id: '1', name: 'a', credits: 4, gradeLabel: 'O' },
    { id: '2', name: 'b', credits: 3, gradeLabel: 'A+' },
    { id: '3', name: 'c', credits: 3, gradeLabel: 'F' },
    { id: '4', name: 'd', credits: 2, gradeLabel: 'NP' },
    { id: '5', name: 'e', credits: 2, gradeLabel: 'S' },
  ], pres);
  assert.equal(r.totalCredits, 12);
  assert.equal(r.weightedPoints, 67);
  assert.equal(r.sgpa.toFixed(2), '5.58');
  assert.equal(r.validSubjectCount, 4);
});

test('a semester with only excluded grades has no SGPA', () => {
  const r = calculateSGPA([{ id: '1', name: 'a', credits: 2, gradeLabel: 'S' }], pres);
  assert.equal(r.sgpa, null);
});

test('worked line leaves out excluded grades', () => {
  assert.equal(
    formatWorkedSGPA([
      { id: '1', name: 'a', credits: 4, gradeLabel: 'O' },
      { id: '2', name: 'b', credits: 2, gradeLabel: 'S' },
    ], pres),
    '(4×10) ÷ 4 = 10.00'
  );
});
```

- [ ] **Step 2:** `node --experimental-strip-types --test test/calculations.test.mjs`. Expected: FAIL (S counted as 0, totalCredits 14).
- [ ] **Step 3: Implement.** In both functions build the map from non-excluded grades only:

```ts
const pointMap = new Map<string, number>(
  scale.grades.filter((g) => !g.excluded).map((g) => [g.label.trim().toUpperCase(), Number(g.point)])
);
```

  An excluded label then has `point === undefined` and is skipped by the existing guard. Add a one-line comment saying so.
- [ ] **Step 4:** Run again. Expected: PASS, and all older tests still PASS.

### Task 3: No-percentage scales and degree class (TDD)

**Files:**
- Modify: `src/utils/calculations.ts` (`convertToPercentage`, `getPercentageFormula`, new `getDegreeClass`)
- Modify: `src/components/calculator/ReportCardModal.tsx:84` (pass the scale object, not `activeScale.id`)
- Test: `test/calculations.test.mjs`

**Interfaces:**
- Produces: `getDegreeClass(cgpa: number | null, scale: GradingScale): string | null` — label of the first band with `round2(cgpa) >= minCgpa`, else `null`; `null` when the scale has no `classBands` or cgpa is null. `round2 = (n) => Math.round(n * 100) / 100` (spec open question 4: rounding).
- `convertToPercentage` returns `'Not defined'` and `getPercentageFormula` returns `'No official conversion'` when `scale.percentage === 'none'`.

- [ ] **Step 1: Failing tests.**

```js
import { getDegreeClass, getPercentageFormula } from '../src/utils/calculations.ts';

const classed = { ...pres, percentage: 'none', classBands: [
  { label: 'First Class with Distinction', minCgpa: 8 },
  { label: 'First Class', minCgpa: 6.5 },
  { label: 'Second Class', minCgpa: 4.5 },
] };

test('no-percentage scales never show a ×10 number', () => {
  assert.equal(convertToPercentage(8.2, classed, 10), 'Not defined');
  assert.equal(getPercentageFormula(classed), 'No official conversion');
});

test('degree class uses the two-decimal CGPA', () => {
  assert.equal(getDegreeClass(8.0, classed), 'First Class with Distinction');
  assert.equal(getDegreeClass(7.99, classed), 'First Class');
  assert.equal(getDegreeClass(6.5, classed), 'First Class');
  assert.equal(getDegreeClass(4.49, classed), null);
  assert.equal(getDegreeClass(9, pres), null);
  assert.equal(getDegreeClass(null, classed), null);
});
```

- [ ] **Step 2:** Run. Expected: FAIL (`getDegreeClass` not exported).
- [ ] **Step 3: Implement.** At the top of `convertToPercentage`, after the null check: `if (typeof scaleOrId === 'object' && scaleOrId?.percentage === 'none') return 'Not defined';`. At the top of `getPercentageFormula`: `if (scale.percentage === 'none') return 'No official conversion';`. Add:

```ts
export function getDegreeClass(cgpa: number | null, scale: GradingScale): string | null {
  if (cgpa === null || !Number.isFinite(cgpa) || !scale.classBands?.length) return null;
  const rounded = Math.round(cgpa * 100) / 100;
  return scale.classBands.find((b) => rounded >= b.minCgpa)?.label ?? null;
}
```

  `ReportCardModal.tsx:84`: change to `convertToPercentage(overall.cgpa, activeScale, activeScale.maxScale)`.
- [ ] **Step 4:** Run all tests. Expected: PASS.

### Task 4: The preset

**Files:**
- Modify: `src/constants/presets.ts` (insert after `jntu`, before `us-4gpa`, so India presets stay together)
- Modify: `test/presets.test.mjs:35-46` (replace the `presidency.md` test)

- [ ] **Step 1: Failing test.** Replace the old presidency test with:

```js
test('presidency-univ matches Academic Regulations PU/AC-26/6/07_2025 Tables 8.10 and 8.11', () => {
  const p = PRESET_GRADING_SCALES.find((s) => s.id === 'presidency-univ');
  assert.ok(p, 'preset missing');
  assert.deepEqual(
    p.grades.map((g) => [g.label, g.point, Boolean(g.excluded)]),
    [['O',10,false],['A+',9,false],['A',8,false],['B+',7,false],['B',6,false],['C',5,false],['D',4,false],
     ['F',0,false],['NP',0,false],['S',0,true],['NC',0,true],['U',0,true],['I',0,true]]
  );
  assert.deepEqual(p.markBands, [
    { label: 'O', min: 90 }, { label: 'A+', min: 80 }, { label: 'A', min: 70 }, { label: 'B+', min: 60 },
    { label: 'B', min: 55 }, { label: 'C', min: 50 }, { label: 'D', min: 40 }, { label: 'F', min: 0 },
  ]);
  assert.deepEqual(p.passRules, { minAggregate: 40, minEndTerm: 30 });
  assert.equal(p.percentage, 'none');
  assert.ok(p.verifiedAgainst.startsWith('https://presidencyuniversity.in/'));
});
```

  Remove the now-unused `fs`/`path` imports only if nothing else uses them.
- [ ] **Step 2:** Run `node --experimental-strip-types --test test/presets.test.mjs`. Expected: FAIL (preset missing).
- [ ] **Step 3: Add the preset.**

```ts
{
  id: 'presidency-univ',
  name: 'Presidency University, Bengaluru (10-point)',
  maxScale: 10,
  isCustom: false,
  region: 'India',
  description: 'Presidency University Bengaluru (O: 10, A+: 9, A: 8, B+: 7, B: 6, C: 5, D: 4, F/NP: 0; S, NC, U, I not counted)',
  formula: {
    sgpa: 'SGPA = Σ(credit × grade point) ÷ Σ(credit), F and NP count as 0',
    cgpa: 'CGPA = Σ(credit × grade point) ÷ Σ(credit) over all semesters',
    note: 'Relative grading for most theory courses. No official CGPA-to-percentage formula. Two decimal places.',
  },
  percentage: 'none',
  verifiedAgainst: 'https://presidencyuniversity.in/uploads/images/68903c797f1721754283129.pdf',
  verifiedOn: '2026-12-10',
  grades: [
    { label: 'O', point: 10, description: 'Outstanding' },
    { label: 'A+', point: 9, description: 'Excellent' },
    { label: 'A', point: 8, description: 'Very Good' },
    { label: 'B+', point: 7, description: 'Good' },
    { label: 'B', point: 6, description: 'Above Average' },
    { label: 'C', point: 5, description: 'Average' },
    { label: 'D', point: 4, description: 'Pass' },
    { label: 'F', point: 0, description: 'Fail' },
    { label: 'NP', point: 0, description: 'Not Permitted (attendance)' },
    { label: 'S', point: 0, excluded: true, description: 'Satisfactorily Completed' },
    { label: 'NC', point: 0, excluded: true, description: 'Not Completed' },
    { label: 'U', point: 0, excluded: true, description: 'Audited' },
    { label: 'I', point: 0, excluded: true, description: 'Incomplete' },
  ],
  markBands: [
    { label: 'O', min: 90 }, { label: 'A+', min: 80 }, { label: 'A', min: 70 }, { label: 'B+', min: 60 },
    { label: 'B', min: 55 }, { label: 'C', min: 50 }, { label: 'D', min: 40 }, { label: 'F', min: 0 },
  ],
  passRules: { minAggregate: 40, minEndTerm: 30 },
  classBands: [
    { label: 'First Class with Distinction', minCgpa: 8 },
    { label: 'First Class', minCgpa: 6.5 },
    { label: 'Second Class', minCgpa: 4.5 },
  ],
},
```

- [ ] **Step 4:** Run all tests. Expected: PASS. Also confirm `test/presets.test.mjs` "IDs are unique" still passes.

### Task 5: Show it in the UI

**Files:**
- Modify: `src/components/calculator/SubjectRow.tsx:20-25,68-73`
- Modify: `src/components/calculator/ScaleSelector.tsx:~185-195` (grade chips)
- Modify: `src/components/calculator/ResultsSummary.tsx:~55-70`
- Modify: `src/pages/DocsPage.tsx:~200` (preset grade list)
- Modify: `src/utils/printModel.ts:40`, `src/utils/exportImport.ts:29`, `src/components/calculator/ReportCardModal.tsx:18` (point maps)

- [ ] **Step 1: Grade dropdown.** Option text: excluded → `` `${grade.label} (not counted)` ``; otherwise `` `${grade.label} (${grade.point} pts)` ``. `isComplete` in `SubjectRow` becomes true for excluded grades with positive credits too (they are complete, just not counted): compute `const grade = activeScale.grades.find(...)` and `isComplete = credits ok && grade !== undefined`.
- [ ] **Step 2: Scale chips.** In `ScaleSelector`, render `= —` and a `title={grade.description}` for excluded grades.
- [ ] **Step 3: Results.** In `ResultsSummary`, under CGPA, when `getDegreeClass(overall.cgpa, activeScale)` is non-null show it as a small line: `Class: {label}`. The percentage card already shows `Not defined` / `No official conversion` from Task 3; check it reads well and does not say "%".
- [ ] **Step 4: Point maps.** In `printModel.ts`, `exportImport.ts`, `ReportCardModal.tsx`, an excluded grade must show `—` as its point, not `0`. Build those maps as `g.excluded ? null : g.point`. `PrintSubjectRow.gradePoint` is already `number | null` (`printModel.ts:7-13`) and `null` renders as `—`; check `PrintPage.tsx` does that. Add to `test/print-model.test.mjs`:

```js
test('excluded grades have no grade point in the print model', () => {
  const state = { selectedScaleId: 'presidency-univ', customScales: [], semesters: [
    { id: 's', name: 'Semester 1', subjects: [
      { id: 'a', name: 'EVS', credits: 2, gradeLabel: 'S' },
      { id: 'b', name: 'Maths', credits: 4, gradeLabel: 'O' },
    ] },
  ] };
  const m = buildPrintModel(state, '2026-12-10');
  assert.equal(m.semesters[0].subjects[0].gradePoint, null);
  assert.equal(m.semesters[0].sgpa, 10);
  assert.equal(m.percentageString, 'Not defined');
});
```
- [ ] **Step 5:** `npm run build && npm test`. Expected: PASS.

### Task 6: Docs and close
- [ ] `README.md`: add Presidency to the preset list with its rules and "no official percentage". `DocsPage.tsx`: the preset table picks it up automatically; add a short line under formulas: "Some grades (like S or I at Presidency) are not counted in SGPA or CGPA." `CHANGELOG.md` Unreleased: `- New preset: Presidency University, Bengaluru (official 2025 regulations).` `CONTEXT.md`: add **Excluded grade**, **Mark band**, **Pass rules**, **Degree class** with "Lives in" pointers. Update the preset count "16" → "17" in `AGENTS.md`, `CONTEXT.md`, README.
- [ ] Manual check at 390px and 1280px (`npm run preview` + Playwright): pick Presidency, add a subject with grade S, confirm SGPA ignores it; percentage card says "Not defined"; class line shows.
- [ ] Explain-before-merge (3 questions, e.g. why `excluded` and not deleting S from the list; what happens to F vs S in SGPA; why `getDegreeClass` rounds first). Commit. Report. Stop for Phase 3 approval.
