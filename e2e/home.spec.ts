import { expect, test } from '@playwright/test'

const basePath = (process.env.BASE_PATH || '/').replace(/\/?$/, '/')
const pagePath = (path: string) => `${basePath}${path.replace(/^\/+/, '')}`

test('home exposes daily practice and the modes without a hidden menu', async ({ page }) => {
  await page.goto(pagePath('/'))
  await expect(page.getByRole('heading', { name: /make a little progress/i })).toBeVisible()
  await expect(page.getByRole('heading', { name: /today’s orbit/i })).toBeVisible()
  await expect(page.getByRole('link', { name: /endless practice/i })).toBeVisible()
  await expect(page.getByRole('link', { name: /challenge a friend/i })).toBeVisible()
  await expect(page.getByRole('link', { name: /calculators/i }).first()).toBeVisible()
})

test('a derivative accepts an equivalent expression and reveals checked working', async ({ page }) => {
  await page.goto(pagePath('/play/derivative-001?mode=daily'))
  await expect(page.getByRole('heading', { name: /power rule, clean and simple/i })).toBeVisible()
  await page.getByLabel('The derivative').fill('2*x')
  await page.getByRole('button', { name: /check answer/i }).click()
  await expect(page.getByText(/that checks out/i)).toBeVisible()
  await expect(page.getByRole('heading', { name: /a checked path through it/i })).toBeVisible()
})

test('calculator route renders and returns a checked derivative', async ({ page }) => {
  await page.goto(pagePath('/calculator/derivative'))
  await page.getByLabel('Expression in x').fill('sin(3*x)')
  await page.getByRole('button', { name: /run derivative/i }).click()
  await expect(page.getByText(/verified result/i)).toBeVisible()
  await expect(page.getByText(/numeric derivative samples/i)).toBeVisible()
})

test('visual math lab supports four working experiments', async ({ page }) => {
  await page.goto(pagePath('/lab'))
  await expect(page.getByRole('heading', { name: /mathematics in motion/i })).toBeVisible()
  await page.getByLabel('Function in x').fill('x^2')
  await expect(page.getByText('Estimated slope')).toBeVisible()
  await page.getByRole('button', { name: /integral accumulation/i }).click()
  await expect(page.getByText('Midpoint sum')).toBeVisible()
  await page.getByRole('button', { name: /series approximate/i }).click()
  await expect(page.getByText('Absolute error')).toBeVisible()
  await page.getByRole('button', { name: /surfaces explore/i }).click()
  await expect(page.getByRole('img', { name: /rotatable three-dimensional/i })).toBeVisible()
  await page.getByLabel('Surface', { exact: true }).selectOption('wave')
  await expect(page.getByText('Sample point')).toBeVisible()
})
