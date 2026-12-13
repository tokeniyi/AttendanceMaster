# AttendanceMaster UI/UX Revamp Blueprint

- **Status:** Proposed — review before implementation
- **Prepared:** 2026-12-13 (Africa/Lagos)
- **Repository:** `tokeniyi/AttendanceMaster`
- **Target stack:** Next.js App Router, React 19, TypeScript, Tailwind CSS v4, shadcn/ui
- **Implementation constraint:** This document is a planning artifact. No application UI, behaviour, dependencies, or styles are changed by this phase.

## 1. Purpose and scope

This blueprint defines one coherent redesign for AttendanceMaster rather than a sequence of unrelated page-level restyles. It records the current interface, user journeys, design direction, component architecture, page-level layouts, responsive behaviour, accessibility requirements, migration sequence, and acceptance criteria.

The revamp is a presentation and interaction-layer project. It must preserve the current business rules and data-processing contracts unless a separate, reviewed product/engineering change explicitly authorizes a behaviour change.

### In scope

- Application shell, navigation, page hierarchy, visual language, typography, spacing, colour and interaction states.
- Adoption of shadcn/ui as the shared component foundation, with project-owned wrappers and domain components.
- Responsive layouts for dashboard, member roster, upload flow, session history, OCR review workspace, success/report page, and sign-in.
- Consistent loading, empty, error, confirmation, disabled, success, and destructive-action patterns.
- Accessibility, keyboard interaction, and usability validation.
- Documentation and staged implementation/testing plan.

### Out of scope for this phase

- Rewriting OCR, image segmentation, matching, approval, persistence, Supabase policies, or authentication architecture.
- Adding new product features such as member CRUD, settings, Google Sheets integration, or PDF generation. Existing visible controls that are not implemented must be identified and handled honestly, not made to look functional.
- Changing database schema, API contracts, route semantics, or attendance approval rules.
- Installing shadcn/ui or changing application files before this blueprint is reviewed.

## 2. Current application audit

### 2.1 Technology and UI foundation

The current repository uses Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4, Supabase, Tesseract.js, Fuse.js, Framer Motion, and lucide-react. The current package already includes `class-variance-authority`, `clsx`, and `tailwind-merge`; it does not currently declare the Radix UI primitives used by most shadcn/ui components. The project has an existing `cn` utility and CSS theme tokens in `src/app/globals.css`.

The global stylesheet defines semantic colour variables for background, foreground, card, popover, primary, secondary, muted, accent, destructive, border, input, and ring. Both light and dark token sets exist, but the root layout hard-codes the `dark` class on `<html>`, so the actual application is dark-only at present. Tailwind CSS v4 is in use; shadcn setup must follow its current Tailwind v4 installation path rather than copying a Tailwind v3 configuration.

There is no current shadcn `components.json` configuration or established shadcn component directory visible in the reviewed application. The revamp should create that foundation deliberately and document component ownership.

### 2.2 Route and page inventory

| Route | Current responsibility | Main interface elements | Revamp priority |
|---|---|---|---|
| `/login` | Supabase email/password sign-in | Centered form, email/password inputs, inline error, submit state | P2 |
| `/` | Dashboard overview | Summary metrics, recent sessions/workspaces, quick actions | P1 |
| `/members` | Member roster and CSV import | Search, import action, table, row actions | P1 |
| `/attendance/new` | Image upload and OCR session creation | Event name, drag/drop and paste upload, image preview, OCR readiness/progress, errors | P1 |
| `/attendance/history` | Browse and delete prior sessions | Search, filter affordance, session cards, status, delete, retry/empty states | P1 |
| `/sessions/[id]` | Human-in-the-loop OCR review and correction | Source image, editable spreadsheet, row intelligence/actions, undo/redo, export, finalize | P0 |
| `/sessions/[id]/success` | Approved session summary and export | Completion summary, quality metrics, final table, CSV/print actions | P2 |

The authenticated application shell is currently mounted globally by `src/app/layout.tsx`, which wraps every route in `Sidebar`. The sign-in route therefore inherits the global shell even though its page renders a full-screen centered card. The session workspace also renders its own full-screen three-panel shell inside the global layout. These route-specific shell mismatches need to be resolved in the layout architecture before the visual redesign is implemented.

### 2.3 Current navigation and journeys

