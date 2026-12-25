import { expect, test, type Page } from '@playwright/test'

const scrollY = (page: Page) => page.evaluate(() => window.scrollY)
const boxTransform = (page: Page) =>
  page.locator('#hero-pill-box').evaluate((e) => e.style.transform)

// motion.js sets window.__motion once React has hydrated and it has taken over the page.
const waitMotion = (page: Page) =>
  page.waitForFunction(() => '__motion' in window, null, { timeout: 15_000 })
// The pill's finished state (the animated, hash and reduced-motion paths all end here).
const waitPillDone = (page: Page) =>
  page.waitForFunction(
    () =>
      document.getElementById('hero-pill-box')?.style.willChange === 'auto',
    null,
    { timeout: 15_000 },
  )
const waitLenis = (page: Page) =>
  page.waitForFunction(() => '__lenis' in window, null, { timeout: 15_000 })

test.describe('with motion', () => {
  test('console stays clean on load', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    await page.goto('/')
    await waitMotion(page)
    await waitLenis(page)
    await page.waitForTimeout(1000) // late hydration warnings
    expect(errors).toEqual([])
  })

  test('1. the pill plays by itself and ends fully revealed, with no input', async ({
    page,
  }) => {
    // Sample the box's rendered x offset on every frame from the first one it exists in: a page that is slow to report
    // its load must not make the test miss the slide.
    await page.addInitScript(() => {
      const out: number[] = ((window as unknown as { __pill: number[] }).__pill = [])
      requestAnimationFrame(function frame() {
        const box = document.getElementById('hero-pill-box')
        if (box) out.push(new DOMMatrix(getComputedStyle(box).transform).m41)
        requestAnimationFrame(frame)
      })
    })
    await page.goto('/')
    await waitPillDone(page)
    await page.waitForTimeout(100)
    const samples = await page.evaluate(() => (window as unknown as { __pill: number[] }).__pill)
    const first = samples[0]
    expect(first).toBeLessThan(-10) // starts hidden to the left
    expect(samples.at(-1)).toBe(0) // ends fully revealed
    // It moved through in-between positions (a tween, not a jump) and never went backwards.
    expect(samples.some((x) => x > first + 5 && x < -5)).toBe(true)
    for (let i = 1; i < samples.length; i++)
      expect(samples[i]).toBeGreaterThanOrEqual(samples[i - 1] - 0.01)
    expect(await boxTransform(page)).toBe('translateX(0%)')
  })

  test('2. scrolling is never blocked: a 50px wheel at t=0 scrolls', async ({
    page,
  }) => {
    await page.goto('/')
    await page.mouse.wheel(0, 50)
    await expect.poll(() => scrollY(page)).toBeGreaterThan(0)
    expect(
      await page.evaluate(() => document.documentElement.style.overflow),
    ).toBe('')
    // and again once the pill has finished
    await waitPillDone(page)
    const y0 = await scrollY(page)
    await page.mouse.wheel(0, 300)
    await expect.poll(() => scrollY(page)).toBeGreaterThan(y0)
    // scroll progress hairline follows the scroll
    await expect
      .poll(() =>
        page
          .locator('#xcx-progress-bar')
          .evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).a),
      )
      .toBeGreaterThan(0)
  })

  test('4. a nav link lands the section at the top of the screen', async ({ page }) => {
    await page.goto('/')
    await waitMotion(page)
    await waitLenis(page)
    await page.locator('nav a[data-nav-section="systems"]').click()
    // 0.8s smooth scroll plus Lenis settling
    await expect
      .poll(
        () =>
          page.evaluate(() => {
            const top = document
              .getElementById('systems')!
              .getBoundingClientRect().top
            return Math.abs(top) <= 10
          }),
        { timeout: 3000 },
      )
      .toBe(true)
  })

  test('5. loading /#workflow shows the pill finished at once', async ({
    page,
  }) => {
    await page.goto('/#workflow')
    await waitPillDone(page)
    expect(await boxTransform(page)).toBe('translateX(0%)')
    // no tween: the transition is cleared, so the box never sat mid-way
    expect(
      await page
        .locator('#hero-pill-box')
        .evaluate((e) => getComputedStyle(e).transitionDuration),
    ).toBe('0s')
    const y0 = await scrollY(page)
    expect(y0).toBeGreaterThan(0)
    await page.mouse.wheel(0, 300)
    await expect.poll(() => scrollY(page)).toBeGreaterThan(y0)
  })

  test('9. the active nav link follows the section', async ({ page }) => {
    await page.goto('/')
    await waitMotion(page)
    await waitLenis(page)
    await expect(page.locator('nav a[data-nav-link].is-active')).toHaveCount(0)
    await page.locator('nav a[data-nav-section="workflow"]').click()
    const active = page.locator('nav a[data-nav-link].is-active')
    await expect(active).toHaveCount(1)
    await expect(active).toHaveAttribute('data-nav-section', 'workflow')
  })

  test('11. parallax moves the hero image and h1 on desktop', async ({
    page,
  }) => {
    await page.goto('/')
    await waitMotion(page)
    await waitLenis(page)
    await page.evaluate(() => window.scrollTo(0, 300))
    const img = page.locator('img[data-scroll-speed="-1.5"]')
    await expect(img).toHaveAttribute('style', /translate3d/)
    await expect(page.locator('h1[data-scroll-speed]')).toHaveAttribute(
      'style',
      /translate3d/,
    )
    // Locomotive v4: translateY = (scrollY + innerHeight / 2 - elementMiddle) * -speed / 10
    const err = () =>
      img.evaluate((e) => {
        const ty = parseFloat(e.style.transform.split(',')[1])
        const r = e.getBoundingClientRect()
        const middle = r.top + window.scrollY - ty + r.height / 2
        const want = (window.scrollY + window.innerHeight / 2 - middle) * 0.15
        return Math.abs(ty - want)
      })
    await expect.poll(err).toBeLessThan(0.5)
  })

  test('12. the 3s failsafe reveals everything if the observer never runs', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      window.IntersectionObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
      } as unknown as typeof IntersectionObserver
    })
    await page.goto('/')
    await expect
      .poll(
        () =>
          page.evaluate(
            () =>
              document.querySelectorAll('[data-aura-reveal]:not(.is-inview)')
                .length,
          ),
        { timeout: 8000 },
      )
      .toBe(0)
  })
})

