# AttendanceMaster maintenance reviews

Repository: `tokeniyi/AttendanceMaster`  
Default branch: `main`

This index links dated maintenance reviews. Reports preserve historical findings and distinguish new findings from risks already tracked in the project backlog.

## Reports

| Date (Africa/Lagos) | Reviewed commit | Summary |
|---|---|---|
| [2026-12-03](reports/2026-12-03.md) | `c0c770655968d9444ea2d9dfc60c6c5c67ce6e1a` | No new application defects; revalidated 14 outstanding findings. Updated Next.js remediation target to at least 15.5.29 based on November advisory; reviewed successful Test workflow |
| [2026-12-02](reports/2026-12-02.md) | `0c30658357b7df87c41449059af1b32aedb4091b` | Revalidated prior security and reliability findings; fresh upstream advisory check found an additional critical Next.js image-optimization RCE overlap (deployment conditions need verification) |
| [2026-12-01](reports/2026-12-01.md) | `985d4bbb2b0203fc51fd3c28cc739e9e92f44a89` | Critical Next.js App Router security advisories; revalidated approval, AI-review, export, OCR, and storage issues; identified upload cleanup, auto-approval scope, documentation drift, and dashboard accuracy/error-state concerns |
| [2026-11-30](reports/2026-11-30.md) | `291d4661293bab5687866d91f0c07d3ac67f89e4` | Security review of the PR-review workflow, attendance approval contract, spreadsheet exports, OCR error handling, session report loading, and deployment/storage policy documentation |

## Review rules

- Record the exact `main` commit reviewed and the evidence supporting each finding.
- Re-check open issues and pull requests before proposing work; avoid duplicate or conflicting changes.
- Do not push to `main`, merge PRs, weaken branch protection, or modify production data or secrets.
- Make application fixes only in a real editable workspace with relevant regression tests and checks executed.
- Preserve historical reports. Update this index when a new dated report is added.
