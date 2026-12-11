---
name: code-reviewer
description: Review newly created application pages and produce a responsive HTML report with findings and actionable improvements. Use whenever creating a new page in this repository.
---

# Code Reviewer

When a task creates an application page, review the completed page and its directly relevant changes before finishing the task. Review correctness, security, accessibility, responsiveness, performance, and maintainability as applicable. Inspect surrounding code and run appropriate checks where feasible. Report concrete, actionable issues supported by file paths and line numbers; prioritize defects by impact, distinguish confirmed findings from uncertainty, and avoid speculative issues. Include suggested fixes. If there are no findings, say so and identify any testing limitations. Do not claim checks were run unless they were.

After the review, generate a report using `scripts/create-report.cjs` in this skill. Supply JSON on standard input with `title`, `summary`, `scope` (array of paths), `checks` (array of strings), and `findings` (array of objects with `severity`, `title`, `location`, `detail`, and `suggestion`). Use an empty findings array when appropriate. The script writes `CodeReview.html` under a unique directory in `code-reviews/`, without overwriting previous reports, and prints its path. Run it from the repository root, for example:

```powershell
Get-Content review-input.json -Raw | node skills/code-reviewer/scripts/create-report.cjs
```

Report the saved path and any material findings to the user. Do not create a report for this skill itself unless a new application page is created. This instruction is an agent workflow, not a filesystem watcher or a guarantee of execution outside an agent session.