The sidebar contains Dashboard, Members, New Attendance, and History, plus a Logout action. It also displays two hard-coded “Recent Workspaces” links using `href="#"`; these are placeholders, not real navigation. Active navigation currently matches exact paths only, so nested routes such as `/sessions/[id]` and `/sessions/[id]/success` do not map to a meaningful active navigation item. The sidebar is a fixed-width 256px column with no documented mobile navigation behaviour.

Primary journey:

1. Sign in at `/login`.
2. Land on Dashboard.
3. Start a new attendance session from a quick action or navigation item.
4. Enter an optional event name, choose/drop/paste a sheet image, and wait for OCR.
5. The browser performs OCR, matches detected names against the member roster, uploads the compressed scan to private Supabase Storage, and creates a pending session.
6. Open `/sessions/[id]`; inspect the source scan, review/edit rows, assign members, approve or flag rows, and use undo/redo.
7. Finalize only when the review gate is satisfied; the approval RPC persists attendance.
8. View the success/report page and download the CSV or return to History.

Supporting journeys:

- Members: browse/search roster → import CSV → review imported members.
- History: search/browse sessions → reopen a session → delete a session with confirmation.
- Dashboard: inspect high-level counts → reopen a recent workspace or start a new session.

### 2.4 Existing strengths to preserve

- The product already has a recognisable dark visual direction and semantic CSS tokens.
- The upload flow supports drag-and-drop, file-picker upload, clipboard paste, image preview, OCR prewarming, and progress feedback.
- The session workspace has a useful three-part mental model: source evidence, editable extracted data, and contextual row controls.
- The workspace already supports keyboard-driven review, undo/redo, row-level verification, confidence information, CSV export, and clipboard copy.
- The history view distinguishes pending, in-review, and approved sessions and has a retry state for failed loading.
- The data pipeline and approval workflow are domain-specific; the redesign should make them easier to understand without obscuring their safeguards.

### 2.5 Current UI/UX issues and risks

The following are audit observations, not a claim that every item is a functional defect.

**Application shell and navigation**
- The global layout renders the sidebar on sign-in and workspace routes, despite those routes having different layout needs.
- The fixed desktop sidebar has no responsive navigation pattern.
- Placeholder “Recent Workspaces” entries are misleading and should be removed or replaced only when real recent-session data is available.
- Exact-path active-state matching misses nested routes.
- Global main content uses a fixed viewport-height scrolling container; nested full-screen workspace layout can create competing scroll regions.

**Visual consistency**
- The interface mixes rounded-md, rounded-xl, rounded-2xl, and rounded-3xl surfaces without a documented hierarchy.
- Typography varies between ordinary readable labels and very small, heavily tracked uppercase labels. In the OCR workspace, several labels are as small as 7–10px and should not be the primary way to convey important information.
- Components use a mixture of semantic theme tokens and hard-coded white/black/hex/opacity values. This makes consistent theming and contrast harder.
- The dashboard includes a fixed “94.2% Smart Match Accuracy” metric. Its source and calculation are not evident in the reviewed page; the redesign must not present it as verified live analytics without a defined metric.
- Some page copy uses internal/marketing language such as “Data Ingestion Hub”, “Organizational Memory”, “AI Reasoning”, and “Main Memory”. Prefer direct task language that helps an operator understand what to do.

**Page-level interaction**
- Members has an Add Member button and row action icons, but no corresponding CRUD flow is implemented in the reviewed page. Do not present these as working controls until the feature exists; hide/remove them or render a clearly disabled, explained state based on product approval.
- Member import uses browser alerts for invalid/duplicate/import outcomes, and the page does not visibly expose a robust loading/error/retry state.
- History displays a Filter control without an implemented filter interaction in the reviewed page. It should either be implemented as part of a separately scoped feature or omitted from the redesigned UI.
- History uses confirmation/alert browser dialogs for destructive and error outcomes; replace these with accessible in-app confirmation and toast/alert patterns.
- Upload uses browser alerts for roster readiness, empty OCR results, and failures. Replace them with contextual inline feedback while preserving the same validation and error conditions.
- The upload page's long explanatory hero and card layout should prioritise the upload task and make readiness, supported formats/limits, privacy/storage messaging, and processing progress easy to scan.
- Success page includes “Sync to Google Sheets” with an alert placeholder. It must not appear as an available integration until implemented. “Generate PDF Report” currently calls print; its label should accurately describe the actual action or the capability should be separately implemented.
- The success page’s report hierarchy and actions need clearer distinction between primary export, secondary actions, and return navigation.

