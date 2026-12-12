import { button, expect, link, storage, test } from './helpers'

test('exercise search, categories, sorting, extra filters and favorites survive navigation', async ({
  page,
}) => {
  await page.goto('/')
  await link(page, 'Exercise Library').click()
  const cards = page.locator('.exercise-card')
  const search = page.getByRole('searchbox')
  await expect(cards).toHaveCount(32)
  for (const category of [
    'Chest',
    'Back',
    'Shoulders',
    'Arms',
    'Legs',
    'Core',
    'Full Body',
    'Cardio',
    'Mobility',
  ]) {
    await button(page, category).click()
    expect(await cards.count()).toBeGreaterThan(0)
    for (const tag of await page.locator('.card-meta span').allTextContents()) expect(tag).toEqual(category)
  }
  await button(page, 'All').click()
  await search.fill('pushup')
  await expect(cards).toHaveCount(3)
  await button(page, 'Save Push-Up to favorites').click()
  await link(page, 'Push-Up').click()
  await expect(button(page, 'Remove Push-Up from favorites')).toHaveAttribute('aria-pressed', 'true')
  await link(page, 'Incline Push-Up').click()
  await expect(page.locator('h1')).toHaveText('Incline Push-Up')
  await button(page, 'Back').click()
  await button(page, 'Back').click()
  await expect(search).toHaveValue('pushup')
  await button(page, 'Clear search').click()
  await search.fill('no such exercise')
  await expect(page.getByText('No exercises found')).toBeVisible()
  await button(page, 'Clear filters').click()
  await button(page, 'Filters').click()
  await page.getByLabel('Difficulty').selectOption('Beginner')
  await page.getByLabel('Equipment', { exact: true }).selectOption('Dumbbells')
  await expect(cards).toHaveCount(3)
  await page.getByLabel('Sort exercises').selectOption('Name A–Z')
  await expect(cards.first().getByRole('heading')).toHaveText('Dumbbell Curl')
  await page.getByLabel('Sort exercises').selectOption('Name Z–A')
  await expect(cards.first().getByRole('heading')).toHaveText('Lateral Raise')
  await page.getByLabel('Sort exercises').selectOption('Difficulty')
  await button(page, 'Reset all').click()
  await page.reload()
  await button(page, 'Favorites 1').click()
  await expect(cards).toHaveCount(1)
  await expect(cards.first()).toContainText('Push-Up')
  await button(page, 'Remove Push-Up from favorites').click()
  await expect(page.getByText('No favorites yet')).toBeVisible()
  await button(page, 'Browse exercises').click()
  await expect(cards).toHaveCount(32)
  expect((await storage(page)).favorites).toEqual([])
})

test('all 32 detail screens have a decodable individual image and technique instructions', async ({
  page,
}) => {
  await page.goto('/exercises')
  await expect(page.locator('.exercise-card')).toHaveCount(32)
  const names = await page.locator('.exercise-name').allTextContents()
  const sources = new Set<string>()
  for (const name of names) {
    await link(page, name).click()
    await expect(page.locator('h1')).toHaveText(name)
    const image = page.locator('.exercise-overview img')
    const src = await image.evaluate(async (node: HTMLImageElement) => {
      await node.decode()
      return node.src
    })
    sources.add(src)
    await expect(page.locator('.technique ol li')).toHaveCount(3)
    await expect(page.locator('.technique ul li')).toHaveCount(2)
    await expect(button(page, 'Add to Workout')).toBeVisible()
    await button(page, 'Back').click()
  }
  expect(sources.size).toBe(32)
})

