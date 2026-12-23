import { SAMPLE_PREFIX } from './store'
import type { InventoryData, Movement, MovementType } from './types'

const DAYS = 84

/** name, category, unit, cost, price, restocked at, units sold per day, days since restocking stopped */
const catalog: [string, string, string, number, number, number, number, number][] = [
  ['Jasmine rice 5 kg', 'Groceries', 'bag', 265, 310, 30, 7, 0],
  ['Cooking oil 1 L', 'Groceries', 'bottle', 82, 98, 40, 9, 5],
  ['White sugar 1 kg', 'Groceries', 'pack', 72, 88, 40, 8, 14],
  ['Canned tuna 155 g', 'Groceries', 'can', 31, 39, 60, 14, 0],
  ['Instant noodles', 'Groceries', 'pack', 9.5, 13, 100, 24, 0],
  ['Bottled water 500 ml', 'Beverages', 'bottle', 8, 15, 120, 28, 0],
  ['Orange juice 1 L', 'Beverages', 'carton', 78, 99, 24, 5, 21],
  ['Ground coffee 250 g', 'Beverages', 'pack', 145, 189, 22, 4, 0],
  ['Bath soap 90 g', 'Personal care', 'bar', 28, 38, 50, 10, 0],
  ['Shampoo 340 ml', 'Personal care', 'bottle', 155, 199, 20, 4, 0],
  ['Toothpaste 100 ml', 'Personal care', 'tube', 68, 89, 22, 5, 5],
  ['Laundry detergent 1 kg', 'Household', 'pack', 118, 149, 25, 6, 0],
  ['Dishwashing liquid 500 ml', 'Household', 'bottle', 72, 95, 30, 6, 0],
  ['Bathroom tissue 12 rolls', 'Household', 'pack', 128, 165, 20, 5, 0],
]

/** Invented products with twelve weeks of history, for trying the app out. */
export function createSamples(): InventoryData {
  // A fixed sequence, so the samples look the same every time.
  let seed = 7
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }

  const now = new Date()
  const at = (daysAgo: number, hour: number) =>
    Math.min(
      new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo, hour).getTime(),
      now.getTime(),
    )

  const data: InventoryData = { products: [], movements: [] }
  catalog.forEach(([name, category, unit, cost, price, restockAt, perDay, stopped], n) => {
    const id = `${SAMPLE_PREFIX}${n}`
    const restock = restockAt * 3
    let onHand = 0
    const move = (type: MovementType, change: number, note: string, time: number, lost = false) => {
      onHand += change
      const movement: Movement = {
        id: `${id}-${data.movements.length}`,
        productId: id,
        type,
        change,
        note,
        at: time,
      }
      if (lost) movement.lost = true
      data.movements.push(movement)
    }

    data.products.push({
      id,
      name,
      category,
      unit,
      cost,
      price,
      createdAt: at(DAYS - 1, 8),
    })
    move('in', restock + restockAt, 'Opening stock', at(DAYS - 1, 8))
    for (let day = DAYS - 2; day >= 0; day--) {
      if (onHand <= restockAt && day >= stopped) {
        move('in', restock, 'Supplier delivery', at(day, 9))
      }
      const sold = Math.min(onHand, Math.round(perDay * (0.5 + random())))
      if (sold > 0) move('out', -sold, 'Daily sales', at(day, 18))
      if ((day + n * 5) % 23 === 0 && onHand > 0) {
        move('out', -Math.min(onHand, 2), 'Damaged', at(day, 19), true)
      }
    }
  })
  return data
}
