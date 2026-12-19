import type { Mark } from './api'
import { dayKey, formatDayLabel } from './format'

export type Group = { key: string; label: string; total: number; items: Mark[] }

/** Agrupa os quadrinhos marcados por dia, do mais novo para o mais antigo */
export function groupByDay(marks: Mark[], now = new Date()): Group[] {
  const sorted = [...marks].sort((a, b) => b.marked_at.localeCompare(a.marked_at))
  const groups: Group[] = []
  for (const m of sorted) {
    const key = dayKey(m.marked_at)
    let g = groups[groups.length - 1]
    if (!g || g.key !== key) {
      g = { key, label: formatDayLabel(m.marked_at, now), total: 0, items: [] }
      groups.push(g)
    }
    g.items.push(m)
    g.total += m.number
  }
  return groups
}