test.describe('faq', () => {
  const trigger = (page: Page, i: number) => page.locator(`#faq-button-${i}`)
  const item = (page: Page, i: number) => page.locator('.faq-item').nth(i)
  const maxHeight = (page: Page, i: number) =>
    page
      .locator(`#faq-panel-${i}`)
      .evaluate((e) => parseFloat(e.style.maxHeight || '0'))
  const hasClass = (name: string) => new RegExp(`(^|\\s)${name}(\\s|$)`)

  test('13. a click opens an item with is-open, a rotated icon and a tall panel; another click closes the first', async ({
    page,
  }) => {
    await page.goto('/#faq')
    await waitPillDone(page)
    await trigger(page, 0).click()
    await expect(trigger(page, 0)).toHaveAttribute('aria-expanded', 'true')
    await expect(item(page, 0)).toHaveClass(hasClass('is-open'))
    await expect
      .poll(() =>
        item(page, 0)
          .locator('.faq-icon')
          .evaluate((e) => getComputedStyle(e).transform),
      )
      .not.toBe('none')
    await expect.poll(() => maxHeight(page, 0)).toBeGreaterThan(0)
    // Toggling must not wipe the reveal state: an item that was shown stays shown.
    await expect(item(page, 0)).toHaveClass(hasClass('is-inview'))
    await expect
      .poll(() => item(page, 0).evaluate((e) => getComputedStyle(e).opacity))
      .toBe('1')

    await trigger(page, 1).click()
    await expect(trigger(page, 1)).toHaveAttribute('aria-expanded', 'true')
    await expect(trigger(page, 0)).toHaveAttribute('aria-expanded', 'false')
    await expect(item(page, 0)).not.toHaveClass(hasClass('is-open'))
    await expect.poll(() => maxHeight(page, 0)).toBe(0)
    await expect.poll(() => maxHeight(page, 1)).toBeGreaterThan(0)
  })

  test('14. Enter and Space on a focused trigger toggle it', async ({
    page,
  }) => {
    await page.goto('/#faq')
    await waitPillDone(page)
    await trigger(page, 2).focus()
    await page.keyboard.press('Enter')
    await expect(trigger(page, 2)).toHaveAttribute('aria-expanded', 'true')
    await page.keyboard.press('Space')
    await expect(trigger(page, 2)).toHaveAttribute('aria-expanded', 'false')
    await page.keyboard.press('Space')
    await expect(trigger(page, 2)).toHaveAttribute('aria-expanded', 'true')
  })
})

