# GradeForge v3 design: closed source, Presidency, pocket calculator

Date: 2026-12-10. Brief confirmed by Poorvith on 2026-12-10. Status: approved spec; each phase still needs Poorvith's approval before code is written (see `../../../../engineering-system/delivery.md`).

## Problem
Most GradeForge users are students on phones. Today the app:
- is laid out for desktop first (14px inputs zoom on iOS, small hit targets, wide tables);
- has a two-step quickstart that only asks for a name and a scale, with no guided entry of subjects;
- only does credits × grade point; it cannot turn marks into a grade or check pass rules;
- has no Presidency University preset;
- still calls itself open source (MIT licence, GitHub links, contributor docs) although the repo is private and closed source.

## Decisions (from Poorvith, 2026-12-09/10)
- **Closed source.** The repo is already private on GitHub. Remove every open-source surface: MIT licence, CONTRIBUTING, Code of Conduct, PR template, GitHub links in the app and docs.
- **Contact** is `mailto:contact@poorvithmp.com`, with `https://poorvithmp.com` as the secondary link. Never use any Canvas address.
- **Pages:** About (why I built it + the maker), Docs (how it works), Legal (privacy + terms), Contact. Pricing, login (Clerk) and paid features are the **next version**, not v3. Commandment 1 (client-side only) still holds in v3.
- **Look:** keep the current visual identity (colours, fonts, editorial feel). The work is UX and mobile, not a new brand. Student friendly, fast, simple, works worldwide.
- **Presets, "full control":** users create, edit, duplicate and delete their **own** scales, and may start one from a copy of any built-in preset. Built-in presets stay read-only.
- **Presidency preset** from the official Academic Regulations (below). Theory courses use relative grading, so marks → grade is shown as an **estimate**.
- **Onboarding:** step by step, on screen. Desktop: centred pop-up. Phone: a sheet that slides up from the bottom and can be closed there. Pattern reference: `own/poorvithmp/src/components/LabDownloadModal.jsx` (bottom sheet `< lg`, centred dialog `lg+`, drag indicator, `max-h-[92dvh]`).
- **Result** ends on a full-screen page with Download PDF, Save (to this browser) and Print.

## Official Presidency rules (source of truth)
Source: Presidency University, Bengaluru, **Academic Regulations, Regulation No. PU/AC-26/6/07_2025** (July 2025), https://presidencyuniversity.in/uploads/images/68903c797f1721754283129.pdf, and **B.Tech PRC 2026-2030** (PU/AC-26.14/MEC21/MEC/2025-29), https://presidencyuniversity.in/uploads/images/6a61fbf043bdc1784806384.pdf. Read 2026-12-10.

Table 8.10, letter grades and grade points:

| Grade | Point | Meaning | In SGPA/CGPA |
|---|---|---|---|
| O | 10 | Outstanding | yes |
| A+ | 9 | Excellent | yes |
| A | 8 | Very Good | yes |
| B+ | 7 | Good | yes |
| B | 6 | Above Average | yes |
| C | 5 | Average | yes |
| D | 4 | Pass | yes |
| F | 0 | Fail | yes, as 0 (Clause 9.2) |
| NP | 0 | Not Permitted (attendance) | yes, as 0 (Clause 9.2) |
| S | – | Satisfactorily Completed | no (8.15.4) |
| NC | – | Not Completed | no (8.15.4) |
| U | – | Audited Satisfactorily | no |
| I | – | Incomplete | no (8.16.3) |

Table 8.11, absolute grading (marks out of 100): O ≥ 90; A+ 80–<90; A 70–<80; B+ 60–<70; **B 55–<60; C 50–<55; D 40–<50**; F < 40.

Other rules:
- Relative grading for every course except non-teaching credit courses and classes under 30 students (PRC 12.4). So absolute bands are only an estimate for most theory courses.
- Weights (PRC Table 1): lecture-based course: continuous assessments 50%, End-Term 50%. Lab/practice-based: 75% / 25%. Exact split is in each course plan, so weights must be editable per course.
- Pass (PRC 12.6): theory and lab-embedded theory: ≥ 30% of End-Term marks **and** ≥ 40% aggregate. Lab-only and project courses: ≥ 40% aggregate only. Otherwise F.
- SGPA = Σ(Ck × Gk) ÷ ΣCk over all graded courses including F and NP; CGPA the same over all semesters. Both to two decimal places (9.4).
- Class (19.3): First Class with Distinction CGPA ≥ 8.00; First Class 6.50–7.99; Second Class (UG) 4.50–6.49. Degree needs CGPA ≥ 4.50.
- **No CGPA-to-percentage formula exists in the regulations.** GradeForge must not show a ×10 percentage for this preset.

Privacy rule: Poorvith's coursework notes are context only. Only facts from the public regulations above go into the app.

## Data contract changes
All new fields are optional, so every saved `gradepath_state_v2` keeps loading (commandment 4).
- `Grade.excluded?: boolean`: grade is selectable but skipped in SGPA/CGPA.
- `Grade.description?: string`: short meaning ("Outstanding").
- `GradingScale.markBands?: { label: string; min: number }[]`: absolute marks band (min out of 100), highest first.
- `GradingScale.passRules?: { minAggregate: number; minEndTerm?: number }`: percentages.
- `GradingScale.percentage?: 'none'`: no official percentage; the converter shows "Not defined".
- `GradingScale.classBands?: { label: string; minCgpa: number }[]`: degree class labels, highest first.
- `Subject.assessment?: Assessment` (Phase 4): marks components for the estimator.

## Phases
Each phase is its own plan in `docs/superpowers/plans/`, its own branch off the previous verified phase, and needs Poorvith's approval before it starts.

| # | Plan | Delivers |
|---|---|---|
| 1 | `2026-12-10-phase-1-closed-source-about-legal.md` | No open-source surface; About rewritten; new Legal page; contact email |
| 2 | `2026-12-10-phase-2-presidency-preset.md` | Excluded grades, no-percentage scales, Presidency preset, degree class |
| 3 | `2026-12-10-phase-3-custom-preset-control.md` | Create/duplicate/edit/delete own scales incl. excluded grades and mark bands |
| 4 | `2026-12-10-phase-4-marks-estimator.md` | Marks → estimated grade, pass rules, End-Term needed |
| 5 | `2026-12-10-phase-5-onboarding-and-result.md` | Bottom-sheet/pop-up step-by-step onboarding; full-screen result with PDF, save, print |
| 6 | `2026-12-10-phase-6-mobile-pass.md` | Mobile-first pass over every page; Playwright checks |

## Open questions (answer before the phase that needs them)
1. **About, "why I built it"** (Phase 1): 2–3 sentences in Poorvith's words. The plan ships a marked draft only if he says so.
2. **PDF** (Phase 5): browser "Save as PDF" from the print view (no new dependency) is the default. A one-tap download file needs a library such as `jspdf` (~100 KB gzip) and Poorvith's yes.
3. **Pocket features** (after Phase 6): pick 2–3, e.g. attendance tracker for the 75% NP rule, credit tracker toward 160 credits, semester timeline. Not planned until chosen.
4. **Two-decimal rule** (Phase 2): the regulations say "calculated to two decimal places" without saying round or truncate. Default: round half up (current `toFixed(2)`), with class labels computed from the rounded value. Confirm with the COE if it matters.
