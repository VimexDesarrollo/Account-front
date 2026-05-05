import { test, expect } from '@playwright/test'

const LEVELS = [
  { level: 0, url: '/e2e-fixture/level-0', desc: 'SheetGrid solo' },
  { level: 1, url: '/e2e-fixture/level-1', desc: '+ wrapper SheetPicker' },
  { level: 2, url: '/e2e-fixture/level-2', desc: '+ wrapper DriveRowPickerModal' },
  { level: 3, url: '/e2e-fixture/level-3', desc: '+ ChainStepPanel (overflow:clip)' },
  { level: 4, url: '/e2e-fixture/level-4', desc: '+ Modal completo' },
]

for (const { url, desc } of LEVELS) {
  test(`sticky header — nivel ${desc}`, async ({ page }) => {
    await page.goto(url)
    await page.waitForSelector('#header-row')

    const header = page.locator('#header-row')
    const container = page.locator('#scroll-container')

    const before = await header.boundingBox()

    await container.evaluate(el => { el.scrollTop = 200 })
    await page.waitForTimeout(100)

    const after = await header.boundingBox()

    // Si el header se mueve más de 2px, el sticky está roto en este nivel
    expect(after!.y, `Header se movió en: ${desc}`).toBeCloseTo(before!.y, 0)
  })
}
