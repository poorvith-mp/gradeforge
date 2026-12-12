// One source for every page's search and social data: titles, cards, JSON-LD, FAQ and the SEO pages' text.
// scripts/seo-pages.mjs writes the HTML entries, public/sitemap.xml and public/llms.txt from it (npm run seo).
// The React pages read the same data, so what crawlers see without JavaScript matches what visitors see.
import { PRESET_GRADING_SCALES } from '../constants/presets.ts';
import { calculateSGPA, convertToPercentage } from '../utils/calculations.ts';

export const SITE = 'https://gradeforge.poorvithmp.com';
export const UPDATED = '2026-12-12';

/** Hero photo per sample scale: public/hero/<stem>-desktop.webp and -mobile.webp. */
export const heroPhotos: Record<string, string> = { vtu: 'vtu', 'presidency-univ': 'presidency', 'mit-5': 'mit', 'us-4gpa': 'us-4.0' };

export type Card = 'home' | 'calculator' | 'about' | 'docs' | 'contact';
export interface Faq { q: string; a: string; link?: { to: string; label: string } }
export interface Section {
  h: string;
  p?: string;
  list?: string[];
  table?: { head: string[]; rows: string[][] };
  source?: { label: string; url: string };
}
export interface SeoPage {
  path: string;
  title: string;
  description: string;
  card: Card;
  priority: number;
  type: 'WebPage' | 'AboutPage' | 'ContactPage';
  h1: string;
  lead?: string;
  /** SEO pages only: the sample scale and hero photo. */
  scaleId?: string;
  sections?: Section[];
  faqs?: Faq[];
  landing?: boolean;
  /** Short link label (footer, home page). */
  short?: string;
}

const scale = (id: string) => {
  const found = PRESET_GRADING_SCALES.find(s => s.id === id);
  if (!found) throw new Error(`Unknown preset ${id}`);
  return found;
};
const gradeTable = (id: string): Section['table'] => ({
  head: ['Grade', 'Grade point'],
  rows: scale(id).grades.map(g => [g.label, String(g.point)]),
});
/** A worked SGPA example, computed with the calculator's own function. */
export function workedExample(id: string, rows: [name: string, credits: number, grade: string][], unit = 'Credits') {
  const s = scale(id);
  const result = calculateSGPA(rows.map(([name, credits, gradeLabel]) => ({ id: name, name, credits, gradeLabel })), s);
  const point = (label: string) => s.grades.find(g => g.label === label)!.point;
  return {
    sgpa: result.sgpa!.toFixed(2),
    table: {
      head: ['Subject', unit, 'Grade', 'Points', `${unit} × points`],
      rows: rows.map(([name, credits, grade]) => [name, String(credits), grade, String(point(grade)), String(+(credits * point(grade)).toFixed(2))]),
    },
    sum: `${+result.weightedPoints.toFixed(2)} ÷ ${result.totalCredits} = ${result.sgpa!.toFixed(2)}`,
  };
}
const pct = (cgpa: number, id: string) => convertToPercentage(cgpa, scale(id)).replace(/%.*/, '%');

const vtu = workedExample('vtu', [['Mathematics', 4, 'A'], ['Programming', 4, 'S'], ['Physics', 3, 'C']]);
const presidency = workedExample('presidency-univ', [['Mathematics', 4, 'A+'], ['Programming', 4, 'O'], ['Physics', 3, 'B+']]);
const mit = workedExample('mit-5', [['18.01 Calculus', 12, 'A'], ['8.01 Physics', 12, 'B'], ['6.100A Programming', 12, 'A']], 'Units');
const us = workedExample('us-4gpa', [['Calculus I', 3, 'A'], ['Chemistry', 4, 'B+'], ['English Composition', 3, 'A-']]);
const cgpaExample = ((8.0 * 20 + 9.0 * 25) / 45).toFixed(2);

const conversionScales = ['vtu', 'cbse-central-10', 'anna-univ', 'ktu', 'jntu', 'mumbai-univ'];

