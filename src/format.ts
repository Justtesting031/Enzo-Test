import { CURRENCY } from './config'

// The narrow symbol is ₱ everywhere; some regions would otherwise show "PHP".
const money = new Intl.NumberFormat(undefined, {
  style: 'currency',
  currency: CURRENCY,
  currencyDisplay: 'narrowSymbol',
})
const wholeMoney = new Intl.NumberFormat(undefined, {
  style: 'currency',
  currency: CURRENCY,
  currencyDisplay: 'narrowSymbol',
  maximumFractionDigits: 0,
})
const number = new Intl.NumberFormat()
const compact = new Intl.NumberFormat(undefined, { notation: 'compact' })
const day = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' })
const fullDay = new Intl.DateTimeFormat(undefined, {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
})
const time = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' })

export const CURRENCY_SYMBOL =
  money.formatToParts(0).find(({ type }) => type === 'currency')?.value ?? CURRENCY
export const formatMoney = (value: number) => money.format(value)
export const formatWholeMoney = (value: number) => wholeMoney.format(value)
export const formatNumber = (value: number) => number.format(value)
export const formatTick = (value: number) =>
  value >= 10_000 ? compact.format(value) : number.format(value)
export const formatChange = (value: number) =>
  value > 0 ? `+${number.format(value)}` : `\u2212${number.format(-value)}`
export const formatDay = (value: Date | number) => day.format(value)
export const formatFullDay = (value: Date | number) => fullDay.format(value)
export const formatTime = (value: number) => time.format(value)
