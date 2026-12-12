import { button, expect, link, test } from './helpers'

test('splash yields to the app, all major pages fit a narrow phone and desktop', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await expect(page.locator('#splash')).toHaveCount(0)
  await expect(page.locator('.brand')).toBeVisible()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const views = [
    '/',
    '/welcome',
    '/exercises',
    '/exercises/triceps-extension',
    '/workouts',
    '/workouts/full',
    '/workouts/new?copy=upper',
    '/progress',
    '/achievements',
    '/profile',
  ]
  for (const view of views) {
    await page.goto(view)
    await expect(page.locator('h1')).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 820 })
      await page.evaluate(() => new Promise(requestAnimationFrame))
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth), {
          message: `${view} at ${width}px`,
        })
        .toBe(width)
    }
  }
})

test('blank states and modal keyboard dismissal leave navigation usable', async ({ page }) => {
  await page.goto('/')
  await page.locator('.week-days a').first().click()
  await button(page, 'See all workouts').click()
  await expect(page.getByText('No workouts logged')).toBeVisible()
  await link(page, 'Home').click()
  await link(page, 'Explore plans').click()
  await link(page, 'Home').click()
  await page.locator('.setup-card').click()
  await link(page, 'GYM AI home').click()
  await link(page, 'Create Workout').click()
  await button(page, 'Add exercises').click()
  await button(page, 'Favorites only').click()
  await expect(page.getByRole('dialog')).toContainText('No favorites')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await button(page, 'Cancel').click()
  await expect(page.locator('.home')).toBeVisible()
  await link(page, 'Workout Plans').click()
  await button(page, 'My workouts (0)').click()
  await expect(page.getByText('Build your first workout')).toBeVisible()
  await button(page, 'Guided plans').click()
  await page.locator('.plan-card').first().click()
  await button(page, 'Set as today’s workout').click()
  await button(page, 'Selected for today').click()
  await expect(button(page, 'Set as today’s workout')).toBeVisible()
})