**OCR review workspace**
- The workspace is highly functional but visually dense, with tiny uppercase labels and many controls competing for attention.
- The three panes are fixed/proportional desktop assumptions; the 36% source pane, flexible table, and fixed 260px control pane will not work well on narrow screens.
- The workspace has its own dark palette and full-screen layout, while the rest of the app uses shared semantic tokens. This creates a visually separate product inside the product.
- Toolbar actions, row status, confidence, semantic region, and row assignment need clearer grouping and progressive disclosure.
- The source image, spreadsheet, and row inspector need independent but predictable scroll behaviour. Focus movement should keep the selected row and corresponding source region visible without unexpected page-level scrolling.
- The row editor must retain keyboard support, focus visibility, accessible names, undo/redo, and non-destructive editing semantics throughout the redesign.
- Finalization is a consequential action. Its unresolved-row explanation, disabled state, and final confirmation should be explicit and consistent.

**Accessibility and responsive behaviour**
- Icon-only buttons need accessible names and tooltips where appropriate.
- Inputs and labels should have explicit programmatic associations.
- Hover-only row actions are not discoverable by keyboard or touch and need persistent/focus-visible alternatives.
- Tables need semantic headers, keyboard access, readable focus indication, and a mobile strategy.
- Colour cannot be the only signal for match state, row classification, or confidence.
- Reduced-motion preferences should be respected; animations must not be required to understand state.
- Responsive layouts need to be designed, not achieved by merely shrinking desktop widths.

## 3. Proposed design direction

### 3.1 Product identity

**Direction: focused, trustworthy, data-centric operations software.**

AttendanceMaster should feel like a dependable administrative workspace for processing attendance records: calm, precise, efficient, and transparent. It should not look like a generic AI landing page or a flashy analytics dashboard. The visual system should prioritise legibility, clear task hierarchy, trustworthy status communication, and efficient repeated workflows.

Retain a dark-first identity as the initial default because the existing product is already dark-oriented, but make the semantic token system genuinely theme-capable. Light mode can be introduced as a user-selectable/system-aware option only after contrast and component coverage are validated. The design should not depend on hard-coded dark-only values.

### 3.2 Visual principles

1. **Clarity over decoration:** reduce unnecessary gradients, oversized hero copy, glow effects, and decorative badges.
2. **One primary action per context:** make the next meaningful task visually obvious.
3. **Consistent density:** normal administrative pages use comfortable density; the OCR workspace may use a denser data layout, but text and controls must remain readable.
4. **Semantic status:** pending, in review, approved, flagged, error, and processing states use consistent text labels, icons, and restrained colours.
5. **Evidence and action stay connected:** when reviewing OCR, keep the source scan, extracted row, match decision, and reason for uncertainty understandable together.
6. **Progressive disclosure:** show essential information first; put advanced diagnostics and low-frequency controls in secondary panels or menus.
7. **Honest interface:** never imply that a placeholder action, static metric, or unimplemented integration is operational.

### 3.3 Colour and typography proposal

Use shadcn semantic tokens as the source of truth: `background`, `foreground`, `card`, `popover`, `primary`, `secondary`, `muted`, `accent`, `destructive`, `border`, `input`, and `ring`.

- Neutral charcoal/slate surfaces for the dark theme, with subtle surface elevation rather than multiple unrelated blacks.
- A single restrained brand accent for primary actions and active navigation. Validate the final hue against the current brand identity before implementation; do not choose a new brand colour solely from component defaults.
- Semantic success, warning, destructive, and informational colours for statuses, always paired with labels/icons.
- Use the existing Inter font initially; avoid adding a second typeface without a clear need.
- Establish a type scale: page title, section title, card title, body, secondary/meta, and compact table text. Body and form labels should generally be 14–16px; compact workspace text must remain comfortably readable and zoomable.
- Define spacing, radius, border, shadow, and focus-ring tokens centrally. Avoid arbitrary per-page values.

### 3.4 Layout principles

- Auth pages use an unauthenticated layout without the application sidebar.
- Standard authenticated pages share a responsive application shell with sidebar/header, page title/breadcrumb context, content container, and consistent action placement.
- The OCR workspace uses a dedicated full-viewport workspace shell, not the standard dashboard content wrapper.
- Page content uses a consistent max-width and responsive gutters; data-heavy pages may use the available width.
- Sticky headers/toolbars are used only where they improve long-page navigation and must not cover focused content.

## 4. shadcn/ui component strategy

### 4.1 Integration approach

Use shadcn/ui as a source-owned component foundation, not as a runtime component library. Generated components live in the repository, can be tailored, and should be composed into domain-specific components.

