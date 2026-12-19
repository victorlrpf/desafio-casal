import { describe, expect, it } from 'vitest'
import { groupByDay } from './history'
import type { Mark } from './api'

const mark = (number: number, marked_at: string, user_id = 'a'): Mark => ({
  couple_id: 'c',
  user_id,
  number,
  marked_at,
})

describe('groupByDay', () => {
  it('agrupa por dia, do mais novo ao mais antigo, com o total de cada dia', () => {
    const now = new Date(2026, 11, 19, 12)
    const groups = groupByDay(
      [
        mark(10, new Date(2026, 11, 18, 9).toISOString()),
        mark(57, new Date(2026, 11, 19, 10).toISOString(), 'b'),
        mark(3, new Date(2026, 11, 19, 8).toISOString()),
        mark(200, new Date(2026, 10, 2, 8).toISOString()),
      ],
      now,
    )
    expect(groups.map((g) => g.label)).toEqual(['Hoje', 'Ontem', '2 de novembro'])
    expect(groups[0].total).toBe(60)
    expect(groups[0].items.map((m) => m.number)).toEqual([57, 3])
  })

  it('lista vazia', () => {
    expect(groupByDay([])).toEqual([])
  })
})
