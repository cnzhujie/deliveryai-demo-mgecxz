import { describe, expect, it } from 'vitest'
import { initialState, orderReducer } from './orderReducer'
import type { AppState } from '@/types'

const baseState = (): AppState => ({ ...initialState })

describe('orderReducer 首页推荐菜状态机', () => {
  it('HOME-UT-005: 未绑桌台点击推荐菜只记录待点意图，停留在首页', () => {
    const next = orderReducer(baseState(), { type: 'OPEN_RECOMMENDED', productId: 'p1' })

    expect(next).toMatchObject({ view: 'home', table: null, pendingProductId: 'p1' })
  })

  it('HOME-UT-006: 无待点意图时普通选桌保持进入欢迎页', () => {
    const next = orderReducer(baseState(), { type: 'BIND_TABLE', table: 'B12' })

    expect(next).toMatchObject({ table: 'B12', view: 'welcome', pendingProductId: null })
  })

  it('HOME-UT-007: 有待点意图时选桌跳过欢迎页直达菜单，并保留意图等待菜单消费', () => {
    const withIntent = orderReducer(baseState(), { type: 'OPEN_RECOMMENDED', productId: 'p3' })
    const next = orderReducer(withIntent, { type: 'BIND_TABLE', table: 'A08' })

    expect(next).toMatchObject({ table: 'A08', view: 'menu', pendingProductId: 'p3' })
  })

  it('HOME-UT-008: 已绑桌台点击推荐菜直接进入菜单详情', () => {
    const bound = { ...baseState(), table: 'A08' }
    const next = orderReducer(bound, { type: 'OPEN_RECOMMENDED', productId: 'p5' })

    expect(next).toMatchObject({ table: 'A08', view: 'menu', pendingProductId: 'p5' })
  })

  it('HOME-UT-009: 连续点击不同推荐菜时后写覆盖前值', () => {
    const first = orderReducer(baseState(), { type: 'OPEN_RECOMMENDED', productId: 'p1' })
    const second = orderReducer(first, { type: 'OPEN_RECOMMENDED', productId: 'p2' })

    expect(second.pendingProductId).toBe('p2')
  })

  it('HOME-UT-010: 消费待点意图后清空，重复清理幂等返回同一状态引用', () => {
    const withIntent = { ...baseState(), pendingProductId: 'p2' }
    const cleared = orderReducer(withIntent, { type: 'CLEAR_PENDING_PRODUCT' })

    expect(cleared.pendingProductId).toBeNull()
    expect(orderReducer(cleared, { type: 'CLEAR_PENDING_PRODUCT' })).toBe(cleared)
  })

  it('HOME-UT-011: RESET 回到初始状态并清空桌台与待点意图', () => {
    const dirty = { ...baseState(), table: 'A08', view: 'menu' as const, pendingProductId: 'p1' }
    const next = orderReducer(dirty, { type: 'RESET' })

    expect(next).toMatchObject({ view: 'home', table: null, pendingProductId: null })
  })
})
