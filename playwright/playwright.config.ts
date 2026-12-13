import { defineConfig, devices } from '@playwright/test'

// Tests run against the REAL local API — no mocked responses.
// UI_BASE_URL set  → test that running UI (e.g. http://localhost:3000 from `make up` / Aspire).
// UI_BASE_URL unset → start the Vite dev server from ../WordBuddy.UI (reused if already running);
//                     its proxy sends /api/* to the local services on 5080-5083.
const externalBaseUrl = process.env.UI_BASE_URL
const devServerUrl = 'http://localhost:5173'

export default defineConfig({
  testDir: './tests',
  globalSetup: './global-setup.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
  use: {
    baseURL: externalBaseUrl ?? devServerUrl,
    // Pin the browser language so English assertions do not follow the host machine.
    locale: 'en-US',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: externalBaseUrl
    ? undefined
    : {
        command: 'npm run dev -- --port 5173 --strictPort',
        cwd: '../WordBuddy.UI',
        url: devServerUrl,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
})
