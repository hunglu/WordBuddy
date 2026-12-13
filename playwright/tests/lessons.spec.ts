import { expect, test } from '@playwright/test'
import { loginViaApi, registerLearner, seededLearner, startSession } from '../support/auth'

// Lessons list + detail against the real Content API. Uses the Content dev seed:
// "Animals" (Vocabulary, Beginner, Child), "Present Simple" (Grammar, Beginner, Adult),
// "Daily Greetings" (DailyPhrase, Beginner, Child).

test.describe('Lessons page — adult', () => {
  test.beforeEach(async ({ page, request }) => {
    await startSession(page, await loginViaApi(request, seededLearner.email, seededLearner.password))
    await page.goto('/lessons')
  })

  test('lists the seeded lessons', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Lessons', level: 1 })).toBeVisible()
    for (const title of ['Animals', 'Present Simple', 'Daily Greetings']) {
      await expect(page.getByRole('link', { name: new RegExp(title) })).toBeVisible()
    }
  })

  test('filters by lesson type', async ({ page }) => {
    await page.getByRole('button', { name: 'Grammar', exact: true }).click()

    await expect(page.getByRole('link', { name: /Present Simple/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /Animals/ })).toHaveCount(0)
    await expect(page.getByRole('link', { name: /Daily Greetings/ })).toHaveCount(0)
  })

  test('filters by level', async ({ page }) => {
    await page.getByRole('button', { name: 'Beginner', exact: true }).click()
    await expect(page.getByRole('link', { name: /Animals/ })).toBeVisible()

    await page.getByRole('button', { name: 'Advanced', exact: true }).click()
    await expect(page.getByRole('link', { name: /Animals/ })).toHaveCount(0)
  })

  test('opens a vocabulary lesson and shows its words', async ({ page }) => {
    await page.getByRole('link', { name: /Animals/ }).click()

    await expect(page).toHaveURL(/\/lessons\/[0-9a-f-]+$/)
    await expect(page.getByRole('heading', { name: 'Animals', level: 1 })).toBeVisible()
    for (const word of ['Dog', 'Cat', 'Bird']) {
      await expect(page.getByText(word, { exact: true }).first()).toBeVisible()
    }
  })

  test('opens a grammar lesson and shows its rules', async ({ page }) => {
    await page.getByRole('link', { name: /Present Simple/ }).click()

    await expect(page.getByRole('heading', { name: 'Present Simple', level: 1 })).toBeVisible()
    await expect(page.getByText('Affirmative', { exact: true })).toBeVisible()
  })
})

test.describe('Lessons page — child', () => {
  test('a child without a supporter is sent to "Add a supporter"', async ({ page, request }) => {
    await startSession(page, await registerLearner(request, 'Child'))
    await page.goto('/lessons')

    await expect(page.getByRole('heading', { name: 'Add a supporter' })).toBeVisible()
    await expect(page.getByRole('link', { name: /Animals/ })).toHaveCount(0)
  })
})
