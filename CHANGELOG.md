# Changelog

All notable changes to GradeForge are documented in this file.

## [Unreleased]

- Added `/favicon.ico` (16, 32 and 48 px) and a 32 px PNG icon link on every page. Scrapers that skip SVG icons, such as Product Hunt and favicon services, now get the current logo. `/favicon.ico` used to return the HTML page.
- The home page shows short product demos: how it works (below the three steps), the target planner and the grade simulator (in the feature cards). They match the light or dark theme, use the mobile cut on phones, start as a still and play a 60 fps loop on fast connections, with a pause button. Slow, data-saver and reduced-motion visitors keep the still.
- Hero now shows a campus photo for the picked sample scale (VTU, Presidency, MIT, US 4.0) on desktop and mobile, in place of the orange gradient.
- Header GitHub link uses the GitHub mark.
- Hero photos follow the theme: day shots in light mode, night shots in dark mode. On phones the campus sits higher, above the sample card.
- The site has its own page scrollbar and right-click menu (page and link actions, theme switch). Shift + right-click and form fields keep the browser menu.
- Added SEO pages: VTU SGPA, Presidency University CGPA, MIT GPA, US 4.0 GPA, CGPA to percentage and SGPA vs CGPA. Each has its own HTML with the page text for crawlers, FAQ schema and worked examples computed by the calculator.
- Each page has its own Open Graph and X card. Added llms.txt, a full sitemap and AI crawler rules in robots.txt.

## [2.2.0] - 2026-12-12

- Merged the guide into Docs, refreshed the app icons and improved mobile layouts in both themes.
- Added on-device PDF downloads, per-semester results and in-app confirmation dialogs.

- Added Presidency University semester templates for the 2026 intake in CSE, Blockchain and Mechanical Engineering. Setup starts with the grading scale.
- Refreshed About, dark theme and footer with a Taste Skill credit.

- Added Presidency University Bengaluru and MIT grading scales. Their percentage displays are proportional estimates.
- Added an interactive semester example, a worked guide and a two-step first visit.
- Updated mobile layouts, local fonts and results. New subject rows start without an assumed grade.

Known limitation: open a shared plan in a fresh tab or reload after pasting it into an open calculator. Changing only the URL fragment does not reload the plan.

## [2.1.0] - 2026-10-25

### Added
- **16 General Regional & International Grading Scales**: Added Central Universities / 9.5x (`cbse-central-10`), Autonomous Engineering 10-Point (`autonomous-10`), Canada 4.33 GPA (`canada-433`), European ECTS (`ects-europe`), French 20-Point (`french-20`), and Singapore / ASEAN 5.0 CAP (`singapore-5`) alongside existing Indian, North American, European, and Australian presets.
- **Cross-System GPA & Percentage Converter**: Added an interactive bidirectional converter modal (`ConvertModal.tsx` + `src/utils/conversion.ts`) to translate scores across Indian 10-point systems (VTU, Mumbai, UGC, 9.5x), US 4.0, Canada 4.33, German 1.0-5.0, UK Honours, French 20-Point, Australia 7.0, and Singapore 5.0 scales.
- **Custom Scale Editing & Custom Percentage Formulas**: Added an **Edit Scale** button in `ScaleSelector.tsx` and a **Percentage Formula** selector in `CustomScaleModal.tsx` (`CGPA x 10`, `CGPA x 9.5`, `(CGPA - 0.75) x 10`, and proportional `(CGPA / maxScale) x 100`).
- **Quick Scale Search & Region Filter**: Added a live search input in `ScaleSelector.tsx` to filter presets and custom scales by name or region.
- **Persistent Zero-Login Onboarding & Setup Guide**: Upgraded `QuickstartModal.tsx` with local student profile name persistence (`localStorage`), direct Custom Scale creation from Step 1, and a **Setup Guide** button on `CalculatorPage.tsx` to re-open onboarding anytime.
- **Formula Transparency, Printable A4 Summary & Offline PWA**: Added step-by-step worked SGPA numbers (`FormulaPanel.tsx`), compressed URL hash plan sharing (`#plan=`), A4 printable summary (`/print`), and offline service worker precaching.

### Fixed
- Fixed `validateScaleEntries()` and `validateState()` clamping grade points at `10` even when a custom scale configured `maxScale > 10` (now supports `maxScale` up to `100` and preserves `formula` metadata across reloads).

## [1.0.0] - 2026-04-13

### Added
- Initial release of GradeForge with browser-local SGPA & CGPA calculation, Target CGPA Planner, JSON/CSV backup & restore, and multi-university presets.
