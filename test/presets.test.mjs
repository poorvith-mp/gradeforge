import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateSGPA } from '../src/utils/calculations.ts';
import { PRESET_GRADING_SCALES } from '../src/constants/presets.ts';

test('preset IDs are unique', () => {
  const ids = new Set();
  for (const scale of PRESET_GRADING_SCALES) {
    assert.ok(!ids.has(scale.id), `Duplicate preset ID: ${scale.id}`);
    ids.add(scale.id);
  }
});

test('preset provenance fields match expected shape when present', () => {
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  for (const scale of PRESET_GRADING_SCALES) {
    if (scale.verifiedAgainst) {
      assert.ok(
        scale.verifiedAgainst.startsWith('https://'),
        `Preset ${scale.id} verifiedAgainst must be a secure URL: ${scale.verifiedAgainst}`
      );
      assert.ok(
        scale.verifiedOn && dateRegex.test(scale.verifiedOn),
        `Preset ${scale.id} verifiedOn must match YYYY-MM-DD: ${scale.verifiedOn}`
      );
    }
  }
});

test('Presidency table 8.10 includes zero-point attempts and excludes non-credit labels', () => {
  const scale = PRESET_GRADING_SCALES.find(s => s.id === 'presidency-univ');
  assert.deepEqual(scale.grades.map(g => g.point), [10, 9, 8, 7, 6, 5, 4, 0, 0]);
  assert.equal(calculateSGPA([{gradeLabel: 'O', credits: 3}, {gradeLabel: 'NP', credits: 1}, {gradeLabel: 'S', credits: 2}], scale).sgpa, 7.5);
});

test('MIT uses credit units and counts both zero grades', () => {
  const scale = PRESET_GRADING_SCALES.find(s => s.id === 'mit-5');
  assert.deepEqual(scale.grades.map(g => g.point), [5, 4, 3, 2, 0, 0]);
  assert.equal(calculateSGPA([{gradeLabel: 'A', credits: 12}, {gradeLabel: 'B', credits: 6}, {gradeLabel: 'O', credits: 6}], scale).sgpa, 3.5);
});
