import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

const queryBox = (page: Page) =>
  page.getByRole('searchbox', { name: 'Company name, former name or CIN' })
const resultCount = (page: Page) => page.getByRole('status', { name: 'Result count' })
const cinSequence = (page: Page) =>
  page.getByRole('article').evaluateAll((rows) => rows.map((row) => row.getAttribute('data-cin')))

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await expect(resultCount(page)).toHaveText('600 companies found')
})

test('017/057: typo results and corrected Active filter use real CINs', async ({ page }) => {
  await queryBox(page).fill('Blupeak Inf')
  await expect(resultCount(page)).toHaveText('3 companies found')
  expect(await cinSequence(page)).toEqual([
    'U86225WB2009PTC173706',
    'U26441RJ1988PLC100137',
    'U20298TN2003PTC150690',
  ])
  await expect(page.getByText('Close spelling', { exact: true })).toHaveCount(3)
  await page.getByLabel('Status', { exact: true }).selectOption('Active')
  await expect(resultCount(page)).toHaveText('2 companies found')
  expect(await cinSequence(page)).toEqual(['U26441RJ1988PLC100137', 'U20298TN2003PTC150690'])
  await expect(page.getByRole('navigation', { name: 'Results pagination' })).toHaveCount(0)
})

test('023/027: former-name matching explains the registered result', async ({ page }) => {
  await queryBox(page).fill('Everlin Foods')
  await expect(resultCount(page)).toHaveText('1 company found')
  await expect(
    page.getByRole('heading', { name: 'Quillon Agro India Private Limited' }),
  ).toBeVisible()
  await expect(page.getByRole('article')).toContainText('Formerly Everline Foods Pvt Ltd')
  await expect(page.getByText('Matched former name')).toBeVisible()
})

test('038/039/058: retains both Telangana twins with distinguishing details', async ({ page }) => {
  await queryBox(page).fill('Manthan Logistics')
  await page.getByLabel('State', { exact: true }).selectOption('Telangana')
  await page.getByLabel('Status', { exact: true }).selectOption('Active')
  await expect(resultCount(page)).toHaveText('2 companies found')
  expect(await cinSequence(page)).toEqual(['U16488TG1997PTC100685', 'U98736TG2000PTC157129'])
  await expect(page.getByText('23 Oct 1997')).toBeVisible()
  await expect(page.getByText('5 Dec 2000')).toBeVisible()
  await expect(page.getByText('₹4,29,00,000')).toBeVisible()
  await expect(page.getByText('₹3,28,00,000')).toBeVisible()
})

test('061/063/064/090/103: filter recovery and reset actions preserve their intended state', async ({
  page,
}) => {
  await page.getByLabel('State', { exact: true }).selectOption('Delhi')
  await queryBox(page).fill('U63241UP2023PTC100000')
  await expect(page.getByRole('heading', { name: 'No matches with these filters.' })).toBeVisible()
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(queryBox(page)).toHaveValue('U63241UP2023PTC100000')
  await expect(resultCount(page)).toHaveText('1 company found')
  await page.getByLabel('State', { exact: true }).selectOption('Delhi')
  await page.getByRole('search').getByRole('button', { name: 'Clear search' }).click()
  await expect(queryBox(page)).toBeFocused()
  await expect(resultCount(page)).toHaveText('70 companies found')
  await queryBox(page).fill('xyzqwerty')
  await expect(page.getByRole('heading', { name: 'No companies found.' })).toBeVisible()
  await page.getByRole('button', { name: 'Reset all' }).click()
  await expect(resultCount(page)).toHaveText('600 companies found')
  await expect(page.getByLabel('State', { exact: true })).toHaveValue('')
  await expect(page.getByLabel('Status', { exact: true })).toHaveValue('')
})

test('079/081/083/085: invalid, excessive and HTML input remain safe and editable', async ({
  page,
}) => {
  let dialogs = 0
  page.on('dialog', async (dialog) => {
    dialogs += 1
    await dialog.dismiss()
  })
  for (const query of ['!!!', '😀', 'x'.repeat(5000), '<img src=x onerror=alert(1)>']) {
    await queryBox(page).fill(query)
    await expect(queryBox(page)).toHaveValue(query)
    await expect(queryBox(page)).toHaveAttribute('aria-invalid', 'true')
    await expect(page.getByRole('alert')).toBeVisible()
    await expect(page.getByRole('article')).toHaveCount(0)
  }
  expect(dialogs).toBe(0)
  await expect(page.locator('img')).toHaveCount(0)
})

test('087: multiline paste keeps words separated', async ({ page }) => {
  await queryBox(page).focus()
  await queryBox(page).evaluate((input) => {
    const clipboardData = new DataTransfer()
    clipboardData.setData('text/plain', 'Bluepeak\nInfra')
    input.dispatchEvent(
      new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }),
    )
  })
  await expect(queryBox(page)).toHaveValue('Bluepeak Infra')
  await expect(resultCount(page)).toHaveText('3 companies found')
})

test('086/109: 20 mobile searches keep the newest results and never refetch CSV', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  let requests = 0
  page.on('request', (request) => {
    if (request.url().endsWith('/companies.csv')) requests += 1
  })
  for (let i = 0; i < 20; i += 1) {
    await queryBox(page).fill(i % 2 ? 'Everlin Foods' : 'Blupeak Inf')
    await expect(resultCount(page)).toHaveText(i % 2 ? '1 company found' : '3 companies found')
  }
  await queryBox(page).fill('')
  await expect(resultCount(page)).toHaveText('600 companies found')
  expect(requests).toBe(0)
})

