---
name: test-e2e
description: Writes and runs WordBuddy cross-service E2E tests — e2e/api (.NET Playwright, HTTP only) and e2e/ui (TypeScript Playwright + playwright-bdd Gherkin) — against live local services. Scope "e2e" of /test (run by the tester agent); also usable alone when Sam asks for E2E or BDD scenarios.
---

# Cross-service E2E tests (scope `e2e`)

```
plan.md → API surface changed?  → e2e/api test class
        → user-visible flow?    → e2e/ui .feature + steps
        → run both against live services → report sections
```

## Prerequisite — live services

Both suites need the backend (and `e2e/ui` the UI on `:3000`) running. Starting them
(`docker compose up`, `aspire run`) is Sam's call: if they are down, **stop and ask**. Never start
them silently. If Sam says skip, report `Skipped — services not running`.

## E2E API — `e2e/api/WordBuddy.E2E.Api.Tests/`

- Blackbox HTTP via `Microsoft.Playwright` `IAPIRequestContext`; **no project reference** to any
  service.
- Base URLs in `appsettings.json` (Identity 5080, Content 5081, Quiz 5082, Progress 5083,
  Notification 5084).
- One test class per plan that touches an API surface; pattern: `HealthCheckTests.cs`.
- Run: `dotnet test e2e/api/WordBuddy.E2E.Api.Tests`

## E2E UI (BDD) — `e2e/ui/`

- Gherkin in `features/*.feature`, steps in `steps/*.ts`; pattern: `login.feature` +
  `login.steps.ts`. One `.feature` per plan that changes a user-visible flow.
- Default target `http://localhost:3000` (`UI_BASE_URL` overrides).
- Run from `e2e/ui/`: `npm test`. First time: ask Sam to run `npm install` and
  `npx playwright install` themselves.

## Rules

- Child vs adult: separate scenarios wherever behaviour differs.
- Credentials only from env vars (`E2E_TEST_EMAIL`, `E2E_ADMIN_EMAIL`, …); never commit real ones.
- Report the real result; a suite that could not run is `Skipped — <reason>`, never a pass.

## Report sections

```markdown
## E2E API

<passed>/<total> | Skipped — <reason>

## E2E UI (BDD)

<passed>/<total> | Skipped — <reason>
```
