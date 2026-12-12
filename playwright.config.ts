import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:5173'
export default defineConfig({
  testDir: 'tests/e2e',
  workers: 2,
  timeout: 90000,
  expect: { timeout: 4500 },
  use: {
    baseURL,
    viewport: { width: 1280, height: 900 },
    timezoneId: 'UTC',
    contextOptions: { reducedMotion: 'reduce' },
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
    screenshot: 'only-on-failure',
    actionTimeout: 5500,
  },
  webServer: { command: 'npm run dev -- --strictPort', url: baseURL, reuseExistingServer: true },
})
