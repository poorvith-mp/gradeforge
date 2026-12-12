import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument } from 'pdf-lib';
import { buildPrintModel } from '../src/utils/printModel.ts';
import { createReport } from '../src/utils/pdfReport.ts';

const state = {selectedScaleId:'vtu', customScales:[], semesters:[]};
test('PDF export rejects a blank report', async () => {
  await assert.rejects(createReport(buildPrintModel(state)), /No graded subjects/);
});

test('large semesters paginate on A4 and only complete rows contribute', async () => {
  const subjects = Array.from({length:40},(_,i) => ({
    id:String(i),name:'Long subject name '.repeat(5),credits:4,gradeLabel:i===0?'F':i===1?'A':'',
  }));
  const model = buildPrintModel({...state,semesters:[{id:'s1',name:'Semester 1',subjects}]});
  assert.equal(model.cgpa,4.5);
  assert.equal(model.totalCredits,8);
  const report = await PDFDocument.load(await createReport(model));
  assert.ok(report.getPageCount() > 1);
  for (const page of report.getPages()) assert.deepEqual(page.getSize(),{width:595,height:842});
});