test.describe('failsafe without motion.js', () => {
  test('15. if motion.js never loads, every reveal element is visible after 3.5s (AC-14)', async ({
    page,
  }) => {
    await page.route('**/scripts/motion.js', (route) => route.abort())
    await page.goto('/')
    // 3s failsafe in the head script, plus the 600ms opacity transition.
    await page.waitForTimeout(3500)
    await expect
      .poll(
        () =>
          page.evaluate(() => {
            const els = [
              ...document.querySelectorAll('[data-aura-reveal]'),
            ]
            return els.length > 10 && els.every((e) => getComputedStyle(e).opacity === '1')
          }),
        { timeout: 2000 },
      )
      .toBe(true)
  })
})

test.describe('late hydration', () => {
  test('17. motion comes back when React hydrates after the 3s failsafe', async ({ page }) => {
    let release = () => {}
    const gate = new Promise<void>((r) => (release = r))
    await page.route('**/_next/static/**/*.js*', async (route) => {
      await gate
      await route.continue()
    })
    await page.goto('/', { waitUntil: 'commit' })
    const html = page.locator('html')
    await expect(html).toHaveClass(/\bjs\b/)
    // The failsafe has run: no motion yet, everything readable.
    await expect(html).not.toHaveClass(/\bjs\b/, { timeout: 8000 })
    release()
    await waitMotion(page)
    await expect(html).toHaveClass(/\bjs\b/)
    // What was on screen stays there; what is below still reveals on scroll.
    await expect(page.locator('h1')).toHaveCSS('opacity', '1')
    const below = page.locator('#systems [data-aura-reveal]').last()
    // By class: a skipped (content-visibility) section holds its fade, so its opacity is not the final one yet.
    await expect(below).not.toHaveClass(/is-inview/)
    await below.scrollIntoViewIfNeeded()
    await expect(below).toHaveClass(/is-inview/)
    await expect(below).toHaveCSS('opacity', '1')
    await expect.poll(() => page.locator('.faq-body').first().evaluate((e) => e.clientHeight)).toBe(0)
  })
})

test.describe('late hydration on a phone, already scrolled', () => {
  test.use({ viewport: { width: 375, height: 812 } })

  for (const id of ['system', 'systems', 'workflow', 'faq'])
    test(`18. nothing being read at #${id} disappears or moves`, async ({ page }) => {
      let release = () => {}
      const gate = new Promise<void>((r) => (release = r))
      await page.route('**/_next/static/**/*.js*', async (route) => {
        await gate
        await route.continue()
      })
      await page.goto('/', { waitUntil: 'commit' })
      const html = page.locator('html')
      await expect(html).toHaveClass(/\bjs\b/)
      await expect(html).not.toHaveClass(/\bjs\b/, { timeout: 8000 })
      const section = page.locator(`#${id}`)
      await section.evaluate((e) => e.scrollIntoView())
      await page.waitForTimeout(300)
      const look = () =>
        section.evaluate((e) => ({
          top: Math.round(e.getBoundingClientRect().top),
          height: Math.round(e.getBoundingClientRect().height),
          hidden: [...e.querySelectorAll('h2, h3, p, .stack-item, [data-aura-reveal], .faq-body, .map-node, .wf-node, .wf-body')].filter(
            // Only what has been scrolled to: rows further down are meant to wait for the scroll.
            (n) =>
              n.getBoundingClientRect().top < innerHeight &&
              (getComputedStyle(n).opacity !== '1' || n.getBoundingClientRect().height === 0),
          ).length,
        }))
      const before = await look()
      expect(before.hidden).toBe(0)
      release()
      await waitMotion(page)
      await page.waitForTimeout(700)
      const after = await look()
      expect(after.hidden).toBe(0)
      expect(Math.abs(after.top - before.top)).toBeLessThanOrEqual(2)
      expect(Math.abs(after.height - before.height)).toBeLessThanOrEqual(2)
    })
})