Before implementation:
- Confirm the supported shadcn CLI setup for Tailwind CSS v4 and the current Next.js/React versions.
- Add and review `components.json` with aliases aligned to the existing `@/*` TypeScript path mapping.
- Keep the existing `cn` utility if it already correctly combines `clsx` and `tailwind-merge`; do not create a competing helper.
- Install only the Radix primitives and supporting packages required by selected components. Do not bulk-add every shadcn component.
- Establish `src/components/ui/` for generated primitives, `src/components/layout/` for shell/navigation, and `src/components/domain/` for AttendanceMaster-specific compositions (or document an equally clear existing convention).
- Keep design tokens in `src/app/globals.css`; do not scatter new palette values through components.
- Use lucide-react consistently for icons.

### 4.2 Proposed shadcn primitives

| shadcn/ui primitive | AttendanceMaster usage |
|---|---|
| Button | Primary/secondary/outline/ghost/destructive actions |
| Input, Textarea, Label | Forms, search, event name, editable metadata |
| Card | Dashboard metrics, session summaries, upload surface |
| Badge | Session and row status, semantic classification |
| Table | Member roster, session history where tabular, report data |
| Dialog, AlertDialog | Confirm deletion, finalize confirmation, destructive actions |
| DropdownMenu | Row actions, session actions, account menu |
| Select, Combobox | Member assignment and future roster filters |
| Tabs | Workspace subviews or history scopes only where a real task distinction exists |
| Tooltip | Icon-only controls, keyboard shortcut hints |
| Progress | OCR progress and review completion |
| Skeleton | Page and table loading states |
| Alert | Persistent page-level errors and important notices |
| Sonner/Toast | Non-blocking success and recoverable action feedback |
| Separator, ScrollArea | Layout grouping and controlled workspace panes |
| Sheet | Mobile navigation and mobile workspace inspector |
| Command | Optional searchable member assignment if roster size warrants it |
| Switch | Theme preference only if user-facing theme settings are introduced |
| Calendar/Popover | Only if date filtering is implemented and approved |

The table is a shortlist, not a requirement to install every item. Native semantic HTML remains appropriate for the editable spreadsheet where it offers better control over keyboard and table behaviour.

### 4.3 Domain component layer

Build reusable compositions on top of primitives:

- `AppShell`: authenticated desktop/mobile shell and content frame.
- `AppSidebar` / `MobileNavSheet`: navigation, active route state, sign-out.
- `PageHeader`: title, description, breadcrumbs/context, primary action.
- `StatCard`: label, value, icon, optional comparison only when data is real.
- `StatusBadge`: canonical mapping for session and row states.
- `EmptyState`: title, explanation, optional relevant action.
- `ErrorState`: concise message, retry action, optional support detail.
- `LoadingState` / `TableSkeleton`: consistent loading presentation.
- `SearchField`: labelled search input and clear affordance.
- `ConfirmActionDialog`: destructive or consequential confirmation.
- `FileDropzone`: drag/drop, picker, clipboard affordance, accepted-file guidance, validation feedback.
- `ProcessingProgress`: named OCR stages, progress value, status announcement.
- `SessionCard` / `SessionListItem`: shared session metadata and status.
- `MemberTable`: roster table with responsive strategy and accessible row actions.
- `ReviewToolbar`: undo/redo, export, review progress, finalization.
- `SourceImageViewer`: image zoom/pan and selected-row overlay.
- `ReviewDataTable`: editable OCR rows, row focus, semantic column headers, status.
- `RowInspector`: selected row confidence, explanation, region, assignment, approve/flag controls.
- `ReportSummary`: approved-session summary and quality information.

Domain components should accept typed props and callbacks. They should not own Supabase queries or duplicate business rules simply to render UI. Keep data fetching, OCR, matching, approval, and persistence in their current service/page orchestration until separately refactored.

## 5. Page-by-page proposed layouts

### 5.1 Sign-in — `/login`

**Purpose:** provide a focused, low-friction authentication entry point.

- Use an auth-only layout with no sidebar or authenticated page chrome.
- Center a restrained sign-in panel with AttendanceMaster identity, short explanatory copy, labelled email/password fields, password visibility toggle if approved, primary Sign In button, and inline error region.
- Preserve pending/disabled submit state and prevent duplicate submissions.
- Use accessible form labels, correct autocomplete attributes, clear validation, and visible keyboard focus.
- On narrow screens, use full-width panel with safe horizontal padding; no fixed card height.
- Do not add unimplemented password reset, registration, or social login actions.

