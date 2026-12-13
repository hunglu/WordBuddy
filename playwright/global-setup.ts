import { request, type FullConfig } from '@playwright/test'
import { seededLearner } from './support/auth'

/** Fails fast with a clear message when the local API is not running. */
export default async function globalSetup(config: FullConfig): Promise<void> {
  const baseURL = config.projects[0].use.baseURL
  const context = await request.newContext({ baseURL })
  try {
    const response = await context.post('/api/auth/login', { data: seededLearner })
    if (!response.ok()) {
      throw new Error(`login returned ${response.status()}`)
    }
  } catch (error) {
    throw new Error(
      `Local API not reachable through ${baseURL} (${String(error)}).\n` +
        'Start the backend first: `aspire run` from WordBuddy/aspire, or `make up` from WordBuddy/.',
    )
  } finally {
    await context.dispose()
  }
}
