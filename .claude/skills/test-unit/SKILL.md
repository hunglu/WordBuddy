---
name: test-unit
description: Writes and runs WordBuddy backend unit and integration tests for the services a plan touched, inside each service's existing UnitTests / IntegrationTests projects. Scope "unit" of /test (run by the tester agent); also usable alone when Sam asks for unit or integration tests.
---

# Unit + integration tests (scope `unit`)

```
plan.md → touched services → write tests → dotnet test <Service>.slnx → report section
```

## Where

| Kind | Project | Notes |
| --- | --- | --- |
| Unit | `WordBuddy.<Service>.UnitTests` | Domain + handlers; Moq for infrastructure interfaces |
| Integration | `WordBuddy.<Service>.IntegrationTests` | `WebApplicationFactory` + real DB; follow the `integration-test` skill |

Never create new test projects; the scaffolding exists per service.

## Rules

- Name `{ClassUnderTest}_{Method}_{ExpectedOutcome}`; one `[Fact]`/`[Theory]` per scenario.
- Never mock EF Core. Integration tests use a real SQL Server (default) or PostgreSQL
  (`WORDBUDDY_TEST_DB_PROVIDER=Postgres` + `WORDBUDDY_TEST_PG_CONNECTION_STRING`).
- Child vs adult: separate cases wherever behaviour differs.
- Each test creates its own data; no order dependence.
- The UI has no unit-test tooling; UI coverage is scope `ui` (`test-ui` skill).

## Run

```bash
dotnet test WordBuddy/src/Services/<Service>/WordBuddy.<Service>.slnx
```

Run once per touched service. Report the real result; never report a suite you did not run.

## Report section

```markdown
## Backend unit/integration

| Service | Unit | Integration |
| --- | --- | --- |
| <Service> | <passed>/<total> | <passed>/<total> or Skipped — <reason> |
```