### 5.2 Dashboard — `/`

**Purpose:** help the operator understand current activity and move quickly to the next task.

Proposed hierarchy:
1. Page header: “Dashboard”, concise context, prominent “New attendance” action.
2. Summary row: members, attendance records, sessions. Keep only verified values; remove or define the static 94.2% accuracy figure before showing it.
3. Recent sessions section: event name, created/session date where available, status, row count if reliably available, and direct continuation/view action.
4. Quick actions: New attendance and Manage members. Avoid duplicate actions if already in the page header.
5. Helpful first-use empty state when no sessions exist.

Desktop: 3-column stat row, recent sessions as the main column, compact quick-action panel alongside where space permits. Tablet: stats in 2 columns and sections stacked or balanced. Mobile: single-column stats and session list; primary action visible near the top.

### 5.3 Members — `/members`

**Purpose:** manage and inspect the roster used by name matching.

Proposed hierarchy:
1. Page header with “Members”, roster count, and Import CSV as the primary available action.
2. Search field with clear action and visible result count.
3. Roster table: Name, Department, Email, and any additional fields only if present and useful.
4. Explicit loading, failed-load/retry, no-members, and no-search-results states.
5. Import flow with file selection, import progress, parsed/valid/duplicate/invalid counts, success summary, and actionable errors.

Do not show Add Member, Edit, or Delete actions as functional until the product supports those operations end-to-end. If member CRUD is later approved, design it as a separate feature with validation, duplicate handling, confirmation, and persistence.

Desktop: full table with stable column alignment and row actions accessible without hover-only discovery. Tablet: hide or de-emphasise low-priority columns while preserving the member name and key identifiers. Mobile: stacked member cards or a deliberate horizontally scrollable table with clear affordance; do not compress email/name into unreadable columns.

### 5.4 New attendance — `/attendance/new`

**Purpose:** guide the operator through submitting a scan and starting OCR.

Proposed hierarchy:
1. Page header: “New attendance session”, short instruction.
2. Optional event/session name field.
3. Large upload dropzone with browse action, accepted image formats/size guidance sourced from the actual validator, and clipboard paste hint.
4. OCR engine readiness as secondary technical status, explained in plain language.
5. Image preview and replace/remove action once a file is selected.
6. Processing panel showing current named stage, percentage/progress, and clear non-blocking status updates.
7. Contextual inline errors for invalid file, roster loading/failure, empty OCR output, upload failure, and session creation failure.

Keep the privacy statement accurate: OCR is performed locally in the browser, while the compressed source image is uploaded to the configured private Supabase Storage bucket when a session is created. Do not imply the scan is never transmitted.

Desktop: two-column layout may place upload/metadata beside a preview or guidance panel after file selection. Mobile: single-column upload flow with full-width controls and persistent progress visibility. Drag/drop is supplemental; file picker and paste remain available to keyboard/touch users.

### 5.5 Session history — `/attendance/history`

**Purpose:** find, resume, inspect, and remove previous sessions.

Proposed hierarchy:
1. Page header: “Attendance history”, concise description, New session action.
2. Search by event/session name.
3. Status filter only if the filter is implemented and its semantics are defined. Otherwise omit the current inert Filter button.
4. Session list with event name, date, status, record/row count if accurate, and contextual action.
5. Loading skeleton, query error with retry, first-use empty state, and no-results state.
6. Delete action in a menu or clearly labelled control, followed by AlertDialog confirmation. Communicate partial cleanup if a database row is deleted but scan cleanup fails.

Desktop: responsive card grid or compact table; choose one based on actual metadata density and testability. Tablet: two-column cards. Mobile: single-column list cards with primary session action easy to reach.

### 5.6 OCR review workspace — `/sessions/[id]`

**Purpose:** make human review of extracted attendance data accurate, understandable, and efficient. This is the highest-priority redesign because it is the application's most complex and consequential workflow.

Keep the established three information domains but make their hierarchy clearer:

**A. Workspace header / toolbar**
- Back to history (or a stable breadcrumb).
- Event/session name and pending/review status.
- Undo and redo with disabled states and keyboard shortcut hints.
- Export CSV and copy table actions in a secondary action group.
- Review progress with counts and clear explanation of unresolved rows.
- Finalize & approve as the single visually dominant action, disabled until existing review rules are satisfied.
- A confirmation dialog before the final write, explaining what will be saved.

