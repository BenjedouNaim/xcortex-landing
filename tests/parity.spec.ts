import { expect, test, type Page } from '@playwright/test'

const viewports = [
  { w: 375, h: 812 },
  { w: 768, h: 1024 },
  { w: 1280, h: 800 },
  { w: 1920, h: 1080 },
]
const sections = ['hero', 'system', 'systems', 'workflow', 'faq', 'final-cta']

async function settle(page: Page) {
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  // Walk the page so observers fire and lazy images load.
  await page.evaluate(async () => {
    const step = window.innerHeight / 2
    for (let y = 0; y <= document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y)
      // two frames so IntersectionObservers see this position, then a beat for their callbacks
      await new Promise((r) =>
        requestAnimationFrame(() => requestAnimationFrame(r)),
      )
      await new Promise((r) => setTimeout(r, 100))
    }
  })
  await page.waitForTimeout(1000)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForFunction(() => document.fonts.status === 'loaded')
  await page.waitForFunction(() =>
    [...document.images].every((i) => i.complete && i.naturalWidth > 0),
  )
}

for (const { w, h } of viewports) {
  test.describe(`w${w}`, () => {
    test.use({ viewport: { width: w, height: h } })

    test('header', async ({ page }) => {
      await settle(page)
      await expect(page.locator('header.fixed')).toHaveScreenshot(`w${w}-header.png`)
    })

    sections.forEach((name, i) => {
      test(`section ${i + 1} ${name}`, async ({ page }) => {
        await settle(page)
        await page.addStyleTag({
          content:
            'header.fixed, #xcx-progress-bar { display: none !important }',
        })
        await expect(page.locator('main > section').nth(i)).toHaveScreenshot(
          `w${w}-section-${i + 1}-${name}.png`,
        )
      })
    })

    test('footer', async ({ page }) => {
      await settle(page)
      await page.addStyleTag({
        content: 'header.fixed, #xcx-progress-bar { display: none !important }',
      })
      await expect(page.locator('footer')).toHaveScreenshot(`w${w}-footer.png`)
    })
  })
}