export const homeFaqs: Faq[] = [
  { q: 'What is the difference between SGPA and CGPA?', a: 'SGPA covers one semester. CGPA includes all semesters, weighted by the credits you entered.' },
  { q: 'How is SGPA calculated?', a: `Multiply each subject's credits by its grade point, add the results, then divide by the total credits. For example, 4 credits at 9 points, 4 at 10 and 3 at 7 give ${vtu.sum}.` },
  { q: 'How do I convert CGPA to percentage?', a: 'Use your university\'s rule. VTU uses (CGPA − 0.75) × 10, CBSE and many central universities use CGPA × 9.5, and Anna University, KTU and JNTU use CGPA × 10. GradeForge applies the rule of the scale you pick.' },
  { q: 'What happens if I leave a grade blank?', a: 'The calculator leaves that subject out until you enter a grade and positive credits. A failing grade with zero points still counts.' },
  { q: 'Can I move my grades to another device?', a: 'Export a JSON backup from the calculator, then import that file on the other device.' },
  { q: 'Is GradeForge free, and where are my grades stored?', a: 'GradeForge is free and needs no account. Your grades are saved only in this browser and are never sent anywhere.' },
  { q: 'Can I contribute a grading scale?', a: 'Yes. Include the official university table and a worked example with your contribution.', link: { to: '/contact', label: 'Contact the maintainer' } },
];

const core: SeoPage[] = [
  {
    path: '/', card: 'home', priority: 1.0, type: 'WebPage', scaleId: 'vtu',
    title: 'GradeForge | SGPA and CGPA Calculator',
    description: 'Calculate credit-weighted SGPA and CGPA with VTU, Anna University, KTU, Mumbai University, 4.0 GPA, or custom grading scales. Fast, private, browser-local.',
    h1: 'Your semester grades, in one place',
    lead: 'Calculate SGPA and CGPA, check how each subject affects your average and plan your next semester. Your grades stay in this browser.',
    faqs: homeFaqs,
  },
  {
    path: '/calculator', card: 'calculator', priority: 0.9, type: 'WebPage',
    title: 'Calculator | GradeForge',
    description: 'Enter subjects, credits, and grades to calculate SGPA and CGPA with VTU, Anna University, and custom scales.',
    h1: 'SGPA and CGPA calculator',
  },
  {
    path: '/docs', card: 'docs', priority: 0.8, type: 'WebPage',
    title: 'Formulas & Documentation | GradeForge',
    description: 'Detailed SGPA & CGPA mathematical formulas, university percentage conversion rules (VTU, Anna University), and FAQ.',
    h1: 'Formulas and documentation',
  },
  {
    path: '/about', card: 'about', priority: 0.7, type: 'AboutPage',
    title: 'About | GradeForge',
    description: 'Learn about GradeForge, its privacy-first browser-local architecture, and why it was built as an academic notebook for students.',
    h1: 'About GradeForge',
  },
  {
    path: '/contact', card: 'contact', priority: 0.6, type: 'ContactPage',
    title: 'Support & Feedback | GradeForge',
    description: 'Get in touch, suggest university grading schemes, report bugs, or give feedback on GradeForge.',
    h1: 'Support and feedback',
  },
];

