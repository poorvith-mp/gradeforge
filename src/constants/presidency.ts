import type { Semester } from '../types/grade.ts';

// Course codes, credit weights and elective slots from the 2026 intake grids.
// The last column in the source is contact hours, not credits.
type Course = [code: string, credits: number, title: string];
type Grid = { semester: number; cycle: string; courses: Course[]; alternate?: boolean };
interface Programme { name: string; source: string; grids: Grid[] }

const basic: Course[] = [
  ['MAT1211',4,'Linear algebra, differential equations and statistics'],
  ['ENG1030',2,'Fundamentals of communication'],
  ['PPS1025',0,'Industry readiness I'],
];
const advanced: Course[] = [
  ['MAT1212',4,'Mathematics for machine learning and data analysis'],
  ['ENG2030',2,'Communication in practice'],
  ['PPS1026',0,'Industry readiness II'],
];
const physics: Course[] = [
  ['PHY2501',3,'Optoelectronics and quantum physics'], ['PHY2504',1,'Optoelectronics and quantum physics lab'],
  ['MEC1006',2,'Engineering graphics'], ['ECE2022',2,'Digital design'], ['ECE2052',1,'Digital design lab'],
  ['ECE1512',3,'Design thinking in practice'],
];
const electrical: Course[] = [
  ['CIV1200',2,'Foundations of integrated engineering'],
  ['EEE1200',3,'Electrical and electronics engineering basics'],
  ['EEE1251',1,'Electrical and electronics engineering lab'],
];
const chemistry: Course[] = [
  ['CHE2501',3,'Chemistry of smart materials'], ['CHE2502',1,'Chemistry of smart materials lab'], ...electrical,
];
const python: Course = ['CSE1500',3,'Computational thinking with Python'];
const programming: Course[] = [['CSE2200',2,'Problem solving in C'],['CSE2201',2,'Problem solving in C lab']];
const maths: Course = ['MAT2311',4,'Vector calculus, numerical methods and sampling distributions'];
const discrete: Course = ['MAT2321',4,'Discrete mathematical structures'];
const finance: Course = ['FIN1002',3,'Essentials of finance'];
const ethics: Course = ['CIV7601',0,'Human values and ethics'];
const environment: Course = ['CHE7601',0,'Environmental studies'];
const constitution: Course = ['LAW7601',0,'Indian Constitution'];
const aptitude: Course = ['APT4002',0,'Introduction to aptitude'];
const training: Course = ['APT4004',0,'Intermediate aptitude'];
const logic: Course = ['APT4006',0,'Logical and critical thinking'];
const employment: Course = ['APT4005',1,'Aptitude for employability'];
const interview: Course = ['PPS3018',1,'Interview preparation'];
const networks: Course[] = [
  ['CSE2251',3,'Data communication and networks'], ['CSE2252',1,'Data communication and networks lab'],
  ['CSE2253',3,'Data structures'], ['CSE2254',1,'Data structures lab'],
  ['CSE2255',3,'Object oriented programming in Java'], ['CSE2256',1,'Object oriented programming in Java lab'],
  ['CSE2257',3,'Computer organization and architecture'],
];
const web: Course[] = [
  ['CSE2258',3,'Web technologies'], ['CSE2259',1,'Web technologies lab'],
  ['CSE2260',3,'Database management systems'], ['CSE2261',1,'Database management systems lab'],
];
const algorithms: Course[] = [
  ['CSE2262',4,'Algorithm analysis'], ['CSE2263',1,'Algorithm analysis lab'],
  ['CSE2264',3,'AI essentials'], ['CSE2265',1,'AI essentials lab'],
];
const systems: Course[] = [
  ['CSE2266',3,'Theory of computation'], ['CSE2502',3,'Cryptography and network security'],
  ['CSE2269',3,'Operating systems'], ['CSE2270',1,'Operating systems lab'],
];
const competitive: Course = ['CSE2274',2,'Competitive programming and problem solving'];
const electives = (...slots: number[]): Course[] => slots.map(n => ['',3,'Professional elective ' + n]);
const openElective: Course = ['',3,'Open elective 1'];
const seventh: Course[] = [...electives(4,5,6),['',3,'Open elective 2'],['CSE7100',4,'Mini project'],interview];
const internship: Course = ['CSE7000',2,'Internship'];
const project: Course = ['CSE7300',10,'Capstone project'];

function later(...terms: Course[][]): Grid[] {
  return terms.map((courses, i) => ({ semester: i + 3, cycle: '', courses }));
}

const cse: Grid[] = [
  { semester: 1, cycle: 'Chemistry', courses: [...basic, ...chemistry, python] },
  { semester: 2, cycle: 'Physics', courses: [...advanced, ...physics, ...programming] },
  // The programme page lists both orders. The dated grid details only chemistry first.
  { semester: 1, cycle: 'Physics', alternate: true, courses: [...basic, ...physics, python] },
  { semester: 2, cycle: 'Chemistry', alternate: true, courses: [...advanced, ...chemistry, ...programming] },
  ...later(
    [maths,...networks,finance,aptitude,environment],
    [discrete,...web,['CSE2509',3,'Data analytics'],['CSE2501',1,'Data analytics lab'],...algorithms,training,ethics],
    [...systems,['CSE2267',3,'Machine learning techniques'],['CSE2268',1,'Machine learning lab'],
      ['CSE2503',3,'Scalable Java applications'],['CSE2504',1,'Scalable Java applications lab'],...electives(1),internship,logic,constitution],
    [['CSE2287',3,'Software design and development'],['CSE2285',2,'Cloud computing'],['CSE2286',1,'Cloud computing lab'],
      ['CSE2505',2,'Mobile app development'],['CSE2506',2,'Mobile app development lab'],competitive,...electives(2,3),openElective,employment],
    seventh,[project],
  ),
];

