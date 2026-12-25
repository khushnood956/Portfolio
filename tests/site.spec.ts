import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { projects } from '../src/data'
import { pages } from '../src/nav'
import { readFileSync } from 'node:fs'
const routes = [
  '',
  ...pages.slice(1).map((p) => p[0] + '/'),
  ...projects.map((p) => 'projects/' + p.slug + '/'),
]
test('routes, assets, metadata, errors and accessibility', async ({ page, request }) => {
  const issues: string[] = []
  page.on('pageerror', (e) => issues.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') issues.push(m.text())
  })
  const links = new Set<string>(),
    titles = new Set<string>()
  for (const route of routes) {
    expect((await page.goto('./' + route))?.status()).toBe(200)
    await expect(page.locator('h1')).toHaveCount(1)
    titles.add(await page.title())
    expect(await page.locator('link[rel=canonical]').getAttribute('href')).toBe(
      'https://khushnood956.github.io/Portfolio/' + route,
    )
    for (const url of await page
      .locator('a[href],img[src]')
      .evaluateAll((nodes) => nodes.map((e) => e.getAttribute('href') || e.getAttribute('src') || '')))
      if (url.startsWith('/')) links.add(url)
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    for (const v of result.violations) issues.push(route + ' ' + v.id + ' ' + v.nodes[0].target)
  }
  for (const url of links) expect((await request.get(url)).status(), url).toBe(200)
  console.log('Checked', links.size, 'internal targets and', titles.size, 'titles')
  expect(titles.size).toBe(routes.length)
  expect(issues).toEqual([])
})
test('responsive pages', async ({ page }) => {
  for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    for (const route of routes) {
      await page.goto('./' + route)
      const extra = await page.evaluate(async () => {
        await document.fonts.ready
        return document.documentElement.scrollWidth - innerWidth
      })
      expect.soft(extra, route + ' ' + width).toBeLessThanOrEqual(0)
    }
  }
})
test('directory, keyboard, direct route and filters', async ({ page }) => {
  await page.goto('./projects/')
  const cards = page.locator('#list a:visible')
  await expect(cards).toHaveCount(projects.length)
  await expect(cards.first()).toContainText('UWearNova')
  await page.locator('#query').fill('Python FastAPI')
  await page.locator('#tech').selectOption('MySQL')
  await page.locator('#category').selectOption('Education')
  await expect(cards).toHaveCount(1)
  await page.locator('#status').selectOption('Proposal')
  await expect(page.locator('#empty')).toBeVisible()
  await page.locator('#reset').click()
  await page.locator('#sort').selectOption('Newest')
  await expect(cards.first()).toHaveAttribute('data-date', '2026-12')
  await page.locator('#sort').selectOption('Category')
  await expect(cards.first()).toHaveAttribute('data-tags', /^AI/)
  await page.locator('#reset').click()
  await page.getByRole('button', { name: 'Featured' }).click()
  await expect(cards).toHaveCount(4)
  await cards.first().focus()
  await page.keyboard.press('Enter')
  await page.waitForURL('**/projects/uwearnova/')
  await page.reload()
  await expect(page.locator('h1')).toHaveText('UWearNova')
})
test('mobile menu, dark mode, download', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 810 })
  await page.goto('./')
  await page.locator('#theme').click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(axe.violations.map((v) => v.id)).toEqual([])
  await page.locator('#menu').click()
  await page.keyboard.press('Escape')
  await expect(page.locator('nav')).toBeHidden()
  await page.locator('#menu').click()
  await page.locator('nav').getByText('Résumé').click()
  const promise = page.waitForEvent('download')
  await page.locator('[download]').click()
  const file = await promise
  expect(
    readFileSync(await file.path()).equals(readFileSync('public/' + file.suggestedFilename())),
  ).toBeTruthy()
})

test('project evidence and directory counts', async ({ page }) => {
  await page.goto('./projects/')
  for (const group of ['All', 'Additional', 'Archive', 'Research']) {
    await page.locator('[data-scope]').filter({ hasText: group }).click()
    await expect(page.locator('#list a:visible')).toHaveCount(
      projects.filter((p) => group === 'All' || p.group === group).length,
    )
  }
  for (const p of projects.filter((item) => item.images.length)) {
    await page.goto('./projects/' + p.slug + '/')
    for (const shot of await page.locator('.shot').all()) {
      const href = await shot.getAttribute('href')
      expect(href).toBeTruthy()
      const response = await page.request.get(String(href))
      expect(response.headers()['content-type']).toContain('image/webp')
    }
  }
  await page.goto('./contact/')
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(1)
  await expect(page.locator('form')).toHaveCount(0)
})
