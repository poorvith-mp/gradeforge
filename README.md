<p align="center"><img src="docs/assets/logo.svg" width="88" alt="GradeForge logo"></p>

# GradeForge

![GradeForge: SGPA and CGPA calculator](docs/assets/cover.png)

GradeForge is an SGPA and CGPA calculator that runs in your browser. I built it for students who want the right number every semester without a spreadsheet, an account or a page full of ads.

[Open GradeForge](https://gradeforge.poorvithmp.com) · [My portfolio](https://poorvithmp.com) · [GitHub](https://github.com/poorvith-mp/gradeforge)

## Why I built this

Most GPA calculators online are full of ads, break when a university changes its grading rules, or ask you to sign up. I wanted one that is fast, clear and private, and keeps working offline.

Your grades stay in your browser. There is no account, and nothing you enter is sent to a server.

## What it does (v2.2.0)

- **Guided setup.** Pick your grading scale first, then add semesters. Presidency University students can start from a ready-made semester template.
- **18 grading scales.** India: VTU CBCS, Anna University, Mumbai University, KTU, JNTU, Presidency University Bengaluru, UGC 10-point, Central Universities 9.5x and Autonomous Engineering 10-point. North America: MIT 5.0, US 4.0 and Canada 4.33. UK and Europe: UK Honours, European ECTS, German 1.0 to 5.0 and French 20-point. Asia-Pacific: Australia 7.0 and Singapore 5.0 CAP.
- **Your own scale.** Build or edit a custom scale up to 100 points, with your own grades and percentage formula.
- **Target planner.** Enter the CGPA you want and see the SGPA you need in the semesters left.
- **Grade simulator.** Change a grade and watch your SGPA and CGPA move.
- **See the formula.** Every result shows the rule it used and the worked numbers.
- **Converter.** Convert between 10-point, US 4.0, Canada 4.33, German, UK Honours, French 20-point, Australia 7.0 and Singapore 5.0.
- **PDF reports.** Download an A4 PDF of all semesters or one semester. It is made on your device and marked unofficial. `/print` gives a printable page too.
- **Share a plan.** Send a read-only link. The plan lives in the link itself (`#plan=`), so nothing is stored on a server.
- **Backup.** Export your data as JSON (and import it back) or export a CSV marksheet.
- **Works offline.** Install it as an app on Android, iOS or desktop.

## The formulas

### Semester SGPA
```text
SGPA = Σ(credit × grade point) ÷ Σ(credit)
```

### Cumulative CGPA
```text
CGPA = Σ(semester SGPA × semester credits) ÷ Σ(total credits)
```

### Percentage
- **VTU:** `Percentage = (CGPA − 0.75) × 10`
- **Mumbai University:** `7.1 × CGPA + 11` below a CGPA of 7, otherwise `7.4 × CGPA + 12`
- **Central Universities / CBSE (9.5x):** `Percentage = CGPA × 9.5`
- **Standard 10-point (UGC, AICTE, autonomous):** `Percentage = CGPA × 10`
- **German scale (1.0 to 5.0):** `Percentage = ((5.0 − CGPA) ÷ 4.0) × 100`
- **Other international scales (4.0, 4.33, 5.0, 7.0, 20):** `Percentage = (CGPA ÷ maximum) × 100`

### Notes on some scales

[Presidency University Bengaluru, table 8.10](https://presidencyuniversity.in/uploads/images/68903c797f1721754283129.pdf) uses a 10-point scale. Enter awarded grades and leave out S, NC, U and I. [MIT](https://registrar.mit.edu/classes-grades-evaluations/grades/calculating-gpa) uses 5 points; enter units as credits. GradeForge shows two decimals, while MIT reports one. For both, the percentage is an estimate: GPA divided by the maximum, times 100.

### Presidency semester templates

The 2026 to 2030 B.Tech templates follow the semester tables in the [CSE](https://presidencyuniversity.in/uploads/images/6a9fa2c2e8bfa1788846786.pdf#page=32), [CSE Blockchain](https://presidencyuniversity.in/uploads/images/6a644cd950abe1784958169.pdf#page=37) and [Mechanical](https://presidencyuniversity.in/uploads/images/6a61fbf043bdc1784806384.pdf#page=28) curricula. Course names are shortened. Noncredit requirements appear in the review only. Elective slots use the grid credits. The alternate physics-first CSE order combines the [programme page](https://presidencyuniversity.in/program/b-tech-computer-science-engineering) cycle order with the dated grid's science courses. Check it against your timetable.

## Run it locally

```bash
git clone https://github.com/poorvith-mp/gradeforge.git
cd gradeforge
npm install
npm run dev
```

Build and test:

```bash
npm run build   # SEO pages, type check, Vite build and the offline service worker, into dist/
npm test
```

The site is a React app (Vite, TypeScript, Tailwind) served from a Cloudflare Worker. The Worker serves the built files, adds security headers and counts page visits. Your grades never reach it.

## Contributing

Pull requests are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) explains how to add a grading scale or fix a bug. Changes are listed in [CHANGELOG.md](CHANGELOG.md).

## License

MIT. See [LICENSE](LICENSE).

## Author

Built by [Poorvith M P](https://poorvithmp.com). Find me on [GitHub](https://github.com/poorvith-mp).

Design inspired by [Taste Skill](https://www.tasteskill.dev/).
