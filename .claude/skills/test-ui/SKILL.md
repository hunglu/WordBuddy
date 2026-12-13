---
name: test-ui
description: Writes and runs WordBuddy UI verification tests in the playwright/ project (plain TypeScript Playwright, no Gherkin) against the real local API — no mocked responses. Scope "ui" of /test (run by the tester agent); also usable alone when Sam asks for Playwright UI tests of a page.
---

# Playwright UI tests (scope `ui`)

```
browser → UI (Vite :5173, or UI_BASE_URL) → /api/* → real local services
```

Project: `playwright/` (sibling of `e2e/`). Full setup: `playwright/README.md`.

## When to add a spec

Every plan that changes a page or component: add or extend `playwright/tests/<area>.spec.ts`
(for example `lessons.spec.ts`, `vocabulary.spec.ts`).

## Rules

- **Real API only.** Never `page.route(...).fulfill()` a backend response. The suite verifies
  the UI as wired to the real services.
- Accounts and data through `playwright/support/auth.ts`:
  - `loginViaApi` — seeded accounts (Identity dev seed, overridable by env vars);
  - `registerLearner(request, 'Child' | 'Adult')` — fresh account per test for a clean state;
  - `startSession(page, auth)` — stores the real token, like the login page.
- Data a test needs: create it through the real API in the test (or rely on the documented dev
  seed). No order dependence between tests.
- Child vs adult: separate tests wherever behaviour differs (supporter gate, hidden actions).
- Locators: role / label / text from the English locale (`locale: 'en-US'` is pinned).
- No fixed sleeps; use `expect(...).toBeVisible()` with a timeout when the UI retries.

## Prerequisite — live services

`global-setup.ts` logs in once and stops with "Local API not reachable" when the backend is down.
Starting services is Sam's call: **stop and ask**; if Sam says skip, report
`Skipped — services not running`. First time on a machine: ask Sam to run `npm install` and
`npx playwright install chromium` in `playwright/`.

## Run

```bash
cd playwright && npm test       # UI_BASE_URL=http://localhost:3000 to test the Aspire / compose UI
```

Report the real result; never report a suite you did not run.

## Report section

```markdown
## UI (Playwright)

<passed>/<total> (<skipped> skipped) | Skipped — <reason>
```