**B. Source document panel**
- Labelled source scan viewer.
- Zoom in/out/reset controls with accessible labels.
- Selected row highlight/overlay tied to OCR bounding boxes.
- Loading, unavailable-image, and signed-URL error states.
- On desktop, resizable or proportionally sized panel with independent scrolling.
- On smaller screens, show as a collapsible tab/Sheet or stacked “Source” view; do not force the image to occupy one-third of a narrow viewport.

**C. Extracted data panel**
- Editable spreadsheet with clear column headers and row numbers.
- Selected row focus state, approved/flagged/unresolved labels, and header/data row distinction.
- Sticky column headers where they do not obscure keyboard focus.
- Horizontal scrolling for genuinely wide source tables, with visible affordance.
- Preserve existing row editing, row classification, keyboard navigation, and undo/redo semantics.
- Do not replace the spreadsheet with a card per cell; the tabular relationship is essential to the task.

**D. Row inspector**
- Selected row summary and member assignment control.
- OCR confidence and structural confidence shown with numeric values and text labels; do not rely on colour alone.
- Explanation/semantic region when available.
- Actions: Verify & Next, Flag for Review, and row operations where they already exist.
- On desktop, a right-side inspector. On tablet/mobile, a Sheet/drawer or dedicated inspector tab with a clear return to the table.

**Responsive workspace behaviour**
- Wide desktop: three panes with adjustable proportions; toolbar remains stable; each pane has controlled scroll.
- Tablet: two-pane default (table + inspector) with source image in a Sheet/tab or a source/table toggle.
- Mobile: single active work surface with explicit Source / Data / Row details switching. Keep global progress and finalization status accessible. Do not render three compressed columns.
- Maintain keyboard shortcuts on desktop, but provide visible touch controls and accessible focus behaviour on touch devices.
- Avoid focus loss when the inspector opens/closes or the selected row changes.

### 5.7 Session success/report — `/sessions/[id]/success`

**Purpose:** confirm that the session was saved and make the resulting data easy to inspect/export.

Proposed hierarchy:
1. Compact success header with clear “Attendance approved” status and event name/date.
2. Summary metrics that are derived from persisted data and have clear definitions (e.g. rows recorded, matched members, manual corrections).
3. Primary Download CSV action.
4. Secondary actions: print report only if it is accurately labelled; return to History; open the approved session if supported.
5. Final table preview with clear row/column structure and responsive overflow handling.
6. Distinct loading, query failure, and empty-result states. Do not show a success state merely because a query returned no rows.

Remove the placeholder Google Sheets sync action until a real integration exists. Reconcile “Generate PDF Report” wording with the current `window.print()` behaviour; do not claim a generated PDF file if the action only opens the browser print dialog.

## 6. Navigation and information architecture

Proposed primary navigation:
- Dashboard
- Members
- New attendance (visually prominent but still part of navigation)
- History

Navigation rules:
- Use route-aware active matching, including nested session routes.
- On desktop, use a collapsible or fixed-width sidebar with clear labels and accessible active state.
- On mobile, use a navigation Sheet or compact bottom navigation only if the four destinations remain legible and reachable; prefer a Sheet when labels and account/logout actions need more room.
- Put account identity (only if available from auth profile) and Sign out in a consistent account area; do not invent a user profile feature.
- Remove static “Recent Workspaces” placeholders. If real recent sessions are later added, populate them from actual session data and make their destination valid.
- Use breadcrumbs/context within the session workspace rather than forcing the global navigation into the editing canvas.

## 7. Design tokens and component conventions

Centralise the design system in CSS variables and component variants.

Define and document:
- Semantic colour tokens for light and dark themes.
- Typography scale and font weights.
- Spacing scale and page gutters.
- Surface radius levels (e.g. compact control, standard card, modal).
- Border and shadow levels.
- Focus ring, hover, active, selected, disabled, and loading states.
- Status tokens for pending, refining/in-review, approved, flagged, error, and processing.
- Responsive breakpoints aligned with Tailwind defaults unless evidence supports a project-specific breakpoint.

Conventions:
- Use semantic shadcn variants rather than custom one-off classes for common controls.
- Prefer `Button`, `Input`, `Label`, `Card`, `Badge`, and other shared primitives over duplicated hand-written controls.
- Keep domain-specific layout and data behaviour outside generic UI primitives.
- Avoid `any` in new UI props; use explicit domain types.
- Avoid duplicating status-to-colour mappings across pages.
- Keep icon-only controls labelled with `aria-label` and tooltip where useful.
- Use `aria-live`/status announcements for asynchronous OCR progress and action feedback where appropriate.
- Use confirmation dialogs for destructive actions and consequential approval; use toast for non-blocking completion feedback.
- Respect `prefers-reduced-motion`; use motion only when it communicates a meaningful state transition.