test('create, reorder, save, append, edit and delete a workout', async ({ page }) => {
  await page.goto('/exercises/squat')
  await button(page, 'Save Bodyweight Squat to favorites').click()
  await button(page, 'Add to Workout').click()
  await link(page, 'Create Workout').click()
  await page.getByLabel('Workout name').fill('My routine')
  await page.getByLabel('Difficulty').selectOption('Intermediate')
  await button(page, 'Use full cover').click()
  await button(page, 'Add exercises').click()
  await button(page, 'Favorites only').click()
  await expect(page.locator('.picker-list button')).toHaveCount(1)
  await expect(page.locator('.picker-list button')).toBeDisabled()
  await button(page, 'Favorites only').click()
  await page.getByRole('searchbox').fill('plank')
  await page.locator('.picker-list button').first().click()
  await page.locator('.picker-list button').last().click()
  await button(page, 'Add selected (2)').click()
  await button(page, 'Move Forearm Plank up').click()
  await button(page, 'Move Bodyweight Squat down').click()
  await button(page, 'Remove Side Plank').click()
  const move = page.locator('.edit-move').first()
  await expect(move).toContainText('Forearm Plank')
  await move.getByLabel('Sets').fill('2')
  await move.getByLabel('Seconds').fill('18')
  await move.getByLabel('Rest (sec)').fill('5')
  await button(page, 'Save Workout').click()
  await expect(page.locator('h1')).toHaveText('My routine')
  await expect(page.locator('.plan-move').first()).toContainText('2 sets × 18 sec')
  await page.reload()
  await expect(page.locator('h1')).toHaveText('My routine')
  await button(page, 'Set as today’s workout').click()
  await link(page, 'Home').click()
  await expect(page.locator('.hero-title')).toHaveText('My routine')
  await link(page, 'Push-Up').click()
  await button(page, 'Add to Workout').click()
  await page.getByRole('button', { name: /My routine/ }).click()
  await expect(page.locator('.plan-move')).toHaveCount(3)
  await page.locator('.plan-move').last().click()
  await button(page, 'Add to Workout').click()
  await expect(page.getByText(/Already added/)).toBeVisible()
  await page.getByRole('button', { name: /My routine/ }).click()
  await link(page, 'Edit workout').click()
  await page.getByLabel('Workout name').fill('Short circuit')
  await button(page, 'Save changes').click()
  await expect(page.locator('h1')).toHaveText('Short circuit')
  await link(page, 'Workouts').click()
  await button(page, 'My workouts (1)').click()
  await page.locator('.plan-card').first().click()
  await button(page, 'Delete workout').click()
  await button(page, 'Cancel').click()
  await button(page, 'Delete workout').click()
  await page.getByRole('dialog').getByRole('button', { name: 'Delete workout' }).click()
  await expect(page.getByText('Build your first workout')).toBeVisible()
  expect((await storage(page)).workouts).toHaveLength(0)
})

test('all plans and home carousel, copied plans can be customized without changing the originals', async ({
  page,
}) => {
  await page.goto('/')
  await button(page, 'Next workout plan').click()
  await expect(page.locator('.hero-title')).toContainText('Lower Body')
  await button(page, 'Previous workout plan').click()
  await link(page, 'View plan').click()
  await link(page, 'Customize').click()
  await button(page, 'Remove Dumbbell Bench Press').click()
  await button(page, 'Save Workout').click()
  await expect(page.locator('.plan-move')).toHaveCount(5)
  await link(page, 'Workouts').click()
  await expect(page.locator('.plan-card')).toHaveCount(6)
  for (let i = 0; i < 6; i++) {
    await page.locator('.plan-card').nth(i).click()
    await expect(button(page, 'Start Workout')).toBeVisible()
    expect(await page.locator('.plan-move').count()).toBe([6, 6, 5, 5, 6, 4][i])
    await button(page, 'Back').click()
  }
  await link(page, 'Create Workout').click()
  await page.getByLabel('Workout name').fill('Empty plan')
  await button(page, 'Save Workout').click()
  await expect(page.getByRole('alert')).toContainText('at least one exercise')
  await button(page, 'Cancel').click()
  await expect(page.locator('.plan-card')).toHaveCount(6)
})
