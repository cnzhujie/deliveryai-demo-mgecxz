import { test, expect, type Page } from '@playwright/test'

/** 推荐菜卡片的预期信息：顺序与 src/data/menu.ts 中 products 声明顺序一致。 */
const RECOMMENDED_CARDS = [
  { name: '鎏金番茄鸳鸯锅', price: '¥68.00', badge: '人气 No.1' },
  { name: '牛油麻辣锅', price: '¥59.00', badge: '招牌' },
  { name: '琥珀嫩牛肉', price: '¥42.00', badge: '主厨推荐' },
  { name: '鲜虾滑', price: '¥39.00', badge: '新品' },
]

const recommendList = (page: Page) => page.getByRole('list', { name: /今日招牌推荐|Today's Signature Picks/ })

/** 从首页选择 A08 桌台并进入菜单视图（无推荐意图，走既有 welcome 流程）。 */
async function enterMenu(page: Page) {
  await page.goto('/')
  await page.locator('#home-table-select').getByRole('button', { name: /A08 ·/ }).first().click()
  await page.getByRole('button', { name: /进入点餐|Enter/ }).click()
}

test.describe('首页首屏推荐菜 - E2E 验收测试', () => {
  test('REC-001: 桌面 1440×900 首屏直接展示 4 道推荐菜、信息完整且快速进入可见', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')

    await expect(page.getByRole('heading', { name: '今日招牌推荐' })).toBeVisible()
    const cards = recommendList(page).getByRole('button')
    await expect(cards).toHaveCount(4)

    // REQ-HR-02/04：顺序 + 图片/名称/价格/推荐标识逐张核对
    for (let index = 0; index < RECOMMENDED_CARDS.length; index += 1) {
      const expected = RECOMMENDED_CARDS[index]
      const card = cards.nth(index)
      await expect(card).toContainText(expected.name)
      await expect(card).toContainText(expected.price)
      await expect(card).toContainText(expected.badge)
      await expect(card.locator('img')).toHaveAttribute('alt', expected.name)
      await expect(card).toBeInViewport({ ratio: 1 })
    }

    // REQ-HR-01/08：既有「快速进入」主按钮仍在首屏内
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
    // REQ-HR-05：不得用示例桌台代替用户选择，必须停留首页等待选桌
    await expect(page).toHaveURL(/#\/home$/)
    await expect(page.getByRole('dialog')).toHaveCount(0)
    const prompt = page.getByRole('status').filter({ hasText: '请先选择桌台' })
    await expect(prompt).toBeVisible()
    await expect(prompt).toBeInViewport()
    await expect(page.locator('#home-table-select div.grid')).toHaveClass(/ring-2/)

    await page.locator('#home-table-select').getByRole('button', { name: /A08 ·/ }).first().click()
    await expect(page).toHaveURL(/#\/menu$/)
    // 用 dialog 作用域断言详情弹窗，避免命中菜单列表中的同名标题
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('heading', { name: '鎏金番茄鸳鸯锅' })).toBeVisible()
    await expect(dialog.getByRole('button', { name: '加入本桌购物车' })).toBeVisible()
  })

  test('REC-004: 已绑桌台返回首页点击推荐菜直达菜单详情', async ({ page }) => {
    await enterMenu(page)
    await expect(page).toHaveURL(/#\/menu$/)
    await page.goBack()
    await page.goBack()
    await expect(page).toHaveURL(/#\/home$/)

    await page.getByRole('button', { name: /琥珀嫩牛肉/ }).click()
    await expect(page).toHaveURL(/#\/menu$/)
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('heading', { name: '琥珀嫩牛肉' })).toBeVisible()
    await expect(dialog.getByRole('button', { name: '加入本桌购物车' })).toBeVisible()
  })

  test('REC-005: 推荐菜售罄时置灰、显示今日售罄且不可点击，其余推荐不受影响', async ({ page }) => {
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
    await expect(page.getByRole('dialog')).toHaveCount(0)

    // REQ-HR-06：售罄只影响该卡片，其余推荐仍可点击
    await expect(page.getByRole('button', { name: /鎏金番茄鸳鸯锅/ })).toBeEnabled()
  })

  test('REC-006: 英文环境下推荐区文案与菜品名称同步切换', async ({ page }) => {
    await page.addInitScript(() => {
      try { localStorage.setItem('i18nextLng', 'en') } catch { /* ignore */ }
    })
    await page.goto('/')

    await expect(page.getByRole('heading', { name: "Today's Signature Picks" })).toBeVisible()
    const cards = recommendList(page).getByRole('button')
    await expect(cards).toHaveCount(4)
    await expect(cards.filter({ hasText: 'Golden Tomato Dual-Flavor Pot' })).toHaveCount(1)
    await expect(cards.filter({ hasText: 'Amber Tender Beef' })).toHaveCount(1)
    await expect(cards.nth(0)).toContainText('Top Pick')
    await expect(cards.nth(0)).toContainText('¥68.00')
  })

  test('REC-007: 普通选桌流程保持进入欢迎页，不受推荐菜影响', async ({ page }) => {
    await page.goto('/')
    await page.locator('#home-table-select').getByRole('button', { name: /B12 ·/ }).first().click()
    await expect(page).toHaveURL(/#\/welcome$/)
    await expect(page.getByRole('button', { name: /进入点餐|Enter/ })).toBeVisible()
  })

  test('REC-008: 深链接 #/menu 自动绑定示例桌台但不自动打开任何菜品详情', async ({ page }) => {
    await page.goto('/#/menu')

    await expect(page).toHaveURL(/#\/menu$/)
    await expect(page.getByRole('dialog')).toHaveCount(0)
    // 菜单列表本身正常渲染（article 卡片为既有结构）
    await expect(page.locator('article').first()).toBeVisible()
  })

  test('REC-009: 刷新首页回到未绑桌台态，点击推荐菜仍先提示选桌', async ({ page }) => {
    await page.goto('/')
    await page.locator('#home-table-select').getByRole('button', { name: /A08 ·/ }).first().click()
    await expect(page).toHaveURL(/#\/welcome$/)

    // 整页重新加载：内存态（桌台/待点菜品）重置
    await page.goto('/')
    await expect(page).toHaveURL(/#\/home$/)
    await page.getByRole('button', { name: /鲜虾滑/ }).click()
    await expect(page).toHaveURL(/#\/home$/)
    await expect(page.getByRole('status').filter({ hasText: '请先选择桌台' })).toBeVisible()
  })
})
