# UI/UX Revamp Implementation Plan

> Status: Proposed implementation roadmap  
> Blueprint: [UI/UX Revamp Blueprint](./UI-UX-REVAMP.md)  
> Planning decisions: confirmed 2026-12-14  
> Implementation branch convention: one focused feature branch per implementation PR, based on the latest `main`

## 1. Purpose and governing documents

This plan translates the approved UI/UX blueprint into reviewable engineering work. The blueprint remains the source of truth for visual direction, information architecture, responsive behaviour, accessibility, and product-facing decisions. This document defines sequencing, code boundaries, deliverables, tests, and merge gates; it does not supersede the blueprint.

Implementation must preserve existing application contracts for authentication, Supabase persistence and row-level security, OCR, name matching, session creation/deletion, spreadsheet editing, exports, and attendance approval. A visual redesign is not authorization to change those contracts.

### 1.1 Confirmed decisions

The following decisions were explicitly confirmed before this plan was prepared:

| Topic | Decision | Implementation consequence |
|---|---|---|
| Theme | Dark mode only | Keep dark mode as the sole user-facing theme. Do not add a theme switcher or system/light preference UI. |
| Brand accent | Retain neutral treatment | Keep the restrained neutral primary palette; do not invent a brand accent. |
| Member management | Remove/hide Add, Edit and Delete controls | Roster remains searchable and importable. No member CRUD is included. |
| History filtering | Search only | Implement session-name search; remove the inert Filter affordance. |
| Mobile OCR workspace | Full review and approval | Mobile must support the complete review and approval journey through a single-active-pane workflow. |
| Success page actions | Remove Google Sheets; label printing accurately | Remove the non-functional Sheets action. Label `window.print()` as Print / Print report, not PDF generation. |
| Analytics | Remove unsupported metrics | Remove Smart Match Accuracy and Data Quality Index unless trustworthy definitions and persisted sources are approved separately. Do not replace them with invented values. |

### 1.2 Blueprint constraints

- Use Next.js App Router, React, TypeScript, Tailwind CSS v4, shadcn/ui, and the existing lucide-react icon library.
- Configure shadcn/ui to fit the existing Tailwind v4 setup and TypeScript alias; do not downgrade Tailwind or introduce a second styling system.
- Keep generic primitives free of domain/business logic. Put OCR/session-specific behaviour in project-owned domain components and existing services.
- Use semantic design tokens and variants; avoid one-off hard-coded colour treatments.
- Use only the dark theme in the product UI. Light token definitions may remain only if required by the existing token architecture, but no light-mode controls or promise of light-mode support should be introduced.
- Keep the login/authentication shell, standard authenticated shell, and full-screen OCR workspace shell separate.
- Preserve truthful loading, empty, error, success, disabled, destructive, and processing states.
- No backend, database schema, RLS, authentication policy, OCR algorithm, matching algorithm, or approval-rule changes inside UI-only PRs. If a functional defect requires such a change, stop and propose a separate scoped change.
- Do not add UI for unsupported features or display fabricated analytics.

## 2. Repository baseline and implementation map

The current application uses a global root layout that renders the sidebar around every route. This causes the login page and the full-screen session workspace to inherit a shell they should not use. The root layout and route-group structure must be addressed before page-level redesign.

### 2.1 Routes in scope

| Route | Responsibility | Planned priority |
|---|---|---|
| `/login` | Authentication entry | Shell foundation |
| `/` | Dashboard overview and recent sessions | Standard pages |
| `/members` | Member roster search and CSV import | Standard pages |
| `/attendance/new` | File selection, OCR and session creation | Standard pages |
| `/attendance/history` | Search, inspect and delete prior sessions | Standard pages |
| `/sessions/[id]` | Human-in-the-loop OCR review and approval | Highest functional/UI priority |
| `/sessions/[id]/success` | Persisted approval result, export and print | Standard pages |

### 2.2 Expected source areas

The following paths are the initial implementation map. Each PR must re-check the current `main` branch and inspect the live component before editing; paths may be adjusted if the repository has changed.

