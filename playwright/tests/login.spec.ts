import { expect, test } from '@playwright/test'
import { seededLearner } from '../support/auth'

// Real login through the form against the local Identity service (dev seed account by default).

test('lands on the dashboard after a valid login', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Email').fill(seededLearner.email)
  await page.getByLabel('Password').fill(seededLearner.password)
  await page.getByRole('button', { name: 'Log in' }).click()

  await expect(page).toHaveURL(/^https?:\/\/[^/]+\/$/)
  await expect(page.locator('h1')).toBeVisible()
})
