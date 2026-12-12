# Words we use

**Grading scale (scale).** A set of letter grades with points, a maximum, and a percentage formula. Built-in ones are presets; users can make custom ones.
- Lives in: `GradingScale` in `src/types/grade.ts`; `src/constants/presets.ts`; `ScaleSelector.tsx`, `CustomScaleModal.tsx`.

**Preset.** A built-in scale with provenance (`verifiedAgainst`, `verifiedOn`). There are 18 (India, US, Canada, UK, Europe/ECTS, Germany, France, Australia, Singapore).
- Not: a custom scale (`isCustom: true`).

**Grade / grade point.** A letter label and its point value on a scale.
- Lives in: `Grade` in `src/types/grade.ts`.

**Subject.** One course in a semester: name, credits, grade label.

**Semester.** A named list of subjects.

**SGPA.** Credit-weighted average of grade points for one semester (`calculateSGPA`).

**CGPA.** Credit-weighted average across semesters (`calculateOverall`).

**SEO page.** A search landing page for one question (`/vtu-sgpa-calculator`, `/sgpa-vs-cgpa`). Text, FAQ and cards live in `src/seo/pages.ts`.
- Not: a core page (Home, Calculator, Docs, About, Contact), though those get their HTML heads from the same file.

**Percentage formula.** How a scale turns CGPA into a percentage; differs by university.
- Lives in: `convertToPercentage`, `getPercentageFormula` in `src/utils/calculations.ts`.

**Converter.** Converts a score between scale systems (10-point, US 4.0, German 1–5 and others).
- Lives in: `src/utils/conversion.ts`, `ConvertModal.tsx`.

**Target plan.** The SGPA needed in remaining semesters to reach a target CGPA.
- Lives in: `calculateTargetPlan`, `TargetPlannerModal.tsx`.

**Share plan.** A read-only copy of the state, compressed into the URL hash `#plan=`.
- Lives in: `src/utils/sharePlan.ts`, `ShareModal.tsx`.

**Report card / print summary.** The printable A4 unofficial summary at `/print`.
- Lives in: `src/utils/printModel.ts`, `PrintPage.tsx`, `ReportCardModal.tsx`.

**State.** Everything the user has entered (`GradeState`), saved in `localStorage` under `gradepath_state_v2`.
- Lives in: `src/context/GradeContext.tsx`, `src/utils/storage.ts`.

**Onboarding.** The first-visit quickstart (grading scale, semester template or first subject, optional name or sample data).
- Lives in: `QuickstartModal.tsx`; flag `gradepath_onboarded`.

**Site kit.** The shared Worker code from the admin repo that runs in front of the pages: site mode, country blocks, messages, published text, security headers.
- Lives in: `worker/site-kit.js` (verbatim copy), `worker/index.js`.

**Published text.** Wording changed in the admin and served from `SITE_KV`; with none published, the built-in text shows.
- Lives in: `public/_kit/content-schema.json`, `src/utils/siteContent.ts` (`siteText`).
