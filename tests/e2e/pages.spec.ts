import { button, expect, link, test } from './helpers'

// Serve the files actually published by Pages, with no SPA fallback or root assets.
const project = '/GYM.AI.app/'
for (const width of [390, 1366]) {
  test(`GitHub Pages: open, navigate and reload under the project path at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.route('**/*', (route) => {
      const { pathname } = new URL(route.request().url())
      if (!pathname.startsWith(project)) return route.fulfill({ status: 404 })
      return route.fulfill({ path: `docs/${pathname.slice(project.length) || 'index.html'}` })
    })
    await page.goto(project)
    await expect(page.locator('.home')).toBeVisible()
    await page.locator('.hero-photo').evaluate((image: HTMLImageElement) => image.decode())
    await link(page, 'Exercise Library').click()
    await expect(page.locator('.exercise-card')).toHaveCount(32)
    await page.locator('.exercise-card img').evaluateAll(async (images: HTMLImageElement[]) => {
      for (const image of images) image.loading = 'eager'
      await Promise.all(images.map((image) => image.decode()))
    })
    await link(page, 'Push-Up').click()
    await expect(page).toHaveURL(`${project}#/exercises/push-up`)
    await page.reload()
    await expect(page.locator('h1')).toHaveText('Push-Up')
    await link(page, 'Skip to content').focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('main')).toBeFocused()
    await button(page, 'Train now').click()
    await expect(page).toHaveURL(`${project}#/session`)
    await button(page, 'Complete Set').click()
    await page.reload()
    await expect(button(page, 'Skip rest')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  })
}
