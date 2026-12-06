# Dependency remediation work log

Branch: `chore/dependency-stability-main`
Pull request: #55
Base: `main`

This file records the dependency groups changed in this PR and the CI evidence for each. Application feature work and UI/UX changes are out of scope.

## Security baseline

- Fresh `main` npm audit: 18 vulnerabilities (7 moderate, 7 high, 4 critical).
- Framework security patch: Next.js and `eslint-config-next` 15.5.29; React and React DOM 19.0.9.
- Transitive security fixes and Vitest 4.1.12 applied.
- Resolved Sharp version: 0.35.6.
- Latest completed security audit: 0 vulnerabilities (0 info, 0 low, 0 moderate, 0 high, 0 critical).
- Standard `npm ci` works without `--legacy-peer-deps`.

## Completed controlled library groups

### Supabase, Fuse.js and Papa Parse

- `@supabase/ssr`: 0.6.1 → 0.12.7.
- `@supabase/supabase-js`: previous range `^2.43.1` → `^2.120.0`.
- `fuse.js`: `^7.3.0` → `^7.5.0`.
- `papaparse`: `^5.5.3` → `^5.7.1`.
- Compatibility: `@supabase/ssr@0.12.7` declares peer `@supabase/supabase-js ^2.114.0`; resolved Supabase JS 2.120.0 satisfies it.
- Relevant app paths: cookie-based Supabase browser/server client and middleware; fuzzy member matching; CSV import/export.
- CI run: [47535329839](https://github.com/tokeniyi/AttendanceMaster/actions/runs/47535329839) — passed tests, build, lint, typecheck and audit.

### Tailwind framework pair

- `tailwindcss`: `^4.0.0` → `^4.3.5`.
- `@tailwindcss/postcss`: `^4.0.0` → `^4.3.5`.
- These are updated together to keep the Tailwind core and PostCSS integration aligned.
- A refreshed npm lockfile is committed for this group. CI run [47535329839](https://github.com/tokeniyi/AttendanceMaster/actions/runs/47535329839) passed on the committed manifest and lockfile.

## Still under controlled review

- `tailwind-merge`: separate major-version update; confirm Tailwind 4 class conflict behaviour.
- `date-fns`: v3 to v4; verify the two formatting call sites and TypeScript build.
- `@electric-sql/pglite`: remain on v0.5 while updating to a patched v0.5 release; run SQL approval tests.
- `framer-motion`: review v14 compatibility and actual app usage before deciding whether to update.
- `lucide-react`: stay on the current 0.x line unless imported icon names are checked against removals; do not jump to 1.x in this PR.
- Tesseract.js and the checked-in worker/WASM/model assets remain a separate coordinated OCR update.
- Next.js 16, Vitest 5, ESLint 10 and TypeScript 7 remain separate major migrations.

## Completed repository maintenance (2026-12-06)

- **Tesseract assets:** Recorded upstream package/model versions, pinned source URLs and SHA-256 checksums for all four committed assets in `THIRD_PARTY_NOTICES.md`. The two core bundles were byte-for-byte verified against `tesseract.js-core@5.1.1` upstream files, and the English model was byte-for-byte verified against `naptha/tessdata`'s `4.0.0_best_int` upstream file.
- **Worker licence companion:** Restored `public/tesseract/worker.min.js.LICENSE.txt` alongside the worker bundle.
- **README:** Corrected the OCR description to state that the English `4.0.0_best_int` model is bundled and served from the app's local `/tesseract/lang` path; scans are stored in the private Supabase bucket.
- **Kilo credential:** The repository secret was replaced with a valid credential. The workflow response-handling correction is on this branch (commit `46091f8`); the latest reported run completed successfully.
- **GitHub Dependency Graph:** Enabled in repository settings. Dependency Graph is no longer an outstanding blocker.

## Remaining non-dependency items

- No root `LICENSE` file exists. The project owner must choose the intended application licence; this PR does not invent one.
- Major migrations (including Next.js 16, a Tesseract major upgrade, ESLint 10, TypeScript 7, Tailwind Merge 3 and Lucide React 1) remain separate work because they can change APIs or application behaviour.
- The SQL approval-function contract issue identified in the maintenance report remains a separate application/data-integrity task and is not changed in this dependency-focused PR.

## Final validation

- Dependency-remediation CI run [47535329839](https://github.com/tokeniyi/AttendanceMaster/actions/runs/47535329839) passed on the dependency changes: 18 test files passed, production build generated 9 static pages, lint and typecheck passed, and `npm audit` reported zero vulnerabilities.
- The Tesseract core files were compared against upstream `tesseract.js-core@5.1.1` using Git blob SHA-1 and matched exactly.
- SHA-256 checksums for all four committed OCR assets were calculated from the branch's tracked file bytes and recorded in `THIRD_PARTY_NOTICES.md`.
- The latest documentation/provenance-only commits have not been run through the full application CI in this task. PR CI should be allowed to complete before merge.


## Dependency Review workflow validation (2026-12-06)

- Verified Dependency Graph was enabled separately; Dependency Review is a distinct pull-request workflow and was not present in the default-branch workflow directory. GitHub retained an active workflow registration, but the workflow file itself was absent from the branch contents.
- Restored `.github/workflows/dependency-review.yml` on this PR branch. It runs on pull requests targeting `main`, uses the official `actions/dependency-review-action@v5.0.1` (Node 24 runtime), and evaluates runtime and development dependency changes.
- Policy: fail for newly introduced vulnerabilities at moderate severity or higher. No license allow/deny policy was invented; the action reported that license metadata was unavailable for `actions/checkout@7` and `actions/setup-node@7` in this comparison.
- Permissions are least-privilege read-only: `contents: read` and `pull-requests: read`. No checkout, dependency installation, or repository scripts are run by the review job.
- Independent validation: temporary PR #56 targeted a validation branch containing the workflow. Dependency Review run [47621355049](https://github.com/tokeniyi/AttendanceMaster/actions/runs/47621355049) passed. The action reported no newly introduced vulnerable packages at moderate severity or higher.
- The first v4 test also passed, but emitted a Node 20 deprecation warning. The workflow was upgraded to v5.0.1 and retested; the final run used Node 24 and completed successfully.
- PR #56 was a test-only PR and was closed after validation. It was not merged. No changes were made directly to `main`.
