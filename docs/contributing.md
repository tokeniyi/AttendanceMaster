# Contributing

This guide describes the standard workflow for contributing changes to AttendanceMaster.

## 1. Choose an Issue

- Review the repository's open Issues.
- Read the description, scope, and acceptance criteria before starting.
- If you are working as part of a team, ask to be assigned the Issue so others know it is being handled.
- Ask for clarification in the Issue if a requirement is unclear.

## 2. Create a feature branch

Start from the latest `main` branch and create a separate branch for the task. Do not make task commits directly on `main`.

Use a descriptive name, for example:

```bash
git switch main
git pull origin main
git switch -c docs/contributor-issue-pr-workflow
```

A branch name should briefly describe the work. Prefixes such as `feat/`, `fix/`, and `docs/` can make the purpose clear.

## 3. Implement and commit

- Make changes that stay within the Issue's scope.
- Run the relevant checks and tests.
- Commit the work with a message that describes the change.

```bash
git add .
git commit -m "docs: add contributor workflow guide"
git push -u origin docs/contributor-issue-pr-workflow
```

## 4. Open a Pull Request

Open a Pull Request from your feature branch into `main`.

The PR description should explain:
- What changed.
- Why the change was needed.
- How it was checked or tested.
- Any limitations or follow-up work.

Link the PR to its Issue using a closing keyword in the PR description. For example, if the work addresses Issue #63, include:

```text
Closes #63
```

GitHub recognises closing keywords such as `Closes`, `Fixes`, and `Resolves`.

## 5. Review and merge

- Respond to review comments and push any requested updates to the same branch.
- Confirm required CI checks pass.
- A maintainer reviews and merges the PR.
- When the linked PR is merged into the repository's default branch, GitHub automatically closes the referenced Issue.

**Important:** Opening a PR does not close the Issue. The closing action happens when the linked PR is merged into the default branch.