test('19. wire comets run on screen and every loop pauses off screen', async ({ page }) => {
  await page.goto('/#systems') // a hash load turns content-visibility off, so only .is-off can pause the loops
  await waitMotion(page)
  const row = page.locator('[data-sys]', { has: page.locator('.sys-comet') }).first()
  await row.scrollIntoViewIfNeeded()
  await expect(row).toHaveClass(/is-inview/)
  const comet = () =>
    row.locator('.sys-comet').first().evaluate((e) => {
      const c = getComputedStyle(e)
      return [c.animationName.startsWith('sys-r'), c.animationDuration, c.animationPlayState]
    })
  await expect.poll(comet).toEqual([true, '6s', 'running'])
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(row).toHaveClass(/is-off/)
  expect(
    await row.evaluate((e) =>
      [...e.querySelectorAll('*')].filter((n) => {
        const c = getComputedStyle(n)
        return c.animationName !== 'none' && c.animationPlayState !== 'paused'
      }).length,
    ),
  ).toBe(0)
})

test('20. a phone held sideways: plain system scene, contact heading in view after its link', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 })
  await page.goto('/')
  await waitMotion(page)
  await page.locator('#system').scrollIntoViewIfNeeded()
  await page.mouse.wheel(0, 300)
  await page.waitForTimeout(500)
  expect(await page.locator('#system').getAttribute('data-step')).toBeNull()
  await page.locator('header a[href="#final-cta"]').click()
  await expect
    .poll(() =>
      page.locator('#final-cta h2').evaluate((e) => {
        const r = e.getBoundingClientRect()
        const bar = document.querySelector('header nav')!.getBoundingClientRect()
        return r.top >= bar.bottom - 1 && r.bottom <= innerHeight
      }),
    )
    .toBe(true)
})

test('21. resizing: the scene unpins on a short window and comes back, an open answer is never cut', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')
  await waitMotion(page)
  const scene = page.locator('#system')
  await expect(scene).toHaveAttribute('data-step', '0')
  await page.setViewportSize({ width: 1280, height: 500 })
  await expect(scene).not.toHaveAttribute('data-step')
  await page.setViewportSize({ width: 1280, height: 800 })
  await expect(scene).toHaveAttribute('data-step', '0')

  const trigger = page.locator('.faq-trigger').first()
  await trigger.click()
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  await page.setViewportSize({ width: 320, height: 800 })
  await expect
    .poll(() => page.locator('.faq-body').first().evaluate((e) => e.clientHeight > 0 && e.clientHeight >= e.scrollHeight))
    .toBe(true)
})

test.describe('missing pill markup', () => {
  test('16. without the pill element the pill code does nothing and throws nothing', async ({
    page,
  }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.addInitScript(() => {
      // Rename instead of removing: a missing node would make React regenerate the tree.
      new MutationObserver(() => {
        const box = document.getElementById('hero-pill-box')
        if (box) box.id = 'renamed-box'
      }).observe(document, { childList: true, subtree: true })
    })
    await page.goto('/')
    await waitLenis(page)
    await page.waitForTimeout(2000)
    expect(errors).toEqual([])
    expect(await page.locator('#renamed-box').evaluate((e) => e.style.transform)).toBe('') // never touched
    await page.mouse.wheel(0, 300)
    await expect.poll(() => scrollY(page)).toBeGreaterThan(0)
  })
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('6. pill final at once, no smooth scroll, no parallax, everything visible', async ({
    page,
  }) => {
    await page.goto('/')
    await waitPillDone(page)
    expect(await boxTransform(page)).toBe('translateX(0%)')
    expect(await page.evaluate(() => '__lenis' in window)).toBe(false)
    const opacities = await page.evaluate(() =>
      [...document.querySelectorAll('[data-aura-reveal]')].map(
        (e) => getComputedStyle(e).opacity,
      ),
    )
    expect(opacities.length).toBeGreaterThan(10)
    expect(opacities.every((o) => o === '1')).toBe(true)
    await page.evaluate(() => window.scrollTo(0, 400))
    const transforms = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('[data-scroll-speed]')].map(
        (e) => [e.style.transform, getComputedStyle(e).transform],
      ),
    )
    // hero photo, hero ring canvas, h1
    expect(transforms).toEqual([
      ['', 'none'],
      ['', 'none'],
      ['', 'none'],
    ])
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.mouse.wheel(0, 300)
    await expect.poll(() => scrollY(page)).toBeGreaterThan(0)
  })
})

