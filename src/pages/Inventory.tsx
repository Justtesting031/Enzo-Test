import { useState } from 'react'
import { PlusIcon, SearchIcon } from '../components/Icons'
import StatusTag from '../components/StatusTag'
import Welcome from '../components/Welcome'
import { formatMoney, formatNumber, formatWholeMoney } from '../format'
import { useActions } from '../inventory/actions'
import { byLowestStock, useInventory } from '../inventory/store'
import { stockStatuses, type StockedProduct } from '../inventory/types'
import type { PageProps } from '../pages'

const sorts = {
  name: {
    label: 'Name',
    compare: (a: StockedProduct, b: StockedProduct) => a.name.localeCompare(b.name),
  },
  stock: { label: 'Lowest stock', compare: byLowestStock },
  value: {
    label: 'Highest value',
    compare: (a: StockedProduct, b: StockedProduct) => b.value - a.value,
  },
}

export default function Inventory({ params }: PageProps) {
  const { products } = useInventory()
  const { openProduct, openStock } = useActions()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [sort, setSort] = useState<keyof typeof sorts>('name')
  // In the URL, so the dashboard can link to the out-of-stock products.
  const status = stockStatuses.find(({ id }) => id === params.get('status'))?.id ?? ''
  const setStatus = (id: string) =>
    window.location.replace(id ? `#/inventory?status=${id}` : '#/inventory')

  const categories = [...new Set(products.map((item) => item.category))].sort()
  // The chosen category disappears when its last product is deleted.
  const activeCategory = categories.includes(category) ? category : ''
  const query = search.trim().toLowerCase()
  const shown = products
    .filter(
      (item) =>
        (!status || item.status === status) &&
        (!activeCategory || item.category === activeCategory) &&
        `${item.name} ${item.category}`.toLowerCase().includes(query),
    )
    .sort(sorts[sort].compare)

  const clearFilters = () => {
    setSearch('')
    setCategory('')
    setStatus('')
  }

  return (
    <>
      <header className="page-header">
        <h1>Inventory</h1>
        {products.length > 0 && (
          <button type="button" className="button button-primary" onClick={() => openProduct()}>
            <PlusIcon />
            Add product
          </button>
        )}
      </header>

      {products.length === 0 ? (
        <Welcome />
      ) : (
        <>
          <div className="filters">
            <div className="search">
              <SearchIcon />
              <input
                type="search"
                aria-label="Search products"
                placeholder="Search name or category"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <select
              aria-label="Stock status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="">Any status</option>
              {stockStatuses.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
            <select
              aria-label="Category"
              value={activeCategory}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="">All categories</option>
              {categories.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
            <select
              aria-label="Sort by"
              value={sort}
              onChange={(event) => setSort(event.target.value as keyof typeof sorts)}
            >
              {Object.entries(sorts).map(([id, { label }]) => (
                <option key={id} value={id}>
                  Sort: {label}
                </option>
              ))}
            </select>
          </div>

          <p className="muted result-count" role="status">
            {shown.length < products.length && `${formatNumber(shown.length)} of `}
            {formatNumber(products.length)} {products.length === 1 ? 'product' : 'products'}
          </p>

          {shown.length === 0 ? (
            <div className="empty panel">
              <h2>No products match</h2>
              <button type="button" className="button" onClick={clearFilters}>
                Clear filters
              </button>
            </div>
          ) : (
            <div className="panel product-panel">
              <table className="products">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Status</th>
                    <th className="number">On hand</th>
                    <th className="number">Stock value</th>
                    <th className="number">Price</th>
                    <th>
                      <span className="visually-hidden">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((item) => (
                    <tr key={item.id}>
                      <td className="cell-name">
                        <button
                          type="button"
                          className="product-name"
                          title="Edit product"
                          onClick={() => openProduct(item.id)}
                        >
                          {item.name}
                        </button>
                        <span className="muted small">{item.category}</span>
                      </td>
                      <td className="cell-status">
                        <StatusTag status={item.status} />
                      </td>
                      <td className="cell-stock number">
                        <strong>{formatNumber(item.onHand)}</strong> {item.unit}
                      </td>
                      <td className="cell-value number">{formatWholeMoney(item.value)}</td>
                      <td className="cell-price number">
                        <span className="price-tag">{formatMoney(item.price)}</span>
                      </td>
                      <td className="cell-action">
                        <button
                          type="button"
                          className="button"
                          aria-label={`Update stock of ${item.name}`}
                          onClick={() => openStock(item.id)}
                        >
                          Update stock
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </>
  )
}
