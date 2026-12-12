import { test as base, expect } from '@playwright/test'
import type { Page } from '@playwright/test'

export const test = base.extend<{ errorCheck: void }>({
  errorCheck: [
    async ({ page }, use) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('response', (response) => {
        if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`)
      })
      await use()
      expect(errors).toEqual([])
    },
    { auto: true },
  ],
})
export { expect }
export const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
export const link = (page: Page, name: string) => page.getByRole('link', { name, exact: true })
export const changeTime = (page: Page, seconds = 0) =>
  page.clock.setFixedTime(new Date(Date.UTC(2026, 2, 9, 18, 30, seconds)))
export const storage = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('gym-ai:local:v1') || '{}'))
