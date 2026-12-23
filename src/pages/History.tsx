import { useState } from 'react'
import { SearchIcon } from '../components/Icons'
import Welcome from '../components/Welcome'
import { formatChange, formatFullDay, formatTime } from '../format'
import { useInventory } from '../inventory/store'
import { movementTypes, type Movement } from '../inventory/types'

const PAGE_SIZE = 50

export default function History() {
  const { products, movements } = useInventory()
  const [search, setSearch] = useState('')
  const [type, setType] = useState('')
  const [limit, setLimit] = useState(PAGE_SIZE)

  const byId = new Map(products.map((item) => [item.id, item]))
  const query = search.trim().toLowerCase()
  const found = movements
    .filter((item) => {
      const product = byId.get(item.productId)
      return (
        product &&
        (!type || item.type === type) &&
        `${product.name} ${item.note}`.toLowerCase().includes(query)
      )
    })
    .sort((a, b) => b.at - a.at)

  const days = new Map<string, Movement[]>()
  for (const item of found.slice(0, limit)) {
    const day = formatFullDay(item.at)
    days.set(day, [...(days.get(day) ?? []), item])
  }

  return (
    <>
      <header className="page-header">
        <h1>Stock history</h1>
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
                aria-label="Search history"
                placeholder="Search product or note"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value)
                  setLimit(PAGE_SIZE)
                }}
              />
            </div>
            <select
              aria-label="Type of change"
              value={type}
              onChange={(event) => {
                setType(event.target.value)
                setLimit(PAGE_SIZE)
              }}
            >
              <option value="">All changes</option>
              {movementTypes.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {found.length === 0 && (
            <div className="empty panel">
              <h2>{movements.length === 0 ? 'No stock changes yet' : 'No changes match'}</h2>
              <p className="muted">
                {movements.length === 0
                  ? 'Use Update stock on a product to record goods coming in or going out.'
                  : 'Try another search or type.'}
              </p>
            </div>
          )}

          {[...days].map(([day, items]) => (
            <section key={day} className="history-day">
              <h2>{day}</h2>
              <ul className="panel history-list">
                {items.map((item) => (
                  <li key={item.id}>
                    <span className="history-what">
                      <strong>{byId.get(item.productId)?.name}</strong>
                      <span className="muted small">
                        {[
                          movementTypes.find(({ id }) => id === item.type)?.label,
                          item.type === 'out' && (item.lost ? 'Lost or damaged' : 'Sold'),
                          item.note,
                          formatTime(item.at),
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    </span>
                    <strong className="number">{formatChange(item.change)}</strong>
                  </li>
                ))}
              </ul>
            </section>
          ))}

          {found.length > limit && (
            <button
              type="button"
              className="button show-more"
              onClick={() => setLimit(limit + PAGE_SIZE)}
            >
              Show older changes
            </button>
          )}
        </>
      )}
    </>
  )
}