## 8. Responsive and accessibility requirements

Target breakpoints (initial proposal; validate with real content):
- **Mobile:** below 640px.
- **Tablet:** 640px–1023px.
- **Desktop:** 1024px and above.
- **Wide desktop:** 1440px and above, where the workspace may use all three panes.

Acceptance requirements:
- No page-level horizontal overflow at 320px viewport width, except intentionally horizontally scrollable data tables with clear affordance.
- All primary journeys are usable with keyboard only.
- Visible focus indication on every interactive element.
- Form controls have persistent labels, appropriate input types/autocomplete, and understandable error association.
- Dialogs trap focus appropriately, close predictably, and return focus to the invoking control.
- Touch targets should be approximately 44×44 CSS pixels where practical.
- Status and confidence are communicated with text/icon as well as colour.
- Text contrast meets WCAG 2.2 AA for normal and large text; focus indicators and meaningful UI boundaries are also checked.
- Screen reader announcements cover OCR processing state, import result, deletion result, and approval result without announcing every progress tick excessively.
- Images have meaningful alt text where informative; decorative imagery is hidden from assistive technology.
- Tables use semantic headers and keyboard behaviour is explicitly tested.
- Reduced-motion mode removes non-essential transitions and animations.
- Browser zoom to 200% remains usable on normal pages; workspace remains operable with its responsive pane strategy.

## 9. Implementation sequence

The implementation should be delivered in small, reviewable PRs after this blueprint is approved. Each phase must preserve current data and workflow contracts.

### Phase 0 — Blueprint approval and baseline
- Review this document and resolve open product/design decisions.
- Capture baseline screenshots at mobile, tablet, and desktop sizes for every route.
- Record current route behaviour, keyboard shortcuts, upload constraints, and approval invariants.
- Confirm the current CI checks and establish a visual regression approach.

### Phase 1 — shadcn foundation and tokens
- Configure shadcn/ui for Tailwind CSS v4 and existing TypeScript aliases.
- Add only required primitives and their dependencies.
- Define semantic design tokens, typography, radii, and focus styles.
- Verify both dark and light token sets, even if dark remains the only enabled theme initially.
- Add basic component usage documentation and ensure no business logic is moved into primitives.

### Phase 2 — application shell and navigation
- Separate auth layout, standard authenticated layout, and full-screen workspace layout.
- Implement responsive sidebar/mobile navigation and route-aware active states.
- Remove placeholder navigation content.
- Validate sign-in, sign-out, route transitions, and session workspace layout boundaries.

### Phase 3 — standard pages
- Redesign Dashboard.
- Redesign Members and CSV import feedback.
- Redesign New Attendance upload and processing states.
- Redesign History list, filtering only if functional, and deletion confirmation.
- Redesign Success/Report page.
- Keep each page in a separate PR or a tightly scoped pair of PRs.

### Phase 4 — OCR workspace
- Implement workspace header and action hierarchy.
- Refactor source image viewer, editable data table, and row inspector as independent domain components.
- Add responsive source/data/inspector navigation for tablet/mobile.
- Preserve row editing, selected-row/source-overlay synchronisation, keyboard shortcuts, undo/redo, export, and approval gate.
- Test long/wide tables, large scans, missing images, low-confidence rows, flagged rows, and unresolved rows.

### Phase 5 — accessibility, polish, and regression
- Run keyboard-only and screen-reader checks.
- Validate colour contrast and reduced motion.
- Test 320px, 375px, 640px, 768px, 1024px, 1280px, and 1440px viewports.
- Run automated unit, typecheck, lint, build, and end-to-end tests.
- Compare screenshots against approved design references; fix inconsistent tokens and regressions.

## 10. Testing and acceptance strategy

### Functional regression
- Authentication: login success/failure, expired session handling, sign-out, and protected route redirects.
- Dashboard: real counts, recent session navigation, and empty/error states.
- Members: search, CSV parsing/import, duplicate handling, and import failure feedback.
- Upload: accepted/rejected files, drag/drop, file picker, clipboard paste, OCR readiness, progress, no-text result, storage upload failure, and session creation failure.
- History: search, status display, retry, session navigation, deletion confirmation, rollback on failed deletion, and scan-cleanup partial failure.
- Workspace: source image loading, row focus, cell edits, row classification, member assignment, verify/flag, undo/redo, keyboard shortcuts, export/copy, review progress, disabled finalize, and successful approval.
- Success: persisted result loading, CSV export, print action wording, empty result, and query failure.