test.describe('no javascript', () => {
  test.use({ javaScriptEnabled: false })

  test('7. all reveal elements and the hero pill text are visible', async ({
    page,
  }) => {
    await page.goto('/')
    expect(
      await page.evaluate(() => document.documentElement.className),
    ).not.toMatch(/\bjs\b/)
    const hidden = await page.evaluate(
      () =>
        [
          ...document.querySelectorAll('[data-aura-reveal]'),
        ].filter((e) => getComputedStyle(e).opacity !== '1').length,
    )
    expect(hidden).toBe(0)
    const pill = page.locator('#hero-pill-text')
    await expect(pill).toBeVisible()
    // the dark box sits behind the white text, so it is readable
    expect(
      await page
        .locator('#hero-pill-box')
        .evaluate((e) => getComputedStyle(e).transform),
    ).toBe('none')
  })
})

test.describe('mobile width', () => {
  test.use({ viewport: { width: 375, height: 812 } })

  test('10. no parallax and no smooth scroll below 768px', async ({ page }) => {
    await page.goto('/')
    await waitMotion(page)
    await page.mouse.wheel(0, 400)
    await expect.poll(() => scrollY(page)).toBeGreaterThan(0)
    await page.evaluate(() => window.scrollTo(0, 500))
    await expect.poll(() => scrollY(page)).toBe(500)
    expect(await page.evaluate(() => '__lenis' in window)).toBe(false)
    const inline = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('[data-scroll-speed]')].map(
        (e) => e.style.transform,
      ),
    )
    expect(inline).toEqual(['', '', '']) // hero photo, hero ring canvas, h1
  })
})

test.describe('intro loader', () => {
  // The head script skips the intro under automation; pretend to be a normal browser.
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() =>
      Object.defineProperty(navigator, 'webdriver', { get: () => false }),
    )
  })

  test('plays once per session, locks scroll, holds the pill, skips on click', async ({
    page,
  }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    await page.goto('/')
    const html = page.locator('html')
    await expect(html).toHaveClass(/\bintro\b/)
    await expect(page.locator('#xl-root')).toBeVisible()
    await waitMotion(page)
    await page.mouse.wheel(0, 800)
    await page.waitForTimeout(400)
    expect(await scrollY(page)).toBe(0)
    // Breaks if the pill starts behind the loader instead of after it.
    expect(await boxTransform(page)).toBe('')

    await page.locator('#xl-root').click({ position: { x: 20, y: 200 } })
    await expect(html).not.toHaveClass(/\bintro\b/, { timeout: 4000 })
    await expect(page.locator('#xl-root')).toBeHidden()
    await waitPillDone(page)
    expect(errors).toEqual([])

    await page.goto('/')
    await expect(html).not.toHaveClass(/\bintro\b/)
  })
})

test.describe('rings', () => {
  const ring = (page: Page, name: string) => page.locator(`[data-ring="${name}"]`)
  const still = (page: Page, name: string) => page.locator(`:has(> [data-ring="${name}"]) > img`)
  const opacity = (l: ReturnType<Page['locator']>) => l.evaluate((e) => getComputedStyle(e).opacity)

  test('the live hero rings fade in over the photo', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')
    await expect.poll(() => opacity(ring(page, 'hero')), { timeout: 15000 }).toBe('1')
    await expect.poll(() => opacity(still(page, 'hero'))).toBe('0')
  })

  test('every still stays under reduced motion, and the script is never fetched', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')
    await page.waitForLoadState('load')
    for (const name of ['hero', 'stack', 'lock']) {
      await still(page, name).scrollIntoViewIfNeeded()
      await page.waitForTimeout(400)
      expect(await opacity(ring(page, name))).toBe('0')
      expect(await opacity(still(page, name))).toBe('1')
      expect(await still(page, name).evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth)).toBeGreaterThan(0)
    }
    expect(await page.locator('script[src="/scripts/rings.js"]').count()).toBe(0)
  })

  test('phones keep the hero photo', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/')
    await page.waitForLoadState('load')
    await page.waitForTimeout(1500)
    expect(await opacity(ring(page, 'hero'))).toBe('0')
    expect(await opacity(still(page, 'hero'))).toBe('1')
  })
})