| Area | Expected paths |
|---|---|
| App routing and shell | `src/app/layout.tsx`, `src/app/(auth)/login/page.tsx` (or equivalent route-group move), `src/app/(app)/layout.tsx`, `src/app/(workspace)/sessions/[id]/layout.tsx` (only if the chosen route-group arrangement permits preserving URLs cleanly) |
| Global styles/tokens | `src/app/globals.css` |
| Navigation | `src/components/Sidebar.tsx`, new `src/components/navigation/*` |
| Shared UI | `src/components/ui/*`, `src/lib/utils.ts`, `components.json` |
| Dashboard | `src/app/page.tsx`, new dashboard components under `src/components/dashboard/*` |
| Members | `src/app/members/page.tsx`, new roster/import components under `src/components/members/*` |
| Attendance upload | `src/app/attendance/new/page.tsx`, new upload components under `src/components/attendance/*` |
| History | `src/app/attendance/history/page.tsx`, new history components under `src/components/history/*` |
| OCR workspace | `src/app/sessions/[id]/page.tsx`, new components under `src/components/session-workspace/*` |
| Success/report | `src/app/sessions/[id]/success/page.tsx`, new report components under `src/components/session-report/*` |
| Existing contracts to preserve | `src/services/*`, `src/lib/supabase.ts`, `src/types/*`, `middleware.ts`, `database/schema.sql` |
| Tests | Existing Vitest tests and relevant page/component tests; Playwright configuration/tests if already present, otherwise propose a narrowly scoped setup before adding it. |

**Routing note:** Next.js route groups do not change public URLs. The exact route-group migration must be validated against middleware matching, imports, metadata, and existing route tests before implementation. Do not create duplicate route definitions or weaken route protection to accommodate the layout change.

### 2.3 Existing dependencies and utilities to reuse

The current project already has Tailwind CSS v4, TypeScript path aliasing, `cn` utilities and class-variance support, and lucide-react. Reuse installed dependencies where suitable. Before adding any package, inspect `package.json` and the lockfile on the implementation branch.

Use shadcn/ui's current Tailwind CSS v4-compatible initialization/configuration. Add only primitives required by the next approved phase. Likely primitives include Button, Input, Label, Card, Badge, Table, Dialog, AlertDialog, Sheet, DropdownMenu, Separator, Skeleton, Tooltip, Progress, Tabs, ScrollArea, and Sonner/toast support. This is a candidate set, not an instruction to install every primitive up front.

## 3. Delivery strategy and PR boundaries

The work is divided into small PRs with explicit dependencies. Each implementation PR should:

1. Start from the latest `main` using a dedicated feature branch.
2. Re-read the blueprint and this plan sections relevant to the PR.
3. Re-check the live code and existing tests before editing.
4. Keep the diff focused on the stated deliverables.
5. Include or update tests for changed behaviour.
6. Run the applicable quality gates and attach before/after screenshots for visual changes.
7. Document any deviation and obtain approval before changing a blueprint decision.
8. Be reviewed and merged before dependent phases begin, unless the PR is deliberately independent and the dependency is documented.

Suggested PR sequence:

| Sequence | Suggested PR title | Depends on |
|---|---|---|
| PR 1 | `chore(ui): establish shadcn foundation and design tokens` | This plan approved |
| PR 2 | `refactor(ui): separate auth, app and workspace layouts` | PR 1 |
| PR 3 | `feat(ui): implement responsive application navigation` | PR 2 |
| PR 4 | `feat(ui): redesign dashboard` | PRs 1–3 |
| PR 5 | `feat(ui): redesign member roster and CSV import` | PRs 1–3 |
| PR 6 | `feat(ui): redesign attendance upload flow` | PRs 1–3 |
| PR 7 | `feat(ui): redesign attendance history` | PRs 1–3 |
| PR 8 | `feat(ui): redesign session report and success page` | PRs 1–3 |
| PR 9 | `feat(ui): rebuild responsive OCR review workspace` | PRs 1–3; may be split into smaller workspace PRs |
| PR 10 | `test(ui): complete accessibility and visual regression coverage` | All page/workspace PRs |

The OCR workspace is the most complex change. Split PR 9 into smaller PRs if the resulting diff cannot be reviewed safely: workspace component extraction and desktop presentation first; responsive tablet/mobile navigation and interaction second; final accessibility/regression fixes last. Do not split in a way that leaves the default branch with a broken review/approval journey.

## 4. Phase 0 — Baseline capture and contract inventory

**Purpose:** establish a reliable before-state and identify behavioural invariants before visual implementation begins.

### Deliverables

