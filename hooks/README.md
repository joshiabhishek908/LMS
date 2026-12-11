# Code quality hooks

`quality/check.mjs` runs the site linter, lints frontend source with the site's installed Oxlint, checks server syntax, builds both projects, and runs each project's `test` script if present. It exits nonzero if a configured check fails or dependencies are missing. Run it from the repository root with `node hooks/quality/check.mjs`; first run `npm ci` in both `lms-site` and `lms-frontend`.

Once this folder is a Git repository, activate the supplied pre-commit hook with `git config core.hooksPath hooks`. Git hooks are local to a checkout, can be bypassed, and are not automatically installed by cloning. Run the same quality command in CI as a required check for enforcement on shared branches. The hook checks the working tree, which may include unstaged changes; stage all intended changes before committing.

For every code change, review error handling, security, performance, and maintainability, refactor where appropriate, and add or update meaningful tests. The automated checks cannot establish production readiness, automatically identify every error, or safely optimize and refactor all code. Release still requires the verification described in `AGENTS.md` and `project-scope.md`.
