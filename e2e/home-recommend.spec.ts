import { test, expect, type Page } from '@playwright/test'

const RECOMMENDED_NAMES = ['鎏金番茄鸳鸯锅', '牛油麻辣锅', '琥珀嫩牛肉', '鲜虾滑']

const recommendList = (page: Page) => page.getByRole('list', { name: /今日招牌推荐|Today's Signature Picks/ })

/** 从首页选择 A08 桌台并进入菜单视图。 */
async function enterMenu(page: Page) {
  await page.goto('/')
  await page.locator('#home-table-select').getByRole('button', { name: /A08 ·/ }).first().click()
  await page.getByRole('button', { name: /进入点餐|Enter/ }).click()
}

test.describe('首页首屏推荐菜 - E2E 验收测试', () => {
  test('REC-001: 桌面 1440×900 首屏直接展示 4 道推荐菜且快速进入可见', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')

    await expect(page.getByRole('heading', { name: '今日招牌推荐' })).toBeVisible()
    const cards = recommendList(page).getByRole('button')
    await expect(cards).toHaveCount(4)
    for (const name of RECOMMENDED_NAMES) {
      await expect(cards.filter({ hasText: name })).toHaveCount(1)
    }
    for (let index = 0; index < 4; index += 1) {
      await expect(cards.nth(index)).toBeInViewport({ ratio: 1 })
    }
    await expect(page.getByRole('button', { name: /快速进入 A08 桌/ })).toBeInViewport()
  })

  test('REC-002: 移动端 390×844 推荐区首屏可见并支持横向滑动到第 4 张', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')

    const list = recommendList(page)
    const cards = list.getByRole('button')
    await expect(cards).toHaveCount(4)
    await expect(cards.nth(0)).toBeInViewport({ ratio: 1 })
    await expect(cards.nth(1)).toBeInViewport({ ratio: 1 })
    await expect(cards.nth(2)).not.toBeInViewport()

    const scrollable = await list.evaluate((element) => element.scrollWidth > element.clientWidth)
    expect(scrollable).toBe(true)
    await list.evaluate((element) => { element.scrollLeft = element.scrollWidth })
    await expect(cards.nth(3)).toBeInViewport({ ratio: 1 })
  })

  test('REC-003: 未绑桌台点击推荐菜先提示选桌，选定后进入菜单并打开该菜详情', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')

    await page.getByRole('button', { name: /鎏金番茄鸳鸯锅/ }).click()
    await expect(page).toHaveURL(/#\/home$/)
    const prompt = page.getByRole('status').filter({ hasText: '请先选择桌台' })
    await expect(prompt).toBeVisible()
    await expect(prompt).toBeInViewport()
    await expect(page.locator('#home-table-select div.grid')).toHaveClass(/ring-2/)

    await page.locator('#home-table-select').getByRole('button', { name: /A08 ·/ }).first().click()
    await expect(page).toHaveURL(/#\/menu$/)
    await expect(page.getByRole('heading', { name: '鎏金番茄鸳鸯锅' })).toBeVisible()
  })

  test('REC-004: 已绑桌台返回首页点击推荐菜直达菜单详情', async ({ page }) => {
    await enterMenu(page)
    await expect(page).toHaveURL(/#\/menu$/)
    await page.goBack()
    await page.goBack()
    await expect(page).toHaveURL(/#\/home$/)

    await page.getByRole('button', { name: /琥珀嫩牛肉/ }).click()
    await expect(page).toHaveURL(/#\/menu$/)
    await expect(page.getByRole('heading', { name: '琥珀嫩牛肉' })).toBeVisible()
  })

  test('REC-005: 推荐菜售罄时置灰、显示今日售罄且不可点击', async ({ page }) => {
    await enterMenu(page)

    await page.getByRole('button', { name: '演示控制台' }).click()
    await page.getByRole('dialog').getByRole('button', { name: '琥珀嫩牛肉' }).click()
    await page.getByRole('button', { name: '完成设置' }).click()

    await page.goBack()
    await page.goBack()
    await expect(page).toHaveURL(/#\/home$/)

    const card = page.getByRole('button', { name: /琥珀嫩牛肉/ })
    await expect(card).toBeDisabled()
    await expect(card).toContainText('今日售罄')
    await card.dispatchEvent('click')
    await expect(page).toHaveURL(/#\/home$/)
    await expect(page.getByRole('heading', { name: '琥珀嫩牛肉' })).toHaveCount(0)
  })

  test("REC-006: 英文环境下推荐区文案与菜品名称同步切换", async ({ page }) => {
    await page.addInitScript(() => {
      try { localStorage.setItem('i18nextLng', 'en') } catch { /* ignore */ }
    })
    await page.goto('/')

    await expect(page.getByRole('heading', { name: "Today's Signature Picks" })).toBeVisible()
    const cards = recommendList(page).getByRole('button')
    await expect(cards).toHaveCount(4)
    await expect(cards.filter({ hasText: 'Golden Tomato Dual-Flavor Pot' })).toHaveCount(1)
    await expect(cards.filter({ hasText: 'Amber Tender Beef' })).toHaveCount(1)
  })

  test('REC-007: 普通选桌流程保持进入欢迎页，不受推荐菜影响', async ({ page }) => {
    await page.goto('/')
    await page.locator('#home-table-select').getByRole('button', { name: /B12 ·/ }).first().click()
    await expect(page).toHaveURL(/#\/welcome$/)
    await expect(page.getByRole('button', { name: /进入点餐|Enter/ })).toBeVisible()
  })
})