- Capture screenshots of all seven routes at 375px, 768px, 1024px, and 1440px (include 320px and 200% zoom checks for acceptance).
- Record current navigation destinations and active-route behaviour.
- Inventory authentication states: signed out, signed in, expired session, failed login, sign-out.
- Record upload constraints from the actual validator: supported MIME/extensions, size limit, clipboard/drop behaviour, and failure messages.
- Record OCR lifecycle states and progress semantics.
- Record session deletion behaviour, including row-delete failure, scan cleanup failure, and rollback.
- Record workspace interaction contract: selected row, cell editing, classification, assignment, verify/flag, keyboard shortcuts, undo/redo, copy/export, and finalization eligibility.
- Record success-page query/export/print behaviour.
- Identify existing unit, integration, and browser test commands from package scripts and CI.

### Expected files

- New planning evidence under `docs/ui-ux/baseline/` only if useful and approved; otherwise attach screenshots and a concise inventory to the relevant PR descriptions.
- No application source changes.

### Validation

- Confirm every route loads in its current supported state.
- Confirm screenshot capture does not alter data or trigger destructive operations.
- Run the existing test, lint, typecheck and build commands to establish baseline status.

### Completion criteria

- All routes and key workflows have a documented baseline.
- Existing failures are recorded separately from regressions introduced by the revamp.
- Keyboard and approval invariants are written down before workspace refactoring.
- No implementation begins with an unresolved question that affects architecture or data behaviour.

## 5. Phase 1 — shadcn foundation and design tokens

**Purpose:** establish a consistent, accessible component foundation without migrating application pages yet.

### Deliverables

**Configuration**
- Add and validate `components.json` for the existing source directory, TypeScript alias and Tailwind CSS v4 configuration.
- Establish the project-owned component location, expected to be `src/components/ui/`.
- Confirm the installed shadcn CLI/component conventions are compatible with the current package versions.
- Add only the primitives required for the shell and first page PRs.

**Design tokens**
- Consolidate the existing semantic variables in `src/app/globals.css`.
- Define dark-theme values for background, foreground, card, popover, primary, secondary, muted, accent, destructive, border, input and ring.
- Define consistent radius, typography, spacing and surface conventions.
- Define status tokens for pending, in-review/refining, approved, flagged, error and processing.
- Define hover, active, selected, disabled, focus-visible and loading treatments.
- Preserve the restrained neutral primary treatment; do not add a new brand colour.
- Keep dark mode as the only exposed theme. Remove dependence on an implicit user theme preference if it conflicts with the fixed dark product decision.

**Reusable primitives**
- Add foundational Button, Input, Label, Card, Badge and Separator components.
- Add Dialog/AlertDialog, Sheet, DropdownMenu, Tooltip, Skeleton, Progress, Table and Tabs only when required by a page phase.
- Add a consistent toast/notification primitive if the current project has no suitable implementation; select one library only after dependency review.
- Document component variants and examples in a concise UI component guide.

### Expected files

- `components.json`
- `src/app/globals.css`
- `src/components/ui/*`
- `src/lib/utils.ts` only if a concrete compatibility issue requires a change
- `package.json` and lockfile only for reviewed, necessary dependencies
- `docs/ui/components.md` (or an equivalent existing documentation location)

### Functional requirements

- Shared primitives expose typed props and semantic variants.
- Generic primitives contain no Supabase, OCR, session, or attendance business logic.
- Interactive primitives support disabled and focus-visible states.
- Dialog and Sheet primitives provide correct focus management and keyboard dismissal.
- Toasts are for non-blocking feedback; consequential actions use confirmation dialogs.

### Testing and validation

