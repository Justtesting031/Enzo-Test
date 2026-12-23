import { formatChange, formatFullDay, formatMoney, formatNumber } from '../format'
import { getTopMovers } from './report'
import type { Movement, StockedProduct } from './types'

const count = (value: number, one: string, many = `${one}s`) =>
  `${formatNumber(value)} ${value === 1 ? one : many}`

function listNames(names: string[], limit = 5) {
  const rest = names.length - limit
  return names.slice(0, limit).join(', ') + (rest > 0 ? ` and ${rest} more` : '')
}

export interface Summary {
  title: string
  lines: { label: string; text: string }[]
}

/** What happened from the start of `from` to the end of `to`, both local calendar days. */
export function summarize(
  products: StockedProduct[],
  movements: Movement[],
  from: Date,
  to: Date,
): Summary {
  const start = from.getTime()
  const end = new Date(to.getFullYear(), to.getMonth(), to.getDate() + 1).getTime()
  const byId = new Map(products.map((item) => [item.id, item]))
  const upToEnd = movements.filter((item) => item.at < end)
  const inRange = upToEnd.filter((item) => item.at >= start)

  const describe = (
    matches: (item: Movement) => boolean,
    price: 'cost' | 'price',
    priceLabel: string,
  ) => {
    const items = inRange.filter(matches)
    if (items.length === 0) return 'None'
    const units = items.reduce((sum, item) => sum + Math.abs(item.change), 0)
    const value = items.reduce(
      (sum, item) => sum + Math.abs(item.change) * (byId.get(item.productId)?.[price] ?? 0),
      0,
    )
    const affected = new Set(items.map((item) => item.productId)).size
    return `${count(units, 'unit')} of ${count(affected, 'product')}, ${formatMoney(value)} ${priceLabel}`
  }

  const lines = [
    { label: 'Stock in', text: describe(({ type }) => type === 'in', 'cost', 'at cost') },
    {
      label: 'Sold',
      text: describe(({ type, lost }) => type === 'out' && !lost, 'price', 'at selling price'),
    },
    {
      label: 'Lost or damaged',
      text: describe(({ type, lost }) => type === 'out' && Boolean(lost), 'cost', 'at cost'),
    },
  ]

  const top = getTopMovers(inRange, from, 3)
  if (top.length > 0) {
    lines.push({
      label: 'Most units out',
      text: top
        .map(({ productId, units }) => `${byId.get(productId)?.name} (${formatNumber(units)})`)
        .join(', '),
    })
  }

  const corrections = inRange.filter((item) => item.type === 'count')
  if (corrections.length > 0) {
    const net = corrections.reduce((sum, item) => sum + item.change, 0)
    lines.push({
      label: 'Count corrections',
      text: `${formatNumber(corrections.length)}, ${net === 0 ? 'no net change' : `${formatChange(net)} units overall`}`,
    })
  }

  const added = products.filter((item) => item.createdAt >= start && item.createdAt < end)
  if (added.length > 0) {
    lines.push({ label: 'New products', text: listNames(added.map((item) => item.name)) })
  }

  // Stock as it was when the period ended, which may be long ago.
  const totals = new Map<string, number>()
  for (const { productId, change } of upToEnd) {
    totals.set(productId, (totals.get(productId) ?? 0) + change)
  }
  const existing = products.filter((item) => item.createdAt < end)
  const onHand = (item: StockedProduct) => totals.get(item.id) ?? 0
  const units = existing.reduce((sum, item) => sum + onHand(item), 0)
  const value = existing.reduce((sum, item) => sum + onHand(item) * item.cost, 0)
  const out = existing.filter((item) => onHand(item) <= 0).map((item) => item.name)
  lines.push(
    { label: 'On hand at the end', text: `${count(units, 'unit')}, ${formatMoney(value)} at cost` },
    { label: 'Out of stock at the end', text: out.length > 0 ? listNames(out) : 'None' },
  )

  const sameDay = from.getTime() === to.getTime()
  return {
    title: sameDay ? formatFullDay(from) : `${formatFullDay(from)} to ${formatFullDay(to)}`,
    lines,
  }
}

export function toText(heading: string, { title, lines }: Summary) {
  return [heading, title, '', ...lines.map(({ label, text }) => `${label}: ${text}`)].join('\n')
}
