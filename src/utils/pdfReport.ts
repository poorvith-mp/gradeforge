import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import type { PrintModel } from './printModel';

const ink = rgb(.14,.1,.08);
const muted = rgb(.39,.34,.31);
const accent = rgb(.68,.22,.04);
const wash = rgb(1,.95,.91);
const line = rgb(.9,.87,.84);

export async function createReport(model: PrintModel) {
  if (model.empty) throw new Error('No graded subjects');
  const doc = await PDFDocument.create();
  doc.setTitle('GradeForge | Academic summary');
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const allowed = new Set(regular.getCharacterSet());
  let page = doc.addPage([595,842]);
  let y = 0;
  const rule = (at: number) => page.drawLine({start:{x:40,y:at},end:{x:555,y:at},color:line,thickness:.7});

  // Keep ordinary text selectable. Render names outside WinAnsi with device fonts.
  async function text(value: string, x: number, at: number, size = 10, width = 515, strong = false, color = ink) {
    const label = value.replace(/\s+/g,' ').trim();
    if (!label) return;
    const font = strong ? bold : regular;
    if (Array.from(label).every(c => allowed.has(c.codePointAt(0)!))) {
      const measured = font.widthOfTextAtSize(label,size);
      page.drawText(label,{x,y:at,size:Math.min(size,size*width/measured),font,color});
      return;
    }
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    canvas.width = width * 4;
    canvas.height = size * 7;
    ctx.font = (strong ? 'bold ' : '') + size * 4 + 'px sans-serif';
    ctx.fillStyle = '#251914';
    ctx.fillText(label,0,size * 5,canvas.width);
    const png = await doc.embedPng(canvas.toDataURL());
    page.drawImage(png,{x,y:at-size/2,width,height:size*1.75});
  }
  async function heading() {
    [6,12,18].forEach((height,i) => page.drawRectangle({x:40+i*6,y:790,width:3,height,color:accent}));
    await text('GradeForge',62,790,16,140,true);
    await text(model.generatedDate,490,792,10,65,false,muted);
    rule(776);
    y = 750;
  }
  await heading();
  await text('Academic summary',40,y,23,515,true);
  y -= 23;
  if (model.studentName) { await text(model.studentName,40,y,12); y -= 18; }
  await text(model.scaleName,40,y,11,515,false,muted);
  y -= 86;
  page.drawRectangle({x:40,y,width:515,height:70,color:wash});
  const metrics = [['CGPA',model.cgpa!.toFixed(2)],['Credits counted',String(model.totalCredits)],['Estimated percentage',model.percentageString]];
  for (const [i,[title,value]] of metrics.entries()) {
    await text(title,56+i*163,y+48,10,146,false,muted);
    await text(value,56+i*163,y+17,20,150,true,accent);
  }
  y -= 22;
  await text('Only rows with positive credits and a recognized grade count. Pending rows are excluded.',40,y,10,515,false,muted);
  y -= 34;
  for (const term of model.semesters) {
    async function tableHeader(continued = false) {
      await text(term.name + (continued ? ' (continued)' : ''),40,y,14,323,true);
      await text(term.totalCredits + ' credits',375,y,10,80,false,muted);
      await text('SGPA  ' + (term.sgpa?.toFixed(2) ?? 'Pending'),462,y,11,92,true,accent);
      y -= 22;
      for (const [i,label] of ['Subject','Credits','Grade','Points'].entries()) {
        await text(label,[40,356,426,502][i],y,9,70,true,muted);
      }
      rule(y-7);
      y -= 24;
    }
    async function nextPage() {
      page = doc.addPage([595,842]);
      await heading();
    }
    // Keep short semesters together. Long tables repeat the heading after a break.
    const estimate = term.subjects.reduce((h,row) => h + 24 + Math.floor(row.name.length / 53)*13, 98);
    if (y < 155 || (estimate <= 750 && y < estimate)) await nextPage();
    await tableHeader();
    if (!term.subjects.length) { await text('No subjects entered',40,y,10,300,false,muted); y -= 25; }
    for (const row of term.subjects) {
      const pieces = Array.from(row.name);
      const lines: string[] = [];
      while (pieces.length) {
        const split = pieces.slice(0,53).lastIndexOf(' ');
        const take = pieces.length > 53 && split > 27 ? split + 1 : 53;
        lines.push(pieces.splice(0,take).join(''));
      }
      const height = 24 + Math.max(0,lines.length - 1)*13;
      if (y - height < 52) { await nextPage(); await tableHeader(true); }
      for (const [i,label] of lines.entries()) await text(label,40,y-i*13,10,303);
      await text(String(row.credits || 'N/A'),356,y,10,62);
      await text(row.gradeLabel || 'Pending',426,y,10,65);
      const counted = Number(row.credits) > 0 && row.gradePoint !== null;
      await text(counted ? String(row.gradePoint) : 'Pending',502,y,10,53,true);
      y -= height;
      rule(y+15);
    }
    y -= 18;
  }
  const pages = doc.getPages();
  for (const [i,current] of pages.entries()) {
    page = current;
    rule(55);
    await text(model.watermark,40,34,9,420,false,muted);
    await text((i+1)+' / '+pages.length,500,34,9,55,true);
  }
  return doc.save();
}
