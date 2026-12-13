# WordBuddy Playwright UI tests

Plain Playwright tests (no Gherkin) that drive WordBuddy.UI in a real browser against the
**real local API**. No response is mocked. BDD scenarios for the `/test` workflow stay in
`../e2e/ui`.

```
browser → UI (Vite :5173 or :3000) → /api/* proxy → Identity :5080 · Content :5081 · Progress :5083
```

## Setup (once)

```bash
cd playwright
npm install
npx playwright install chromium
```

## Prerequisite — start the local backend

```bash
cd WordBuddy/aspire && aspire run     # or: cd WordBuddy && make up
```

The Identity and Content dev seeds must be loaded (fresh database in Development).
`global-setup.ts` logs in once before the run and stops with a clear message if the API is down.

## Run

```bash
npm test              # headless
npm run test:headed   # visible browser
npm run test:ui       # Playwright UI mode
npm run report        # open the last HTML report
```

| Mode | How |
| --- | --- |
| Default | Starts the Vite dev server from `../WordBuddy.UI` on `:5173` (reused if running); its proxy reaches the APIs on 5080-5083 |
| Running UI | `UI_BASE_URL=http://localhost:3000 npm test` (Aspire / `make up`) |

## Configuration

| Env var | Purpose | Default |
| --- | --- | --- |
| `UI_BASE_URL` | UI under test; skips the Vite dev server | unset |
| `E2E_TEST_EMAIL` / `E2E_TEST_PASSWORD` | Seeded adult learner | `learner@example.com` / Identity dev seed |

Never commit real credentials.

## Test data

| Source | Used by |
| --- | --- |
| Identity dev seed — `learner@example.com` | `login.spec.ts`, adult `lessons.spec.ts` |
| Content dev seed — "Animals", "Present Simple", "Daily Greetings" | `lessons.spec.ts` |
| New learner per test via `POST /api/auth/register` (`pw-<age>-<id>@example.test`) | `vocabulary.spec.ts`, child tests |

Registered test accounts stay in the local database; reset the database to remove them.

## Tests

| File | Checks |
| --- | --- |
| `tests/auth-pages.spec.ts` | Login/register render, form validation, protected-route redirect to `/login` |
| `tests/login.spec.ts` | Valid login through the form lands on the dashboard |
| `tests/lessons.spec.ts` | Seeded lessons listed, type/level filters, open a vocabulary and a grammar lesson; child without supporter sees "Add a supporter" |
| `tests/vocabulary.spec.ts` | Empty state, validation, add (survives reload), share → Pending review, delete; child without supporter sees "Add a supporter" |

Helpers in `support/auth.ts`: `loginViaApi`, `registerLearner`, `startSession` (stores the real
token Identity issued, like the login page does).

Add new specs as `tests/<area>.spec.ts`.

In the workflow this suite is scope `ui` of `/test` (`/test <slug> ui`); rules for the tester:
`.claude/skills/test-ui/SKILL.md`.