export const landingPages: SeoPage[] = [
  {
    path: '/vtu-sgpa-calculator', short: 'VTU SGPA', card: 'calculator', priority: 0.9, type: 'WebPage', scaleId: 'vtu', landing: true,
    title: 'VTU SGPA Calculator and CGPA to Percentage | GradeForge',
    description: `Calculate your VTU SGPA and CGPA on the CBCS 10-point scale (S = 10 to F = 0) and convert CGPA to percentage with (CGPA − 0.75) × 10. Free and private.`,
    h1: 'VTU SGPA and CGPA calculator',
    lead: `VTU SGPA is the sum of credits × grade points divided by total credits. VTU converts CGPA to percentage with (CGPA − 0.75) × 10, so a CGPA of 8.5 is ${pct(8.5, 'vtu')}.`,
    sections: [
      { h: 'VTU grade points (CBCS)', p: 'VTU uses a 10-point scale. Enter the letter on your marks card and GradeForge uses the matching point.', table: gradeTable('vtu'), source: { label: 'Visvesvaraya Technological University', url: 'https://vtu.ac.in' } },
      { h: 'Worked example', p: `Three subjects with 11 credits in total give an SGPA of ${vtu.sgpa}.`, table: vtu.table, list: [`SGPA = ${vtu.sum}`, `Percentage from that GPA = (${vtu.sgpa} − 0.75) × 10 = ${pct(Number(vtu.sgpa), 'vtu')}`] },
      { h: 'How to use it', list: ['Open the calculator and pick “VTU (10-point) | CBCS”.', 'Add each subject with its credits and grade letter.', 'Read your SGPA, then add more semesters to get your CGPA and percentage.'] },
    ],
    faqs: [
      { q: 'How is VTU SGPA calculated?', a: `Multiply each subject's credits by its grade point (S = 10, A = 9, B = 8, C = 7, D = 6, E = 5, F = 0), add them, and divide by the total credits. For example, ${vtu.sum}.` },
      { q: 'How do I convert VTU CGPA to percentage?', a: `VTU uses Percentage = (CGPA − 0.75) × 10. A CGPA of 8.5 gives ${pct(8.5, 'vtu')} and a CGPA of 7.0 gives ${pct(7, 'vtu')}.` },
      { q: 'Does a failed subject count in VTU SGPA?', a: 'Yes. An F carries 0 points but its credits stay in the total, which lowers the SGPA until you clear the subject.' },
      { q: 'Is this an official VTU result?', a: 'No. GradeForge is an unofficial calculator. Your VTU results page and marks card are the official record.' },
    ],
  },
  {
    path: '/presidency-university-cgpa-calculator', short: 'Presidency CGPA', card: 'calculator', priority: 0.8, type: 'WebPage', scaleId: 'presidency-univ', landing: true,
    title: 'Presidency University CGPA Calculator | GradeForge',
    description: 'Calculate SGPA and CGPA for Presidency University Bengaluru on the official 10-point scale (O = 10 to F = 0). Free, private and works offline.',
    h1: 'Presidency University SGPA and CGPA calculator',
    lead: 'Presidency University Bengaluru grades on a 10-point scale where O = 10, A+ = 9 and A = 8. SGPA is the sum of credits × grade points divided by total credits.',
    sections: [
      { h: 'Presidency University grade points', p: 'Use awarded grades only. Leave out S, NC, U and I, which do not carry grade points.', table: gradeTable('presidency-univ'), source: { label: 'Presidency University academic regulations (PDF)', url: 'https://presidencyuniversity.in/uploads/images/68903c797f1721754283129.pdf' } },
      { h: 'Worked example', p: `Three subjects with 11 credits in total give an SGPA of ${presidency.sgpa}.`, table: presidency.table, list: [`SGPA = ${presidency.sum}`] },
      { h: 'Percentage', p: `Presidency University does not publish a CGPA to percentage rule in these regulations. GradeForge shows a proportional estimate, (CGPA ÷ 10) × 100, and labels it as an estimate.` },
    ],
    faqs: [
      { q: 'What grade points does Presidency University use?', a: 'O = 10, A+ = 9, A = 8, B+ = 7, B = 6, C = 5, D = 4, and F or NP = 0.' },
      { q: 'How is Presidency University SGPA calculated?', a: `Multiply each course's credits by its grade point, add them, and divide by the total credits. For example, ${presidency.sum}.` },
      { q: 'Which grades should I leave out?', a: 'Leave out S, NC, U and I. They do not carry grade points.' },
    ],
  },
  {
    path: '/mit-gpa-calculator', short: 'MIT GPA', card: 'calculator', priority: 0.7, type: 'WebPage', scaleId: 'mit-5', landing: true,
    title: 'MIT GPA Calculator (5.0 Scale) | GradeForge',
    description: 'Calculate your MIT GPA on the 5.0 scale (A = 5, B = 4, C = 3, D = 2, F = 0), weighted by units, the way the MIT Registrar describes it.',
    h1: 'MIT GPA calculator (5.0 scale)',
    lead: 'MIT computes GPA on a 5.0 scale: A = 5, B = 4, C = 3, D = 2 and F = 0. Each grade is weighted by the subject\'s units, and MIT reports the result to one decimal place.',
    sections: [
      { h: 'MIT grade points', table: gradeTable('mit-5'), source: { label: 'MIT Registrar: calculating GPA', url: 'https://registrar.mit.edu/classes-grades-evaluations/grades/calculating-gpa' } },
      { h: 'Worked example', p: `Three 12-unit subjects give a GPA of ${mit.sgpa}, which MIT reports as ${Number(mit.sgpa).toFixed(1)}.`, table: mit.table, list: [`GPA = ${mit.sum}`] },
    ],
    faqs: [
      { q: 'Is the MIT GPA out of 4.0 or 5.0?', a: 'MIT uses a 5.0 scale: A = 5, B = 4, C = 3, D = 2 and F = 0.' },
      { q: 'How is MIT GPA weighted?', a: `By units. Multiply each grade point by the subject's units, add them, and divide by the total units. For example, ${mit.sum}.` },
      { q: 'How many decimals does MIT use?', a: 'MIT reports GPA to one decimal place. GradeForge shows two so you can see small changes.' },
    ],
  },
  {
    path: '/us-gpa-calculator', short: 'US 4.0 GPA', card: 'calculator', priority: 0.8, type: 'WebPage', scaleId: 'us-4gpa', landing: true,
    title: '4.0 GPA Calculator for US Colleges | GradeForge',
    description: 'Calculate your semester and cumulative GPA on the US 4.0 scale with plus and minus grades (A = 4.0, A- = 3.7, B+ = 3.3). Weighted by credit hours.',
    h1: 'US 4.0 GPA calculator',
    lead: 'On the US 4.0 scale an A is 4.0, an A- is 3.7 and a B+ is 3.3. Your GPA is the sum of credit hours × grade points divided by total credit hours.',
    sections: [
      { h: '4.0 scale grade points', p: 'Most US colleges use these values. Check your school catalog, because a few use different plus and minus values.', table: gradeTable('us-4gpa'), source: { label: 'Academic grading in the United States', url: 'https://en.wikipedia.org/wiki/Academic_grading_in_the_United_States' } },
      { h: 'Worked example', p: `Ten credit hours give a GPA of ${us.sgpa}.`, table: us.table, list: [`GPA = ${us.sum}`] },
    ],
    faqs: [
      { q: 'How do I calculate my GPA on a 4.0 scale?', a: `Multiply each course's credit hours by its grade point, add them, and divide by the total credit hours. For example, ${us.sum}.` },
      { q: 'What is an A- or B+ on the 4.0 scale?', a: 'An A- is 3.7, a B+ is 3.3, a B is 3.0 and a B- is 2.7.' },
      { q: 'What is my cumulative GPA?', a: 'It is every course you have taken, weighted by credit hours. Add each semester in the calculator to see it.' },
    ],
  },
  {
    path: '/cgpa-to-percentage', short: 'CGPA to percentage', card: 'docs', priority: 0.8, type: 'WebPage', scaleId: 'vtu', landing: true,
    title: 'CGPA to Percentage Converter by University | GradeForge',
    description: 'Convert CGPA to percentage with the right rule for your university: VTU (CGPA − 0.75) × 10, CBSE × 9.5, Anna University, KTU and JNTU × 10, and Mumbai University.',
    h1: 'CGPA to percentage, by university',
    lead: `There is no single formula. VTU uses (CGPA − 0.75) × 10, CBSE and many central universities use CGPA × 9.5, and Anna University, KTU and JNTU use CGPA × 10. A CGPA of 8.5 is ${pct(8.5, 'vtu')} at VTU but ${pct(8.5, 'cbse-central-10')} under the 9.5 rule.`,
    sections: [
      {
        h: 'Conversion rules side by side',
        table: {
          head: ['Scale', 'Formula', 'CGPA 7.5', 'CGPA 8.5'],
          rows: conversionScales.map(id => [scale(id).name, scale(id).formula?.percentage ?? '', pct(7.5, id), pct(8.5, id)]),
        },
      },
      { h: 'Which rule should I use?', list: ['Use the rule printed on your marks card or in your university regulations.', 'If your university has no rule, say so when you quote a percentage. A proportional estimate (CGPA ÷ max × 100) is not official.', 'GradeForge shows the percentage for the scale you pick in the calculator.'] },
    ],
    faqs: [
      { q: 'How do I convert CGPA to percentage?', a: 'Use your university\'s rule. VTU uses (CGPA − 0.75) × 10, CBSE uses CGPA × 9.5, and Anna University, KTU and JNTU use CGPA × 10.' },
      { q: 'What is 8.5 CGPA in percentage?', a: `It depends on the university: ${pct(8.5, 'vtu')} at VTU, ${pct(8.5, 'cbse-central-10')} under the CBSE 9.5 rule, ${pct(8.5, 'anna-univ')} at Anna University and ${pct(8.5, 'mumbai-univ')} at Mumbai University.` },
      { q: 'Why is the CBSE multiplier 9.5?', a: 'CBSE set 9.5 as the factor for converting its 10-point CGPA to an indicative percentage. Other boards and universities set their own rules.' },
    ],
  },
  {
    path: '/sgpa-vs-cgpa', short: 'SGPA vs CGPA', card: 'docs', priority: 0.7, type: 'WebPage', scaleId: 'vtu', landing: true,
    title: 'SGPA vs CGPA: Difference and How to Calculate | GradeForge',
    description: 'SGPA is one semester\'s grade point average. CGPA weights every semester by its credits. See both formulas with worked examples.',
    h1: 'SGPA vs CGPA: what is the difference?',
    lead: `SGPA is your grade point average for one semester. CGPA covers all semesters so far, weighted by credits. It is not the plain average of your SGPAs: 8.0 over 20 credits and 9.0 over 25 credits give a CGPA of ${cgpaExample}, not 8.50.`,
    sections: [
      { h: 'The formulas', list: ['SGPA = Σ(credits × grade point) ÷ Σ(credits), for one semester.', 'CGPA = Σ(semester SGPA × semester credits) ÷ Σ(all credits).'] },
      { h: 'Worked SGPA example', table: vtu.table, list: [`SGPA = ${vtu.sum}`] },
      {
        h: 'Worked CGPA example',
        table: { head: ['Semester', 'SGPA', 'Credits', 'SGPA × credits'], rows: [['1', '8.00', '20', '160'], ['2', '9.00', '25', '225']] },
        list: [`CGPA = 385 ÷ 45 = ${cgpaExample}`, 'A plain average would give 8.50, which is wrong when the semesters have different credits.'],
      },
    ],
    faqs: [
      { q: 'What is the difference between SGPA and CGPA?', a: 'SGPA is the grade point average for one semester. CGPA is the credit-weighted average across all semesters so far.' },
      { q: 'Is CGPA the average of all SGPAs?', a: `Only if every semester has the same credits. Otherwise weight each SGPA by its credits: 8.0 over 20 credits and 9.0 over 25 credits give ${cgpaExample}.` },
      { q: 'Which one do applications ask for?', a: 'Placement and higher-study forms usually ask for CGPA, because it covers your whole degree. Check each form, since some also ask for the latest SGPA.' },
    ],
  },
];