### Visual and responsive regression
- Capture each route at mobile, tablet, desktop, and wide desktop.
- Verify page shell consistency and that auth/workspace routes do not inherit the wrong layout.
- Verify no clipped controls, overlapping sticky regions, unusable tables, or inaccessible menus.
- Test long event names, long member names, missing optional fields, large roster sizes, large row counts, and wide OCR tables.
- Test dark theme and light theme tokens if theme switching is enabled.

### Quality gates for each implementation PR
- `npm ci`
- `npm test`
- `npm run lint`
- `npm run typecheck`
- `npm run build`
- Relevant Playwright/browser tests and screenshot review for the changed routes.
- No regression to OCR, matching, session persistence, approval, RLS, or CSV safety.
- No unrelated dependency upgrades or backend changes bundled into UI PRs.

## 11. Open decisions to resolve before implementation

These are intentionally explicit; the blueprint should not silently invent product policy.

1. **Theme:** keep dark mode as the only supported theme for the first release, or expose light/system theme selection? Recommendation: keep dark as default; implement light tokens and only expose switching when fully tested.
2. **Brand accent:** retain the current neutral primary treatment or approve a distinct brand accent? Recommendation: retain the existing restrained neutral base until a brand colour is confirmed.
3. **Member management:** is Add/Edit/Delete member functionality planned? The current page exposes controls without working CRUD. Recommendation: remove/hide these controls in the redesign unless CRUD is separately scoped.
4. **History filtering:** which filters are required (status, date range, event name)? Recommendation: keep search only until filter semantics are agreed.
5. **Session workspace mobile:** should mobile support full review/approval, or be positioned as view/limited-review with desktop recommended for dense editing? Recommendation: preserve core review capability through a single-pane mobile workflow, then validate with real users.
6. **Success page actions:** is Google Sheets integration a committed feature? Should “Generate PDF” mean a true generated file or browser print? Recommendation: remove the unimplemented Sheets action and label print accurately until those features are implemented.
7. **Analytics:** what is the definition and source for Smart Match Accuracy and Data Quality Index? Recommendation: display only metrics with documented formulas and trustworthy persisted inputs.

## 12. Risks and implementation safeguards

- **Functional regression in the workspace:** the UI is coupled to keyboard, focus, scroll, undo/redo, and approval behaviour. Extract presentation components incrementally and preserve tested service contracts.
- **shadcn dependency/config drift:** use the current Tailwind v4 instructions and pin/lock reviewed dependencies; avoid installing unused primitives.
- **Accessibility regressions:** do not rely on visual review alone; include keyboard and assistive-technology checks.
- **Responsive table complexity:** keep a real table for desktop and provide a deliberate single-pane mobile interaction, rather than squeezing all columns.
- **False product claims:** remove or relabel placeholders and static metrics rather than polishing them into more convincing but still inaccurate controls.
- **Scope creep:** no backend/schema/auth/OCR redesign inside UI-only PRs without separate approval.
- **Theme inconsistency:** migrate hard-coded dark/white values to semantic tokens as part of each component's migration, not as an unrelated global sweep.

## 13. Definition of done for the revamp

The revamp is complete when:
- Every current route has an approved, consistent layout and responsive behaviour.
- Auth, standard app, and OCR workspace shells are separated appropriately.
- shadcn/ui primitives and project-owned domain components follow one documented convention.
- The design tokens and component variants are centrally defined and consistently used.
- All existing supported user journeys work without regressions.
- No visible control falsely implies an unavailable feature.
- Loading, empty, error, success, disabled, and destructive states are covered.
- Keyboard, screen-reader, focus, contrast, reduced-motion, and responsive checks pass.
- Functional, type, lint, build, and relevant browser tests pass.
- The final screenshots and design decisions are recorded for future maintenance.

---

**Review note:** This blueprint is based on the repository's current README, package manifest, application routes, layout, sidebar, page components, global stylesheet, and existing maintenance documentation as inspected on 2026-12-13. Existing maintenance documentation contains historical findings and may not describe the latest code accurately; implementation PRs must re-check the live source before changing behaviour.
