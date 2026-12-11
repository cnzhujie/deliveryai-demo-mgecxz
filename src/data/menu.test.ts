import { describe, expect, it } from 'vitest'
import { getProduct, products, recommendedProducts } from './menu'

const RECOMMENDED_BADGES = ['menu.badge.popular', 'menu.badge.signature', 'menu.badge.chef', 'menu.badge.new']

describe('recommendedProducts 首页推荐口径', () => {
  it('HOME-UT-001: 仅收录四类招牌标识菜品，按数据顺序最多 4 道', () => {
    expect(recommendedProducts.map((product) => product.id)).toEqual(['p1', 'p2', 'p3', 'p5'])
    expect(recommendedProducts).toHaveLength(4)
    recommendedProducts.forEach((product) => expect(RECOMMENDED_BADGES).toContain(product.badge))
  })

  it('HOME-UT-002: 筛选结果与「badge 命中 + 保持原顺序 + slice(0,4)」契约一致', () => {
    const expected = products
      .filter((product) => !!product.badge && RECOMMENDED_BADGES.includes(product.badge))
      .slice(0, 4)
    expect(recommendedProducts).toEqual(expected)
  })

  it('HOME-UT-003: 无标识菜品永不进入推荐区', () => {
    const recommendedIds = recommendedProducts.map((product) => product.id)
    products.filter((product) => !product.badge).forEach((product) => {
      expect(recommendedIds).not.toContain(product.id)
    })
  })
})

describe('getProduct 菜品查询', () => {
  it('HOME-UT-004: 按 id 返回菜品，未知 id 返回 undefined', () => {
    expect(getProduct('p1')?.name).toBe('menu.p1.name')
    expect(getProduct('not-exist')).toBeUndefined()
  })
})
