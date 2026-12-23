import type { Movement } from './types'

export const ranges = [
  { id: '7d', label: 'Last 7 days', buckets: 7, days: 1 },
  { id: '4w', label: 'Last 4 weeks', buckets: 4, days: 7 },
  { id: '12w', label: 'Last 12 weeks', buckets: 12, days: 7 },
] as const

export type Range = (typeof ranges)[number]

export interface Period {
  start: Date
  /** Last day included */
  end: Date
  stockIn: number
  stockOut: number
}

/**
 * Units in and out per day or per 7 days, ending today. Count corrections are
 * left out: they fix the records, no goods moved.
 */
export function getPeriods(movements: Movement[], range: Range, today: Date): Period[] {
  // Built from calendar days, so clock changes don't shift anything.
  const daysAgo = (days: number) =>
    new Date(today.getFullYear(), today.getMonth(), today.getDate() - days)

  return Array.from({ length: range.buckets }, (_, index) => {
    const left = range.buckets - 1 - index
    const start = daysAgo((left + 1) * range.days - 1)
    const end = daysAgo(left * range.days)
    const after = daysAgo(left * range.days - 1)
    let stockIn = 0
    let stockOut = 0
    for (const { type, change, at } of movements) {
      if (at < start.getTime() || at >= after.getTime()) continue
      if (type === 'in') stockIn += change
      else if (type === 'out') stockOut -= change
    }
    return { start, end, stockIn, stockOut }
  })
}

/** Units out per product since `start`, largest first. */
export function getTopMovers(movements: Movement[], start: Date, limit: number) {
  const totals = new Map<string, number>()
  for (const { productId, type, change, at } of movements) {
    if (type !== 'out' || at < start.getTime()) continue
    totals.set(productId, (totals.get(productId) ?? 0) - change)
  }
  return [...totals]
    .map(([productId, units]) => ({ productId, units }))
    .sort((a, b) => b.units - a.units)
    .slice(0, limit)
}

/** Round axis values from 0 to at least `max`. */
export function getTicks(max: number) {
  const rough = Math.max(max, 4) / 4
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 5, 10].map((n) => n * power).find((n) => n >= rough) ?? rough
  return Array.from({ length: Math.ceil(Math.max(max, 4) / step) + 1 }, (_, n) => n * step)
}