test('101: all 60 pages contain exactly 600 distinct CINs', async ({ page }) => {
  const all: (string | null)[] = []
  for (let current = 1; current <= 60; current += 1) {
    await expect(page.getByLabel(`Page ${current} of 60`, { exact: true })).toBeVisible()
    const cins = await cinSequence(page)
    expect(cins).toHaveLength(10)
    all.push(...cins)
    if (current < 60) await page.getByRole('button', { name: 'Next', exact: true }).click()
  }
  expect(all).toHaveLength(600)
  expect(new Set(all).size).toBe(600)
  await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeDisabled()
})

test('062/102: query and filter changes return pagination to page one', async ({ page }) => {
  for (let i = 0; i < 5; i += 1)
    await page.getByRole('button', { name: 'Next', exact: true }).click()
  await expect(page.getByLabel('Page 6 of 60', { exact: true })).toBeVisible()
  await queryBox(page).fill('Bluepeak')
  await expect(page.getByRole('button', { name: 'Previous' })).toBeDisabled()
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await page.getByLabel('State', { exact: true }).selectOption('Delhi')
  await expect(resultCount(page)).not.toHaveText('0 companies found')
  const previous = page.getByRole('button', { name: 'Previous' })
  if (await previous.count()) await expect(previous).toBeDisabled()
})

test('099: keyboard reaches search, clear, selects, copy and pagination; Enter does not reload', async ({
  page,
}) => {
  await queryBox(page).focus()
  await page.keyboard.type('Bluepeak')
  let navigations = 0
  page.on('framenavigated', () => {
    navigations += 1
  })
  await page.keyboard.press('Enter')
  await expect(queryBox(page)).toHaveValue('Bluepeak')
  expect(navigations).toBe(0)
  await page.keyboard.press('Tab')
  await expect(page.getByRole('search').getByRole('button', { name: 'Clear search' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByLabel('State', { exact: true })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByLabel('Status', { exact: true })).toBeFocused()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: /Copy CIN for/ }).first()).toBeFocused()
  for (let i = 0; i < 10; i += 1) await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeFocused()
})

test('092: copy uses the original CIN; failed copying offers selectable text', async ({ page }) => {
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          document.documentElement.dataset.copied = value
        },
      },
    })
  })
  await queryBox(page).fill('U63241UP2023PTC100000')
  await page.getByRole('button', { name: /Copy CIN for/ }).click()
  expect(await page.locator('html').getAttribute('data-copied')).toBe('U63241UP2023PTC100000')
  await expect(page.getByText('CIN copied', { exact: true })).toBeAttached()
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async () => {
          throw new Error('Denied')
        },
      },
    })
  })
  await page.getByRole('button', { name: /Copy CIN for/ }).click()
  await expect(page.getByText('Couldn’t copy. Select the CIN above to copy it.')).toBeVisible()
  await expect(page.locator('code')).toHaveText('U63241UP2023PTC100000')
  await expect(page.locator('code')).toHaveCSS('user-select', 'all')
})

test('096: all statuses have readable labels and distinct visual treatments', async ({ page }) => {
  const colors: string[] = []
  for (const status of ['Active', 'Amalgamated', 'Strike Off', 'Under Liquidation']) {
    await page.getByLabel('Status', { exact: true }).selectOption(status)
    const badge = page.locator('.status-badge').first()
    await expect(badge).toHaveText(status)
    colors.push(await badge.evaluate((el) => getComputedStyle(el).backgroundColor))
  }
  expect(new Set(colors).size).toBe(4)
})

for (const width of [320, 390, 900, 1280]) {
  test(`091–094: readable layout at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 })
    await queryBox(page).fill('U21285UP1992PTC156855')
    await expect(
      page.getByRole('heading', { name: 'Orchidale Electricals (India) Private Limited' }),
    ).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    if (width >= 900) {
      const bounds = await page.locator('main').boundingBox()
      expect(bounds?.width).toBe(Math.min(width - 48, 1120))
    }
    await expect(page.locator('code')).toHaveText('U21285UP1992PTC156855')
    for (const control of await page.locator('input, select, button').all()) {
      const box = await control.boundingBox()
      expect(box?.height).toBeGreaterThanOrEqual(44)
    }
    await queryBox(page).fill('Manthan Logistics')
    await page.getByLabel('State', { exact: true }).selectOption('Telangana')
    await page.getByLabel('Status', { exact: true }).selectOption('Active')
    await expect(page.getByRole('article')).toHaveCount(2)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    if (width >= 900) {
      const dates = await page
        .locator('time')
        .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().left))
      expect(dates[0]).toBe(dates[1])
    }
    await page.screenshot({ path: testInfo.outputPath(`directory-${width}.png`), fullPage: true })
  })
}

for (const timezoneId of ['Asia/Kolkata', 'America/Los_Angeles', 'Pacific/Auckland']) {
  test(`098: calendar dates remain stable in ${timezoneId}`, async ({ browser }) => {
    const context = await browser.newContext({ timezoneId })
    const page = await context.newPage()
    await page.goto('/')
    await expect(resultCount(page)).toHaveText('600 companies found')
    await queryBox(page).fill('U63241UP2023PTC100000')
    await expect(page.getByText('22 Jul 2023')).toBeVisible()
    await expect(page.getByText('₹1,42,00,000')).toBeVisible()
    await context.close()
  })
}

test('accessible loaded, filtered, empty and invalid views', async ({ page }) => {
  for (const query of ['', 'Everlin Foods', 'xyzqwerty', '!!!']) {
    await queryBox(page).fill(query)
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
    expect(results.violations).toEqual([])
  }
})

test('112 local counterpart: root refresh reloads the complete directory', async ({ page }) => {
  await queryBox(page).fill('Blupeak Inf')
  await page.reload()
  await expect(resultCount(page)).toHaveText('600 companies found')
  await expect(page.getByRole('article')).toHaveCount(10)
})
