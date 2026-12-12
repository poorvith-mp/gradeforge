import test from 'node:test';
import assert from 'node:assert/strict';
import { programmes, makeSemester } from '../src/constants/presidency.ts';
import { PRESET_GRADING_SCALES } from '../src/constants/presets.ts';
import { calculateOverall } from '../src/utils/calculations.ts';
import { validateState } from '../src/utils/storage.ts';

const pu = PRESET_GRADING_SCALES.find(s => s.id === 'presidency-univ');
const totals = [
  [19,22,21,20,22,25,23,22,17,10],
  [21,20,21,20,25,24,23,20,17,10],
  [18,17,24,25,24,23,19,10],
];
programmes.forEach((programme,i) => {
  test(programme.name + ' has eight semesters with correct credits and no assumed grades', () => {
    assert.equal(new Set(programme.grids.map(g => g.semester)).size,8);
    const semesters = programme.grids.map(makeSemester);
    assert.deepEqual(semesters.map(s => s.subjects.reduce((total,row) => total + row.credits,0)), totals[i]);
    for (const semester of semesters) {
      assert.ok(semester.subjects.every(row => row.gradeLabel === '' && row.credits > 0));
      assert.equal(calculateOverall([semester],pu).cgpa,null);
    }
    assert.deepEqual(validateState({semesters,selectedScaleId:pu.id}).semesters,semesters);
  });
});
test('adding a second cycle keeps prior grades and leaves ungraded credit out', () => {
  const [chem,physics] = programmes[0].grids.map(makeSemester);
  assert.equal(chem.subjects.some(s => s.name.startsWith('PPS1025')),false);
  chem.subjects[0].gradeLabel = 'A+';
  physics.subjects.find(s => s.name.startsWith('ECE2052')).gradeLabel = 'D';
  assert.equal(calculateOverall([chem,physics],pu).cgpa,8);
  assert.equal(makeSemester(programmes[0].grids[0]).subjects[0].gradeLabel,'');
});
