import { expect, type APIRequestContext, type Page } from '@playwright/test'

// Real calls to the local Identity service, through the UI origin (Vite proxy or Nginx).
// Nothing here fakes a response.

export type AgeGroup = 'Child' | 'Adult'

export interface AuthToken {
  token: string
  expiresAtUtc: string
  user: { id: string; email: string; displayName: string; ageGroup: AgeGroup; isAdmin: boolean }
}

/** Identity dev seed account (`DataSeeder`). Override with env vars for other environments. */
export const seededLearner = {
  email: process.env.E2E_TEST_EMAIL ?? 'learner@example.com',
  password: process.env.E2E_TEST_PASSWORD ?? 'ChangeMe123!',
}

const newUserPassword = 'Playwright#2026'

/** `POST /api/auth/login`. */
export async function loginViaApi(request: APIRequestContext, email: string, password: string): Promise<AuthToken> {
  const response = await request.post('/api/auth/login', { data: { email, password } })
  expect(response.ok(), `login for ${email} failed with ${response.status()}`).toBeTruthy()
  return (await response.json()) as AuthToken
}

/**
 * `POST /api/auth/register` — creates a fresh learner with a unique email, so each test starts
 * from a clean account. These accounts stay in the local database.
 */
export async function registerLearner(request: APIRequestContext, ageGroup: AgeGroup): Promise<AuthToken> {
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const response = await request.post('/api/auth/register', {
    data: {
      email: `pw-${ageGroup.toLowerCase()}-${unique}@example.test`,
      password: newUserPassword,
      displayName: `PW ${ageGroup}`,
      ageGroup,
      preferredLanguage: 'en',
    },
  })
  expect(response.ok(), `register (${ageGroup}) failed with ${response.status()}`).toBeTruthy()
  return (await response.json()) as AuthToken
}

/**
 * Opens the app with a real session: writes the token Identity issued into the persisted
 * auth store (`wordbuddy-auth`) before any app script runs — the same state the login page saves.
 */
export async function startSession(page: Page, auth: AuthToken): Promise<void> {
  const state = {
    state: { token: auth.token, expiresAtUtc: auth.expiresAtUtc, user: auth.user, isAuthenticated: true },
    version: 0,
  }
  await page.addInitScript((value: string) => {
    window.localStorage.setItem('wordbuddy-auth', value)
  }, JSON.stringify(state))
}
