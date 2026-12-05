# Checklist: release a version

Release and deploy only when Poorvith asks.

1. `main` is clean and matches `origin/main`.
2. Bump `version` in `package.json` (and `package-lock.json` via `npm install`).
3. Add a dated section to `CHANGELOG.md`; update `README.md` features if they changed.
4. `npm run build && npm test` pass.
5. Check the build in the browser: calculator, print page, share link round trip, offline reload (service worker updated to the new build hash).
6. Deploy `dist/` with Wrangler (`wrangler deploy`).
7. Check `gradeforge.poorvithmp.com` on phone and desktop.
8. Tag the release (`git tag vX.Y.Z && git push --tags`) and update the version shown on poorvithmp.com.
