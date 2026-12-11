# Repository Guidelines

## Project Structure & Scope

`LMSPrd.pdf` is the draft product requirements document, and `project-scope.md` summarizes the MVP, release gates, and open decisions. Consult both before changing requirements; preserve the distinction between approved requirements and proposals awaiting stakeholder decisions. Application code is in `lms-site` and `lms-frontend`; shared quality hooks are in `hooks`.

The planned application uses React for the frontend and Node.js with Express for the backend. PostgreSQL and external payment, media, and email services are proposed, not yet confirmed. Establish and document source and test directories when implementation begins.

## Build, Test, and Development Commands

Run `npm ci` in each application directory to install dependencies. Run `npm run dev` to develop and `npm run build` to build in either directory; `npm run lint` runs the site linter. From the repository root, `node hooks/quality/check.mjs` runs the shared quality checks. Neither project currently defines a test script.

## Coding Style & Naming

The site uses Oxlint (`npm run lint`); the shared quality runner also uses it for frontend source. Follow established local patterns, use descriptive names, and document any additional formatter or linter and its commands. For documentation, use clear Markdown headings and descriptive, lowercase, hyphenated filenames such as `project-scope.md`.

## Testing & Release

No test framework or coverage threshold is specified. When implementation begins, add tests for behavior and document how to run them. The scope requires end-to-end verification of all Must requirements, payment sandbox and failure scenarios, and mobile, tablet, and desktop layouts before release. Test current Chrome, Edge, Firefox, and Safari; resolve critical security and functional defects before launch.

## Security & Configuration

Keep secrets server-side and out of version control. Validate input and permissions on the backend, verify payment webhooks, and never store raw card data. Ensure paid access follows verified payment and repeated callbacks cannot duplicate enrollments. Treat pricing as server-authoritative.

### PostgreSQL MCP (developer workflow)

- The local Codex environment has a PostgreSQL MCP server named `postgres`; use it for developer-side schema inspection and read-only queries when working with the LMS database.
- Do not use MCP as the application's runtime database connection. The React client continues to call the Express API, and Express uses the PostgreSQL pool configured from the local environment.
- Do not perform database writes through MCP unless the user explicitly authorizes them. Keep `.env` values out of source files, MCP configuration committed to the repository, logs, and generated reports.

## Commits & Pull Requests

No Git history is available here to establish a commit convention. Use concise, descriptive commit messages. For pull requests, explain the change and its validation, link relevant issues when available, and include screenshots for visible UI changes. Call out unresolved decisions or changes to scope.
## Page Review Workflow

Whenever you create a new application page, follow [Code Reviewer](skills/code-reviewer/SKILL.md) before completing the task. Save its review as a new `code-reviews/<unique-directory>/CodeReview.html`; retain earlier reports.

## Code Quality Lifecycle

For every application code change, review error handling, security, performance and maintainability, refactor where appropriate, and add or update meaningful tests. Run `node hooks/quality/check.mjs` before completing the work and address failures. The runner checks lint, server syntax, production builds and configured test scripts; it does not replace functional or release verification. See `hooks/README.md` for dependencies, Git hook activation and limitations.