- Typecheck and lint all new primitives.
- Add component tests for variants, disabled states, accessible names, keyboard operation and dialog focus behaviour where practical.
- Verify tokens render consistently in the browser at the target breakpoints.
- Verify contrast for text, controls, borders and focus indicators against WCAG 2.2 AA requirements.
- Run `npm ci`, `npm test`, `npm run lint`, `npm run typecheck`, and `npm run build` (using the repository's actual scripts; do not invent missing scripts).

### Completion criteria

- shadcn configuration works with the current Tailwind v4 setup.
- Shared primitives are documented and tested.
- No application route has been visually migrated in this foundation PR.
- No unrelated dependency upgrades or functional changes are included.

## 6. Phase 2 — Application shells and navigation

**Purpose:** correct the global layout boundary before redesigning individual routes.

### Deliverables

**Shell separation**
- Make the root layout responsible for document metadata, font, global styles and the document body only.
- Introduce an authenticated application layout for Dashboard, Members, New Attendance and History.
- Keep Login outside the authenticated sidebar shell.
- Give the OCR workspace a dedicated full-screen shell without the global sidebar.
- Keep the success/report route within the appropriate authenticated context, but do not assume it needs the same editing-canvas layout.
- Preserve middleware and Supabase auth protection. Layout separation is not a substitute for server-side/request-boundary route protection.

**Navigation**
- Build a responsive navigation component using shadcn primitives.
- Desktop: fixed-width or collapsible sidebar with readable labels, clear active state and account/sign-out area.
- Mobile: Sheet-based navigation, with all four primary destinations and account/sign-out reachable.
- Active matching must handle nested session routes correctly.
- Remove static Recent Workspaces placeholders.
- Do not invent account identity or profile controls when auth profile data is unavailable.
- Provide a clear contextual route back to History from the workspace.

### Expected files

- `src/app/layout.tsx`
- Route-group layouts/pages as selected after route-migration validation
- `src/components/Sidebar.tsx` (replace, split or retire)
- `src/components/navigation/*`
- `middleware.ts` only if route matchers require a path-preserving adjustment; any change must retain protection semantics.

### Functional requirements

- Signed-out users cannot access protected application routes.
- Successful login navigates to the authenticated application.
- Sign-out clears the session and returns to login.
- Expired sessions are handled without rendering protected data as if authenticated.
- Login does not render the application sidebar.
- Workspace does not render the application sidebar or inherit its constrained scrolling.
- Navigation links work at desktop and mobile widths and expose the current route accessibly.

### Testing and validation

- Test login success/failure, sign-out, expired session and protected-route redirects.
- Test direct navigation and refresh on all seven routes.
- Test active states for `/sessions/[id]` and `/sessions/[id]/success`.
- Test mobile Sheet open/close, focus return and keyboard operation.
- Confirm no route is accidentally made public by route-group changes.
- Capture screenshots for login, standard shell and workspace shell at desktop and mobile sizes.

### Completion criteria

- Three shell contexts behave as intended: auth, standard app and workspace.
- Existing public URLs remain unchanged.
- Auth and route protection regression tests pass.
- Placeholder navigation content is removed.
- No page-specific redesign is bundled into the shell PR.

## 7. Phase 3 — Standard application pages

Each page should be delivered in its own PR so that visual and functional regressions remain attributable. All pages must use the shared tokens and primitives from Phase 1 and the shell from Phase 2.

### 7.1 Dashboard — `/`

**Deliverables**
- Page heading and concise description.
- Verified summary cards only: member count, attendance record count and session count, provided the queries succeed and the labels accurately describe their source.
- Remove Smart Match Accuracy and Data Quality Index because their definitions and reliable persisted sources are not established.
- Recent sessions list with event name, status and date, linked to the correct session route.
- Quick actions for New Attendance and Members.
- Loading skeletons, empty state, query error state and retry where appropriate.

**Expected files**
- `src/app/page.tsx`
- `src/components/dashboard/*`

**Behaviour and validation**
- Counts must come from the existing Supabase queries; do not hardcode or infer values.
- Query errors must not be rendered as valid zero counts.
- Recent sessions must use actual returned records and valid destinations.
- Test loading, success, empty and error states, including partial query failures.
- Test long event names and small viewport wrapping.

**Completion criteria**
- All displayed metrics are traceable to real data.
- Unsupported analytics are absent.
- Recent-session navigation and quick actions work.
- No data or query contract has changed.

### 7.2 Members — `/members`

**Deliverables**
- Page header with roster count and Import CSV as the primary available action.
- Search input with clear action and visible result count.
- Semantic roster table with Name, Department and Email (render only fields that exist and are useful).
- CSV import dialog/Sheet with file selection, parse/validation feedback, duplicate/invalid counts, import progress and result summary.
- Loading, failed-load/retry, no-members and no-search-results states.
- Remove/hide Add Member, Edit and Delete controls. Do not implement CRUD.

**Expected files**
- `src/app/members/page.tsx`
- `src/components/members/*`
- Existing CSV services/types may be reused; do not change parsing semantics as part of visual migration.

**Behaviour and validation**
- Search must filter the actual loaded roster and be keyboard accessible.
- CSV import must continue to use the existing parser/sanitization and persistence path.
- Display accurate imported, duplicate, invalid and rejected row counts based on actual parser/import results.
- Do not claim rows were imported until the persistence operation succeeds.
- Test malformed files, empty files, duplicate entries, invalid email handling, failed database insert and large rosters.
- Validate responsive table behaviour: full table on desktop; deliberate stacked cards or accessible horizontal overflow on mobile.

**Completion criteria**
- Search and CSV import remain functional.
- No non-functional member CRUD actions are visible.
- Existing CSV and RLS/data ownership contracts remain unchanged.
- All import outcomes are understandable and actionable.

### 7.3 New attendance — `/attendance/new`

**Deliverables**
- Page header: “New attendance session” and concise instruction.
- Optional event/session name field if supported by the existing creation contract.
- Accessible upload dropzone with browse action, accepted formats/size guidance derived from the actual validator, and clipboard-paste hint.
- Image preview with replace/remove action.
- OCR engine readiness as secondary, plain-language status.
- Processing panel with named stage and progress information.
- Inline errors for invalid file, roster loading/failure, empty OCR output, upload failure and session creation failure.
- Responsive single-column mobile flow and a deliberate desktop layout.

**Expected files**
- `src/app/attendance/new/page.tsx`
- `src/components/attendance/*`
- Existing OCR, image compression, storage and session services should remain the source of behaviour.

**Behaviour and validation**
- File picker, drag/drop and clipboard paste must all work; drag/drop cannot be the only method.
- Accepted formats and size limit must match the validator, not a newly invented UI rule.
- OCR continues in the browser using existing local assets.
- Privacy copy must accurately state that OCR runs locally in the browser and the compressed source scan is uploaded to the configured private Supabase Storage bucket when a session is created.
- Prevent duplicate submission while processing.
- Preserve the existing sequence and error handling for OCR, matching, scan upload and session persistence.
- Test valid/invalid formats, size boundaries, paste, drop, OCR readiness failure, no-text result, roster query failure, storage failure and session insert failure.

**Completion criteria**
- Existing upload-to-session workflow remains intact.
- All input methods are usable with keyboard and touch.
- Progress and errors are truthful and understandable.
- No OCR, matching, storage or persistence contract is changed.

### 7.4 Attendance history — `/attendance/history`

**Deliverables**
- Page header, concise description and New Attendance action.
- Search by event/session name with clear action.
- Session cards or compact table selected based on actual metadata density; use one consistent pattern.
- Each record displays event name, date, status and count only when the count is accurate and available.
- Contextual open/resume action.
- Delete control with AlertDialog confirmation and clear consequences.
- Loading skeleton, query error/retry, first-use empty state and no-results state.
- Remove the current inert Filter button. Do not add status/date filters.

**Expected files**
- `src/app/attendance/history/page.tsx`
- `src/components/history/*`
- Existing session deletion service (including scan cleanup/rollback behaviour) remains authoritative.

**Behaviour and validation**
- Search filters real sessions and has an explicit no-results state.
- Delete requires confirmation and prevents accidental repeated submission.
- A failed database deletion restores the UI state and reports failure.
- If the database row is deleted but scan cleanup fails, communicate the partial cleanup accurately.
- Test search, route navigation, deletion cancel/confirm, repeated click, database failure, scan cleanup failure and empty/error states.
- Validate mobile action reachability and long event names.

**Completion criteria**
- Search is the only filter mechanism.
- Session deletion preserves existing service semantics.
- No destructive action occurs without confirmation.
- Loading, error, empty and no-results states are distinct.

### 7.5 Success/report — `/sessions/[id]/success`

**Deliverables**
- Compact “Attendance approved” heading shown only after the session is fetched and its approved status is confirmed.
- Event name and date.
- Summary values derived from persisted session data, with clear definitions; omit any metric whose source or meaning is uncertain.
- Primary Download CSV action.
- Secondary Print report action using the browser print dialog; do not describe it as generating a downloadable PDF.
- Return to History and open approved session actions only where supported.
- Final table preview with semantic headers and responsive overflow.
- Loading, query failure, not-found/unauthorized, and empty-result states.
- Remove Google Sheets sync action.

**Expected files**
- `src/app/sessions/[id]/success/page.tsx`
- `src/components/session-report/*`
- Existing safe CSV export utility must be reused.

**Behaviour and validation**
- A query error must never be treated as an empty successful result.
- Do not render an approval success state before a persisted approved session is verified.
- CSV export must preserve existing formula-injection protection.
- Print action must accurately invoke browser printing and provide print-friendly layout rules.
- Test approved session, pending/unapproved session, missing session, query failure, empty persisted rows, CSV output and print media.
- Verify no unsupported Sheets or PDF claim remains.

**Completion criteria**
- Success is based on persisted approved data.
- CSV download works and remains safe.
- Print wording matches actual browser behaviour.
- No placeholder integration or unsupported metric remains.

## 8. Phase 4 — OCR review workspace

**Priority:** highest. This is the application's most complex and consequential workflow. The visual refactor must be incremental and behaviour-preserving.

### 8.1 Workspace architecture

Refactor the current page into domain components under `src/components/session-workspace/`. The route page should coordinate data loading and domain state; presentational components should receive explicit typed props and callbacks.

Candidate components:
- `WorkspaceHeader`: session title/status, back navigation and primary/secondary actions.
- `ReviewProgress`: reviewed, unresolved and flagged counts derived from existing review state.
- `SourceDocumentPanel`: source scan, zoom controls, loading/error state and selected-row overlay.
- `EditableAttendanceTable`: semantic table/spreadsheet surface, row and cell focus, row classification and editing.
- `RowInspector`: selected-row details, member assignment, confidence and row actions.
- `WorkspaceMobileNavigation`: Source / Data / Row details active-surface switcher.
- `FinalizeApprovalDialog`: confirmation before the existing final approval operation.
- Shared empty/error/loading states as needed.

Do not extract every element into a separate component. Component boundaries should reflect distinct responsibility, state ownership or responsive behaviour.

### 8.2 Header and action hierarchy

**Deliverables**
- Back to History or stable breadcrumb.
- Event/session name and review status.
- Undo and redo with accurate disabled state and shortcut hints.
- Export CSV and Copy table in a secondary action group.
- Review progress with counts and explanation of unresolved rows.
- Finalize & approve as the single dominant action.
- Finalization disabled whenever the existing approval predicate says the session is not eligible.
- Confirmation dialog that explains the save/approval consequence.

**Behaviour**
- Existing `canFinalize` and approval service/database contract remain authoritative.
- UI disabled state is a usability layer, not a replacement for server/database enforcement.
- Do not introduce a new approval predicate in a component.
- Keep keyboard shortcut behaviour and avoid intercepting keystrokes while typing in editable fields.

**Tests**
- Undo/redo disabled/enabled state and shortcut dispatch.
- Export and copy actions.
- Progress count consistency.
- Finalize disabled for unresolved/flagged/ineligible states according to the existing contract.
- Confirmation cancel and confirm paths.
- Approval failure and successful navigation.

### 8.3 Source document panel

**Deliverables**
- Labelled source scan viewer.
- Accessible zoom in, zoom out and reset controls.
- Selected-row highlight/overlay tied to OCR bounding boxes where available.
- Loading, missing image, signed-URL failure and retry/return states.
- Independent panel scrolling on desktop.
- Tablet/mobile access through the single-active-pane navigation.

**Behaviour**
- Continue using existing signed URL and private Storage access paths.
- Preserve image coordinate mapping and row-to-bounding-box association.
- Do not expose raw private object keys or weaken storage privacy.
- Missing scan data must not block unrelated table review unless the current domain contract requires it.

**Tests**
- Successful image load, loading state, unavailable image, signed URL error and large scan.
- Zoom limits and reset.
- Selected row changes the matching overlay without losing table focus.
- Responsive source view remains usable on narrow screens.

### 8.4 Editable attendance table

**Deliverables**
- Editable table with clear headers, row numbers and data/header distinction.
- Selected row and focused cell states.
- Approved, flagged and unresolved labels that do not rely on colour alone.
- Sticky headers only where they do not obscure focused content.
- Visible horizontal overflow affordance for wide OCR tables.
- Preserve row editing, row classification, keyboard navigation and undo/redo.
- Avoid a card-per-cell mobile transformation.

**Behaviour**
- Keep the existing row/cell data model and edit semantics.
- Keep selected-row state synchronised with source overlay and row inspector.
- Maintain stable focus when rows are edited, classified, added/removed or the inspector changes.
- Spreadsheet copy/export must continue to use safe output handling; clipboard TSV must not permit spreadsheet formula execution through untrusted values.

**Tests**
- Cell edit commit/cancel, row selection, row classification and member assignment integration.
- Keyboard navigation across rows/columns.
- Undo/redo of supported edit operations.
- Long/wide tables, empty cells, long names and large row counts.
- CSV and clipboard safety for values beginning with formula-significant characters.
- Semantic table headers and screen-reader labelling.

### 8.5 Row inspector

**Deliverables**
- Selected row summary.
- Member assignment control using the existing roster and matching contract.
- Numeric OCR confidence and structural confidence with explanatory labels where available.
- Semantic region/explanation only when supplied by the existing analysis.
- Verify & Next and Flag for Review actions.
- Existing row operations only; no invented actions.

**Behaviour**
- Confidence values must be sourced from actual analysis output and not presented as probability if the underlying value has another meaning.
- Verify/flag must preserve existing row status transitions and history behaviour.
- Inspector opening/closing must not steal or lose the user's selected row unexpectedly.
- Desktop: right-side inspector. Tablet/mobile: Sheet/drawer or dedicated pane.

**Tests**
- Member assignment, verify, next-row selection and flagging.
- Missing confidence/semantic metadata.
- Inspector open/close and focus restoration.
- Keyboard and touch operation.

### 8.6 Responsive workspace — full review and approval on mobile

**Desktop (1024px+, wide desktop 1440px+)**
- Three panes: source document, data table and row inspector.
- Adjustable or proportionally sized panes.
- Stable workspace toolbar and independently controlled pane scrolling.

**Tablet (640px–1023px)**
- Two-pane default: table plus inspector.
- Source document accessed through a Sheet/tab or explicit source/table toggle.
- Avoid squeezed three-column layout.

**Mobile (below 640px)**
- One active work surface at a time: Source, Data or Row details.
- Keep review progress and finalization status accessible.
- Provide visible touch controls for every critical keyboard action.
- Preserve the ability to edit, classify, assign, verify, flag, undo/redo where supported, export and complete approval.
- Ensure the finalization confirmation and result are usable without desktop-only controls.

**Tests**
- Complete a representative review and approval journey at 320px, 375px and 640px.
- Confirm no page-level horizontal overflow; intentional table scrolling must be visibly discoverable.
- Verify focus restoration when switching panes.
- Verify touch targets around 44×44 CSS pixels where practical.
- Test mobile keyboard behaviour and on-screen keyboard viewport changes.
- Confirm no action is hidden behind hover-only interaction.

### 8.7 Workspace completion criteria

- Existing OCR review data and business rules are unchanged.
- Source overlay, selected row, table and inspector remain synchronised.
- Keyboard shortcuts, editing, undo/redo, export and approval work.
- Full review and approval can be completed on mobile.
- No finalization bypass is introduced.
- Loading, missing-image, error, unresolved and success states are covered.
- Workspace-specific browser tests pass at mobile, tablet and desktop sizes.

## 9. Phase 5 — Accessibility, visual consistency and regression hardening

**Purpose:** validate the whole application after all page migrations.

### Deliverables

- Keyboard-only walkthrough of every primary user journey.
- Screen-reader checks for navigation, forms, dialogs, tables, OCR progress and action feedback.
- WCAG 2.2 AA contrast checks for text, controls, boundaries and focus indicators.
- Reduced-motion support using `prefers-reduced-motion`.
- Persistent form labels, input autocomplete and associated error messages.
- Dialog focus trap, predictable dismissal and focus return.
- Accessible names/tooltips for icon-only controls.
- `aria-live`/status announcements for OCR stages, import result, deletion and approval; avoid announcing every progress tick.
- Responsive screenshot regression for all seven routes.
- Print stylesheet and report output review.
- Browser zoom to 200% on standard pages and workspace.

### Viewport matrix

| Viewport | Purpose |
|---|---|
| 320px | Narrow mobile / overflow floor |
| 375px | Common mobile |
| 640px | Mobile/tablet boundary |
| 768px | Tablet |
| 1024px | Desktop boundary |
| 1280px | Standard desktop |
| 1440px | Wide desktop / three-pane workspace |

### Testing and validation

- Run all unit and integration tests.
- Run typecheck, lint and production build.
- Run browser tests for authentication and each primary flow.
- Compare screenshots to approved references; record intentional changes.
- Test long event/member names, missing optional values, large roster sizes, large row counts and wide OCR tables.
- Verify reduced-motion mode and keyboard focus visibility.
- Review console errors, failed network requests and hydration warnings.

### Completion criteria

- All seven routes meet responsive and accessibility requirements.
- No visible control falsely promises unavailable functionality.
- No page-level horizontal overflow at 320px except deliberate, labelled data-table scrolling.
- Keyboard-only primary journeys pass.
- No regressions in authentication, OCR, matching, persistence, RLS, deletion, export or approval.
- CI and relevant browser tests pass.

## 10. Cross-phase quality gates

Every implementation PR must include a checklist in its description:

### Required checks
- [ ] `npm ci`
- [ ] `npm test`
- [ ] `npm run lint`
- [ ] `npm run typecheck`
- [ ] `npm run build`
- [ ] Relevant Playwright/browser tests, where configured
- [ ] Manual route and responsive verification for changed screens
- [ ] Before/after screenshots for visual changes
- [ ] Keyboard and focus review for new interactive controls
- [ ] No new TypeScript `any` in UI props
- [ ] No unrelated dependency upgrades
- [ ] No database, RLS, auth-policy, OCR, matching or approval contract changes
- [ ] No placeholder metrics or non-functional controls
- [ ] Documentation updated where component conventions or decisions changed

If a script does not exist in `package.json`, do not report it as passed. Record the missing script and propose the smallest justified addition in a separate testing-scoped change.

### Functional regression matrix

| Workflow | Required coverage |
|---|---|
| Authentication | Login success/failure, expired session, sign-out, protected redirects |
| Dashboard | Real counts, recent session navigation, loading/error/empty |
| Members | Search, CSV parse/import, duplicate and invalid rows, persistence failure |
| Upload | File picker, drop, paste, validation, OCR progress, no text, storage/session failure |
| History | Search, open session, delete confirmation, delete failure, partial scan cleanup |
| Workspace | Image load, row focus, cell edit, classification, assignment, verify/flag, undo/redo, copy/export, approval gate |
| Success | Persisted approved state, query error, CSV safety, print action |

## 11. Risks and safeguards

| Risk | Safeguard |
|---|---|
| Workspace behaviour regresses during component extraction | Refactor incrementally; preserve existing services and state transitions; add browser coverage before changing layout. |
| Route-group migration weakens auth protection | Verify middleware matchers and direct-route access; test signed-out refresh and navigation. |
| shadcn configuration conflicts with Tailwind v4 | Use current v4-compatible configuration and existing aliases; validate foundation PR before migrating pages. |
| Mobile workspace becomes a reduced product | Acceptance requires a full end-to-end mobile review and approval journey. |
| UI implies unsupported functionality | Remove inert CRUD, filter, Sheets, fake analytics and inaccurate PDF language. |
| OCR privacy is misrepresented | Explain local browser OCR and subsequent private Storage upload accurately. |
| CSV/clipboard export becomes unsafe | Reuse safe CSV utility and test formula neutralisation for clipboard output too. |
| Query failures look like empty/success states | Model loading, error, not-found/unauthorized and success separately. |
| Scope expands into backend redesign | Raise a separate proposal and PR; do not bundle backend/schema/auth changes into visual PRs. |
| Visual changes make status inaccessible | Pair colour with text/icon and test contrast/focus. |

## 12. Definition of done for the complete revamp

The revamp is complete only when:

1. Every existing route has the approved visual treatment and responsive behaviour.
2. Auth, standard application and OCR workspace shells are separated correctly.
3. shadcn/ui primitives, design tokens and project-owned domain components follow one documented convention.
4. Dark mode is the only exposed theme and the neutral brand treatment is retained.
5. Members support roster search and CSV import without misleading CRUD controls.
6. History supports search without an inert filter affordance.
7. Dashboard and report pages display only trustworthy, correctly sourced information.
8. The success page removes Google Sheets and accurately labels browser printing.
9. The OCR workspace preserves all existing supported review behaviour and supports full review/approval on mobile.
10. Loading, empty, error, success, disabled, processing and destructive states are covered.
11. Keyboard, screen-reader, focus, contrast, reduced-motion, zoom and responsive checks pass.
12. Functional tests, typecheck, lint, build and relevant browser tests pass.
13. No regression is introduced to authentication, OCR, matching, Supabase persistence, RLS, session deletion, CSV safety or approval.
14. Final screenshots, component conventions and any approved deviations are recorded.

## 13. Change-control rule

This plan intentionally implements the decisions confirmed on 2026-12-14. If implementation reveals that a decision conflicts with current product behaviour or a technical constraint, the responsible PR must:

1. Describe the conflict and provide code/test evidence.
2. Explain the user and maintenance impact of each viable option.
3. Ask for a decision before implementing a different product behaviour.
4. Update this plan and, if the visual/product direction changes, the blueprint.
5. Keep unrelated work out of the PR.

Do not silently reinterpret an approved decision to make implementation easier.

---

**Planning note:** This roadmap is based on the merged UI/UX blueprint and a targeted inspection of the current application routes, layout, navigation, global styles, package setup, OCR workspace services, member CSV flow, history deletion, and success/report behaviour. Every implementation PR must re-check the current `main` branch because the live source may evolve after this plan is merged.
