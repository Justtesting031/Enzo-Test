import { useMemo, useSyncExternalStore } from 'react'
import {
  movementTypes,
  type InventoryData,
  type Movement,
  type MovementType,
  type Product,
  type ProductDraft,
  type StockedProduct,
} from './types'

const STORAGE_KEY = 'enzo-inventory.data'
const EMPTY: InventoryData = { products: [], movements: [] }

function hasFields(value: unknown, strings: string[], numbers: string[]) {
  if (typeof value !== 'object' || value === null) return false
  const item = value as Record<string, unknown>
  return (
    strings.every((field) => typeof item[field] === 'string') &&
    numbers.every((field) => Number.isFinite(item[field]))
  )
}

function isProduct(value: unknown): value is Product {
  return hasFields(
    value,
    ['id', 'name', 'category', 'unit'],
    ['cost', 'price', 'createdAt'],
  )
}

function isMovement(value: unknown): value is Movement {
  return (
    hasFields(value, ['id', 'productId', 'type', 'note'], ['change', 'at']) &&
    movementTypes.some((type) => type.id === (value as Movement).type)
  )
}

function read(): InventoryData {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) return EMPTY
    const data = JSON.parse(raw) as Partial<InventoryData> | null
    if (
      Array.isArray(data?.products) &&
      Array.isArray(data.movements) &&
      data.products.every(isProduct) &&
      data.movements.every(isMovement)
    ) {
      return { products: data.products, movements: data.movements }
    }
  } catch {
    // Unreadable data is handled below.
  }
  // Keep a copy of anything we can't read, so the next save doesn't destroy it.
  try {
    if (raw !== null) localStorage.setItem(`${STORAGE_KEY}.unreadable`, raw)
  } catch {
    // Storage is blocked or full.
  }
  return EMPTY
}

let data = read()
const listeners = new Set<() => void>()

function publish(next: InventoryData) {
  data = next
  listeners.forEach((listener) => listener())
}

// Pick up changes made in another tab.
window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY || event.key === null) publish(read())
})

/** Returns false if the browser refused to save; nothing changes in that case. */
function update(change: (current: InventoryData) => InventoryData) {
  const next = change(read())
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    return false
  }
  publish(next)
  return true
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

// Not crypto.randomUUID: it is missing when a phone opens the app over plain http.
function newId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

function withStock({ products, movements }: InventoryData): StockedProduct[] {
  const totals = new Map<string, number>()
  for (const { productId, change } of movements) {
    totals.set(productId, (totals.get(productId) ?? 0) + change)
  }
  return products.map((product) => {
    const onHand = totals.get(product.id) ?? 0
    return {
      ...product,
      onHand,
      status: onHand > 0 ? 'ok' : 'out',
      value: onHand * product.cost,
    }
  })
}

export function byLowestStock(a: StockedProduct, b: StockedProduct) {
  return a.onHand - b.onHand || a.name.localeCompare(b.name)
}

export function useInventory() {
  const current = useSyncExternalStore(subscribe, () => data)
  return useMemo(
    () => ({ products: withStock(current), movements: current.movements }),
    [current],
  )
}

export function addProduct(draft: ProductDraft, openingStock: number) {
  const now = Date.now()
  const product: Product = { ...draft, id: newId(), createdAt: now }
  return update(({ products, movements }) => ({
    products: [...products, product],
    movements:
      openingStock > 0
        ? [
            ...movements,
            {
              id: newId(),
              productId: product.id,
              type: 'in',
              change: openingStock,
              note: 'Opening stock',
              at: now,
            },
          ]
        : movements,
  }))
}

export function editProduct(id: string, draft: ProductDraft) {
  return update((current) => ({
    ...current,
    products: current.products.map((item) => (item.id === id ? { ...item, ...draft } : item)),
  }))
}

/** Deletes a product and its history. Returns an undo function, or null if not saved. */
export function deleteProduct(id: string) {
  const products = data.products.filter((item) => item.id === id)
  const movements = data.movements.filter((item) => item.productId === id)
  const deleted = update((current) => ({
    products: current.products.filter((item) => item.id !== id),
    movements: current.movements.filter((item) => item.productId !== id),
  }))
  return deleted ? () => addAll({ products, movements }) : null
}

export function addMovement(
  productId: string,
  type: MovementType,
  change: number,
  note: string,
  lost = false,
) {
  const movement: Movement = { id: newId(), productId, type, change, note, at: Date.now() }
  if (lost) movement.lost = true
  return update((current) => ({ ...current, movements: [...current.movements, movement] }))
}

export function addAll(added: InventoryData) {
  return update(({ products, movements }) => ({
    products: [...products, ...added.products],
    movements: [...movements, ...added.movements],
  }))
}

/** Sample products are recognized by their id, so removing them never touches real ones. */
export const SAMPLE_PREFIX = 'sample-'

export function removeSamples() {
  return update(({ products, movements }) => ({
    products: products.filter((item) => !item.id.startsWith(SAMPLE_PREFIX)),
    movements: movements.filter((item) => !item.productId.startsWith(SAMPLE_PREFIX)),
  }))
}
