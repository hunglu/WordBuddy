import { expect, test } from '@playwright/test'
import { registerLearner, startSession } from '../support/auth'

// "My Vocabulary" page against the real Content API. Each test registers a fresh learner,
// so the word list always starts empty.

test.describe('Vocabulary page — adult', () => {
  test.beforeEach(async ({ page, request }) => {
    await startSession(page, await registerLearner(request, 'Adult'))
    await page.goto('/vocabulary')
    await expect(page.getByRole('heading', { name: 'My Vocabulary' })).toBeVisible()
  })

  test('shows the empty state for a new learner', async ({ page }) => {
    await expect(page.getByText("You haven't added any words yet")).toBeVisible()
  })

  test('validates the add-word form', async ({ page }) => {
    await page.getByRole('button', { name: 'Add word' }).click()

    await expect(page.getByText('Word is required')).toBeVisible()
    await expect(page.getByText('Definition is required')).toBeVisible()
  })

  test('adds a word, which stays after a reload', async ({ page }) => {
    await addWord(page, 'river', 'A large natural stream of water')

    await expect(page.getByText('river', { exact: true })).toBeVisible()
    await expect(page.getByText('Private', { exact: true })).toBeVisible()
    await expect(page.getByLabel('Word', { exact: true })).toHaveValue('')

    await page.reload()
    await expect(page.getByText('river', { exact: true })).toBeVisible()
  })

  test('shares a private word for review', async ({ page }) => {
    await addWord(page, 'meadow', 'A field of grass and flowers')

    await page.getByRole('button', { name: 'Share' }).click()

    await expect(page.getByText('Pending review', { exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Share' })).toHaveCount(0)
  })

  test('deletes a private word', async ({ page }) => {
    await addWord(page, 'pebble', 'A small smooth stone')
    await expect(page.getByText('pebble', { exact: true })).toBeVisible()

    await page.getByRole('button', { name: 'Delete' }).click()

    await expect(page.getByText('pebble', { exact: true })).toHaveCount(0)
    await expect(page.getByText("You haven't added any words yet")).toBeVisible()
  })
})

test.describe('Vocabulary page — child', () => {
  test('a child without a supporter is sent to "Add a supporter"', async ({ page, request }) => {
    await startSession(page, await registerLearner(request, 'Child'))
    await page.goto('/vocabulary')

    await expect(page.getByRole('heading', { name: 'Add a supporter' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Add word' })).toHaveCount(0)
  })
})

async function addWord(page: import('@playwright/test').Page, word: string, definition: string): Promise<void> {
  await page.getByLabel('Word', { exact: true }).fill(word)
  await page.getByLabel('Definition').fill(definition)
  await page.getByRole('button', { name: 'Add word' }).click()
}
