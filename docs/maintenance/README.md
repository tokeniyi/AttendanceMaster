# AttendanceMaster maintenance reviews

Repository: `tokeniyi/AttendanceMaster`  
Default branch: `main`

This index links dated maintenance reviews. Reports preserve historical findings and distinguish new findings from risks already tracked in the project backlog.

## Reports

| Date (Africa/Lagos) | Reviewed commit | Summary |
|---|---|---|
| [2026-11-30](reports/2026-11-30.md) | `291d4661293bab5687866d91f0c07d3ac67f89e4` | Security review of the PR-review workflow, attendance approval contract, spreadsheet exports, OCR error handling, session report loading, and deployment/storage policy documentation |

## Review rules

- Record the exact `main` commit reviewed and the evidence supporting each finding.
- Re-check open issues and pull requests before proposing work; avoid duplicate or conflicting changes.
- Do not push to `main`, merge PRs, weaken branch protection, or modify production data or secrets.
- Make application fixes only in a real editable workspace with relevant regression tests and checks executed.
- Preserve historical reports. Update this index when a new dated report is added.
