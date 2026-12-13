import { expect, test } from '@playwright/test'

// UI-only checks: no backend needed. They verify rendering, routing and client-side validation.

test.describe('Login page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
  })

  test('shows the login form', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Welcome back!' })).toBeVisible()
    await expect(page.getByLabel('Email')).toBeVisible()
    await expect(page.getByLabel('Password')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Log in' })).toBeEnabled()
  })

  test('shows validation errors for an empty form', async ({ page }) => {
    await page.getByRole('button', { name: 'Log in' }).click()

    await expect(page.getByText('Enter a valid email address')).toBeVisible()
    await expect(page.getByText('Password is required')).toBeVisible()
  })

  test('links to the register page', async ({ page }) => {
    await page.getByRole('link', { name: 'Create an account' }).click()

    await expect(page).toHaveURL(/\/register$/)
    await expect(page.getByRole('heading', { name: 'Join WordBuddy!' })).toBeVisible()
  })
})

test.describe('Register page', () => {
  test('offers Child and Adult age groups', async ({ page }) => {
    await page.goto('/register')

    await expect(page.getByRole('button', { name: /Child/ })).toBeVisible()
    await expect(page.getByRole('button', { name: /Adult/ })).toBeVisible()
  })
})

test.describe('Protected routes', () => {
  for (const path of ['/', '/lessons', '/progress', '/profile']) {
    test(`redirects ${path} to /login without a session`, async ({ page }) => {
      await page.goto(path)

      await expect(page).toHaveURL(/\/login$/)
    })
  }
})
