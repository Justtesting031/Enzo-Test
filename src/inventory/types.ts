export interface ProductDraft {
  name: string
  category: string
  /** How it is counted, e.g. bottle, pack, box */
  unit: string
  /** What the business pays for one unit */
  cost: number
  /** What the customer pays for one unit */
  price: number
}

export interface Product extends ProductDraft {
  id: string
  createdAt: number
}

export const movementTypes = [
  { id: 'in', label: 'Stock in' },
  { id: 'out', label: 'Stock out' },
  { id: 'count', label: 'Count correction' },
] as const

export type MovementType = (typeof movementTypes)[number]['id']

/** One change to a product's stock. The stock on hand is the sum of these. */
export interface Movement {
  id: string
  productId: string
  type: MovementType
  /** Signed: negative when stock leaves */
  change: number
  note: string
  /** Stock out that was lost, damaged or expired. Stock out without this was sold. */
  lost?: boolean
  at: number
}

export interface InventoryData {
  products: Product[]
  movements: Movement[]
}

export const stockStatuses = [
  { id: 'ok', label: 'In stock' },
  { id: 'out', label: 'Out of stock' },
] as const

export type StockStatus = (typeof stockStatuses)[number]['id']

export interface StockedProduct extends Product {
  onHand: number
  status: StockStatus
  /** Stock on hand at cost */
  value: number
}
