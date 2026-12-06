# React hydration warning investigation — 2026-12-06

## Summary

The reported hydration mismatch is caused by attributes injected into the document body by a browser extension, rather than by differing application-rendered content in `RootLayout`.

The warning's DOM diff shows these attributes present on the client but absent from server HTML:

- `data-new-gr-c-s-check-loaded="14.1172.0"`
- `data-gr-ext-installed=""`

These are Grammarly extension markers. The mismatch is localized to the `<body>` element in `src/app/layout.tsx` (the reported line 20).

## Change made

Added React's `suppressHydrationWarning` to the root `<body>` element.

This is a narrow, one-level suppression for the known external body-attribute mutation. It does not disable hydration, change rendered application content, or suppress warnings throughout the component tree. React does not patch the mismatched attributes; the extension remains responsible for its DOM changes.

## Why this approach

The application does not control when a browser extension injects these attributes. A layout-level conditional such as checking `window` would introduce server/client divergence, and changing application markup to include extension-specific attributes would couple the app to Grammarly.

The suppression is a targeted workaround for the observed external mutation. For a clean verification, open `/login` with Grammarly disabled or in a browser profile without extensions. The warning should then be absent without relying on suppression.

## Validation

The repository defines these scripts in `package.json`:

- `npm run lint`
- `npm run typecheck`
- `npm test` (Vitest)
- `npm run build`

A GitHub Actions lookup for the PR head commit returned no workflow runs, so there are no CI results available to report at this time. The configured project scripts above were not executed in a local runtime during this task. This change is a one-line React attribute addition and does not alter application logic, dependencies, or migrations. Before merge, run the listed lint, typecheck, Vitest, and build scripts (or ensure repository CI runs them).

## Scope

- Changed: `src/app/layout.tsx`
- Added: this investigation report
- No changes to `main`
- Pull request is for review only and must not be merged without approval
