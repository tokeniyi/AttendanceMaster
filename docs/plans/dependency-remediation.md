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

## Remaining non-dependency items

- Kilo gateway returns HTTP 401; repository owner must replace the rejected `KILO_API_KEY` secret.
- GitHub Dependency Review returned 403 because the repository Dependency Graph endpoint is unavailable; its failed workflow was removed. The npm lockfile audit remains active.
- OCR asset source/version/checksum and the missing `worker.min.js.LICENSE.txt` still need confirmation.
- The repository has no root `LICENSE`; the project owner must choose its intended licence.
- SQL approval-function contract issue is reserved for a separate application/data-integrity task.

## Final validation

- Final branch head: `a1a370630e681bbefe8a0b2b57525c918599a835`.
- CI run: [47535329839](https://github.com/tokeniyi/AttendanceMaster/actions/runs/47535329839) — successful.
- 18 test files passed; production build generated 9/9 static pages; lint and typecheck passed; npm audit reported zero vulnerabilities.
- The temporary lockfile refresh workflow was removed after the manifest and lockfile were confirmed in sync.