export const seoPages: SeoPage[] = [...core, ...landingPages];
export const seoPage = (path: string) => seoPages.find(p => p.path === (path || '/'));
export const htmlFile = (page: SeoPage) => (page.path === '/' ? 'index.html' : `${page.path.slice(1)}.html`);
export const cardImage = (card: Card, kind: 'og' | 'x') => `${SITE}/social/${kind}-${card}.png`;

const author = { '@type': 'Person', '@id': 'https://poorvithmp.com/#person', name: 'Poorvith M P', url: 'https://poorvithmp.com' };
const app = {
  '@type': 'SoftwareApplication',
  '@id': `${SITE}/#app`,
  name: 'GradeForge',
  url: `${SITE}/`,
  applicationCategory: 'EducationalApplication',
  operatingSystem: 'Any (web browser, installable PWA)',
  description: 'Free, private SGPA and CGPA calculator with 18 grading scales, CGPA to percentage conversion, a target planner and printable reports. Grades stay in the browser.',
  featureList: ['SGPA and CGPA calculation', '18 grading scales including VTU, Presidency University, MIT and US 4.0', 'CGPA to percentage conversion by university', 'Target GPA planner', 'Printable report and CSV/JSON export', 'Works offline'],
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  isAccessibleForFree: true,
  author: { '@id': author['@id'] },
};

/** The JSON-LD graph for a page, shared by the static HTML and the React page. */
export function jsonLd(page: SeoPage): Record<string, unknown> {
  const url = `${SITE}${page.path}`;
  const graph: Record<string, unknown>[] = [{
    '@type': page.type,
    '@id': `${url}#page`,
    url,
    name: page.title,
    description: page.description,
    dateModified: UPDATED,
    isPartOf: { '@id': `${SITE}/#website` },
    about: { '@id': `${SITE}/#app` },
    primaryImageOfPage: cardImage(page.card, 'og'),
    inLanguage: 'en',
  }];
  if (page.path === '/') {
    graph.push({ '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: 'GradeForge', publisher: { '@id': author['@id'] } }, app, author);
  } else {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'GradeForge', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: page.h1, item: url },
      ],
    });
  }
  if (page.faqs?.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: page.faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}
