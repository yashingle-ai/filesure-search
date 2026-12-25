import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, test } from '@playwright/test'

test('loads the actual CSV once and serves its original bytes', async ({ page }) => {
  let requests = 0
  page.on('request', (request) => {
    if (request.url().endsWith('/companies.csv')) requests += 1
  })
  const csvResponse = page.waitForResponse('**/companies.csv')
  await page.goto('/')
  await expect(page.getByRole('status', { name: 'Result count' })).toHaveText('600 companies found')
  expect(requests).toBe(1)
  const response = await csvResponse
  expect(response.status()).toBe(200)
  expect((await response.body()).equals(readFileSync(resolve('companies.csv')))).toBe(true)
})

test('104: delayed CSV shows loading instead of zero results', async ({ page }) => {
  let release!: () => void
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route('**/companies.csv', async (route) => {
    await gate
    await route.continue()
  })
  await page.goto('/')
  await expect(page.getByRole('status')).toHaveText('Loading companies…')
  await expect(page.getByRole('status', { name: 'Result count' })).toHaveCount(0)
  release()
  await expect(page.getByRole('status', { name: 'Result count' })).toHaveText('600 companies found')
})

test('105: failed fetch has keyboard-accessible Retry and recovers', async ({ page }) => {
  let requests = 0
  await page.route('**/companies.csv', async (route) => {
    requests += 1
    if (requests === 1) await route.fulfill({ status: 503, body: 'Unavailable' })
    else await route.continue()
  })
  await page.goto('/')
  await expect(page.getByRole('alert')).toContainText('We couldn’t load the company list.')
  const retry = page.getByRole('button', { name: 'Retry' })
  await retry.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('status', { name: 'Result count' })).toHaveText('600 companies found')
  expect(requests).toBe(2)
})

test('the directory fits a 320px viewport', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('/')
  await expect(page.getByRole('status', { name: 'Result count' })).toHaveText('600 companies found')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
})