const chain: Grid[] = [
  ...[1,2].flatMap(semester => [
    { semester, cycle: 'Physics', courses: [...basic,...physics,python] },
    { semester, cycle: 'Chemistry', courses: [...advanced,...chemistry,...programming] },
  ]),
  ...later(
    [ethics,maths,...networks,['CBC2000',3,'Blockchain foundations'],['CSS2271',3,'Software design and development'],aptitude],
    [environment,discrete,...web,...algorithms,finance,training],
    [...systems,['CBC2500',3,'Smart contracts and Solidity'],['CBC2501',1,'Smart contracts and Solidity lab'],
      ['CBC2502',3,'Distributed ledgers'],['CBC2503',1,'Distributed ledgers lab'],...electives(1),internship,logic],
    [constitution,['CBC2504',3,'Blockchain security and performance'],['CBC2505',2,'Blockchain security and performance lab'],
      ['CBC2506',3,'Blockchain architecture'],competitive,...electives(2,3),openElective,employment],
    seventh,[project],
  ),
].map(grid => ({ ...grid, courses: grid.courses.map(([code, credits, title]): Course => [code.replace(/^CSE/, 'CSS'),credits,title]) }));

const mechanical: Grid[] = [
  { semester: 1, cycle: 'Physics', courses: [...basic,['PHY2503',3,'Materials physics'],['MEC1006',2,'Engineering graphics'],
    ['MEC2500',3,'Engineering mechanics'],['ECE1512',3,'Design thinking in practice'],['PHY2506',1,'Materials physics lab']] },
  { semester: 2, cycle: 'Chemistry', courses: [advanced[1],advanced[2],['MAT1214',4,'Calculus, differential equations and vector analysis'],
    ['CHE2505',3,'Materials chemistry'],...electrical,['MEC1000',1,'Workshop practice'],['CHE2506',1,'Materials chemistry lab']] },
  ...later(
    [['MAT2315',4,'Laplace transforms, complex variables and optimization'],['MEC2501',3,'Basic thermodynamics'],
      ['MEC2502',4,'Fluid mechanics and machinery'],['MEC2503',1,'Fluid mechanics and machinery lab'],
      ['MEC2022',4,'Production technology'],['MEC2023',1,'Foundry, forging and welding lab'],
      ['MEC2020',3,'Materials and metallurgy'],['MEC2021',1,'Materials testing lab'],['FIN1005',3,'Finance for decisions'],ethics,aptitude],
    [['MAT2325',4,'Partial differential equations and numerical methods'],['MEC3068',3,'Production and operations'],
      ['MEC2505',4,'Mechanics of solids'],['MEC2515',4,'Applied thermodynamics'],['MEC2024',3,'Metrology and measurements'],
      ['MEC2025',1,'Metrology lab'],['CSE2282',3,'Computational thinking and AI programming'],['CSE2283',1,'AI programming lab'],
      ['MEC2507',1,'Computer aided engineering drawing'],['MEC2028',1,'Machine shop lab'],training,environment],
    [['MEC2508',3,'Machine design I'],['MEC2504',4,'Theory of machines'],['MEC2509',4,'Heat and mass transfer'],
      ['MEC2510',1,'Heat and mass transfer lab'],...electives(1,2),['MEC2017',2,'Computer aided machine drawing'],logic,['MEC7100',4,'Minor project']],
    [['MEC2512',3,'Finite element analysis'],['MEC2513',1,'Finite element analysis lab'],['MEC2516',3,'IC engines and fuels'],
      ['MEC2514',4,'Machine design II'],['MEC4008',1,'Mechanisms and design lab'],['MEC3032',1,'Energy conversion lab'],
      ...electives(3,4),employment,openElective,constitution],
    [['MEC2026',3,'Mechatronics'],['MEC2027',1,'Mechatronics lab'],['MEC3062',3,'Hydraulics and pneumatics'],
      ...electives(5,6),['',3,'Open elective 2'],['MEC7000',2,'Internship'],interview],
    [['MEC7300',10,'Capstone project']],
  ),
];

export const programmes: Programme[] = [
  { name:'Computer Science and Engineering', source:'https://presidencyuniversity.in/uploads/images/6a9fa2c2e8bfa1788846786.pdf#page=32', grids:cse },
  { name:'CSE (Blockchain)', source:'https://presidencyuniversity.in/uploads/images/6a644cd950abe1784958169.pdf#page=37', grids:chain },
  { name:'Mechanical Engineering', source:'https://presidencyuniversity.in/uploads/images/6a61fbf043bdc1784806384.pdf#page=28', grids:mechanical },
];

export function makeSemester(grid: Grid): Semester {
  const id = crypto.randomUUID();
  return {
    id, name: 'Semester ' + grid.semester + (grid.cycle ? ' · ' + grid.cycle : ''),
    subjects: grid.courses.filter(([, credits]) => credits > 0).map(([code,credits,title], i) => ({
      id: id + '-' + i, name: code ? code + ' · ' + title : title, credits, gradeLabel: '',
    })),
  };
}
