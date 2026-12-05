# Checklist: add a grading preset

1. Find the official regulation (university or board site). No blogs or forums.
2. Add one object to `src/constants/presets.ts` following the schema in `CONTRIBUTING.md`: unique `id`, `name`, `maxScale`, `region`, `description`, `formula` (sgpa, cgpa, percentage, optional note), `grades`.
3. Set `verifiedAgainst` to the official URL and `verifiedOn` to today's date.
4. Grade points and the percentage formula match the official table exactly.
5. If the percentage formula is new, add it to `convertToPercentage` with a test of worked numbers.
6. `npm run build && npm test`.
7. Update `README.md` (preset list and formulas) and the in-app Docs page. Add a `CHANGELOG.md` line.
8. One preset per change.