test.describe('system scene', () => {
  const scene = (page: Page) => page.locator('[data-stack]')
  // f: how far through the pinned stretch, 0 to 1.
  const at = (page: Page, f: number) =>
    scene(page).evaluate((e, f) => {
      const r = e.getBoundingClientRect()
      const y = r.top + window.scrollY + f * (r.height - innerHeight)
      const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o: object) => void } }).__lenis
      if (lenis) lenis.scrollTo(y, { immediate: true })
      else scrollTo(0, y)
    }, f)

  for (const width of [1280, 375])
    test(`stays pinned while the four layers are read in order (${width}px)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/')
      await waitMotion(page)
      const items = scene(page).locator('.stack-item')
      for (const [f, step] of [[0.02, 0], [0.25, 1], [0.45, 2], [0.65, 3], [0.98, 4]]) {
        await at(page, f)
        await expect(scene(page)).toHaveAttribute('data-step', String(step))
        expect(await scene(page).locator('.stack-pin').evaluate((e) => Math.round(e.getBoundingClientRect().top))).toBe(0)
        if (!step) continue
        await expect(items.nth(step - 1).locator('h3')).toHaveCSS('color', 'rgb(255, 255, 255)')
        if (width === 1280) await expect(items.nth(step % 4).locator('h3')).toHaveCSS('color', 'rgb(128, 128, 128)')
        else {
          await expect(items.nth(step - 1)).toHaveCSS('opacity', '1')
          await expect(items.nth(step % 4)).toHaveCSS('opacity', '0')
        }
      }
    })

  // The owner's own Chrome window: 1351 x 602.
  for (const [width, height] of [[1351, 602], [1024, 560], [1280, 720], [320, 568]])
    test(`nothing leaves the scene at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.goto('/')
      await waitMotion(page)
      const over = await scene(page).evaluate((e) => {
        const pin = e.querySelector('.stack-pin')!
        const box = pin.getBoundingClientRect()
        return {
          pinned: getComputedStyle(pin).position,
          spill: [...pin.querySelectorAll('h2, li, canvas')].filter((n) => {
            const r = n.getBoundingClientRect()
            return r.top < box.top || r.bottom > box.bottom + 1 || r.left < 0 || r.right > innerWidth
          }).length,
        }
      })
      expect(over).toEqual({ pinned: 'sticky', spill: 0 })
    })

  test('is one plain screen with every layer readable under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')
    await waitMotion(page)
    expect(await scene(page).evaluate((e) => e.clientHeight)).toBeLessThan(1000)
    await at(page, 0.5)
    for (const h of await scene(page).locator('h3').all()) await expect(h).toHaveCSS('color', 'rgb(255, 255, 255)')
  })
})

test.describe('links', () => {
  test('every link goes somewhere real', async ({ page }) => {
    await page.goto('/')
    const hrefs = await page.locator('a').evaluateAll((as) => as.map((a) => a.getAttribute('href')!))
    for (const h of hrefs.filter((h) => h.startsWith('#') && h !== '#')) await expect(page.locator(h)).toHaveCount(1)
    // '#' is only the logo, back to the top.
    expect(hrefs.filter((h) => h === '#')).toHaveLength(1)
    await expect(page.locator('#final-cta a')).toHaveAttribute('href', /^mailto:/)
  })
})

