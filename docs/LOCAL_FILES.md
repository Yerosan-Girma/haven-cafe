# Local / Untracked Files

This document lists files in the repository that are intentionally kept
**local and untracked** — i.e. they are excluded via `.gitignore` or should
never be committed.

## Files excluded via `.gitignore`

### Generated test & audit reports (local artifacts)

These are one-off outputs from local test/audit runs. They are regenerated
each run and are not part of the source tree:

- `docs/API_TEST_REPORT.md`
- `docs/BUG_REPORT.md`
- `docs/DATABASE_TEST_REPORT.md`
- `docs/PERFORMANCE_REPORT.md`
- `docs/PRODUCTION_READINESS_REPORT.md`
- `docs/REGRESSION_TEST_REPORT.md`
- `docs/SECURITY_AUDIT.md`
- `docs/TEST_CASES.md`
- `docs/TEST_PLAN.md`

### Test output directories

Created by Vitest / Playwright runs:

- `coverage/`
- `test-results/`
- `playwright-report/`
- `frontend/test-results/`
- `frontend/playwright-report/`

## Files ignored by existing `.gitignore` rules

Already covered by existing rules (for reference):

- `node_modules/` (backend + frontend)
- `backend/.env` and all `.env*` variants
- `frontend/dist/`, `backend/dist/`
- `logs/`, `*.log`
- `uploads/`
- `.vscode/*` (except `settings.json`, `extensions.json`)

## Untracked source files (NOT ignored — pending review)

The following files are currently untracked but are real source code.
They are **not** in `.gitignore` and should be reviewed and committed when
ready:

- `backend/middleware/securityMiddleware.js`
- `backend/models/Counter.js`
- `backend/test/features.test.js`, `backend/test/supertest_api.test.js`
- `backend/utils/escapeHtml.js`, `backend/utils/orderStateMachine.js`,
  `backend/utils/paymentSimulator.js`
- `frontend/e2e/run-e2e.mjs`
- `frontend/src/__tests__/app.test.jsx`, `frontend/src/test/setup.js`
- `frontend/src/components/layout/CartDrawer.jsx`
- `frontend/src/pages/AdminContacts.jsx`, `AdminMenu.jsx`, `MyAccount.jsx`
- `frontend/vercel.json`, `frontend/vitest.config.js`