test.describe('scale map', () => {
  const map = (page: Page) => page.locator('[data-map]')

  test('two dark dots (Montana, Monastir) joined by one arc', async ({ page }) => {
    await page.goto('/')
    await expect(map(page).locator('.map-node')).toHaveCount(2)
    await expect(map(page).locator('.map-arc')).toHaveCount(1)
  })

  test('the arc draws in once the map is in view', async ({ page }) => {
    await page.goto('/')
    await waitMotion(page)
    // The section uses content-visibility: the first jump lands on a placeholder height, so re-centre once it renders.
    await map(page).evaluate(async (e) => {
      e.scrollIntoView({ block: 'center' })
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      e.scrollIntoView({ block: 'center' })
    })
    await expect(map(page)).toHaveClass(/is-inview/)
    await expect
      .poll(() => map(page).locator('.map-arc').evaluate((e) => getComputedStyle(e).strokeDashoffset), { timeout: 8000 })
      .toBe('0px')
  })

  test('the map is static under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await map(page).evaluate((e) => e.scrollIntoView({ block: 'center' }))
    await page.waitForTimeout(500)
    expect(await map(page).evaluate((e) => e.getAnimations({ subtree: true }).length)).toBe(0)
    await expect(map(page).locator('.map-comet')).toBeHidden()
    expect(await map(page).locator('.map-node').first().evaluate((e) => getComputedStyle(e).opacity)).toBe('1')
  })
})

test.describe('systems diagrams', () => {
  const cards = (page: Page) => page.locator('#systems [data-sys]')

  test('four services, each with a diagram', async ({ request }) => {
    const html = await (await request.get('/')).text()
    for (const t of ['Document intelligence', 'AI agents', 'Automation', 'Custom software']) expect(html).toContain(`>${t}<`)
    expect(html.match(/class="sys-svg"/g)?.length).toBe(4)
  })

  test('the diagrams loop once their row is in view', async ({ page }) => {
    await page.goto('/')
    await waitMotion(page)
    const first = cards(page).first()
    await first.evaluate(async (e) => {
      e.scrollIntoView({ block: 'center' })
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      e.scrollIntoView({ block: 'center' })
    })
    await expect(first).toHaveClass(/is-inview/)
    await expect.poll(() => first.evaluate((e) => e.getAnimations({ subtree: true }).length)).toBeGreaterThan(0)
  })

  test('the diagrams rest finished under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await cards(page).last().evaluate((e) => e.scrollIntoView({ block: 'center' }))
    await page.waitForTimeout(500)
    expect(await page.locator('#systems').evaluate((e) => e.getAnimations({ subtree: true }).length)).toBe(0)
    await expect(page.locator('#systems .sys-comet').first()).toBeHidden()
  })
})

test.describe('workflow timeline', () => {
  const tl = (page: Page) => page.locator('div[data-wf]')
  const nodeBg = (page: Page, i: number) =>
    tl(page).locator('.wf-node').nth(i).evaluate((e) => getComputedStyle(e).backgroundImage)

  test('four steps in order', async ({ request }) => {
    const html = await (await request.get('/')).text()
    const at = ['Understand', 'Design', 'Engineer', 'Evolve'].map((t) => html.indexOf(`>${t}</h3>`))
    expect(at.every((x, i) => x > (at[i - 1] ?? 0))).toBe(true)
  })

  test('steps light up in order as the timeline scrolls through', async ({ page }) => {
    await page.goto('/')
    await waitMotion(page)
    const at = (f: number) =>
      tl(page).evaluate((e, f) => {
        const top = e.getBoundingClientRect().top + window.scrollY
        // cover progress p: element top sits at innerHeight - p * (innerHeight + height)
        const y = top - innerHeight + f * (innerHeight + e.getBoundingClientRect().height)
        ;(window as unknown as { __lenis?: { scrollTo: (y: number, o: object) => void } }).__lenis?.scrollTo(y, { immediate: true })
        scrollTo(0, y)
      }, f)
    await at(0.2)
    await expect.poll(() => nodeBg(page, 3)).toBe('none')
    await at(0.8)
    await expect.poll(() => nodeBg(page, 3)).not.toBe('none')
  })

  test('the timeline rests complete under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await tl(page).evaluate((e) => e.scrollIntoView({ block: 'start' }))
    for (let i = 0; i < 4; i++) expect(await nodeBg(page, i)).not.toBe('none')
    expect(await page.locator('#workflow').evaluate((e) => e.getAnimations({ subtree: true }).length)).toBe(0)
  })
})
