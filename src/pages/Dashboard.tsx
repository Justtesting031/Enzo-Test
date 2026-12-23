import { useState } from 'react'
import BarList from '../components/BarList'
import { SummaryIcon } from '../components/Icons'
import MovementChart from '../components/MovementChart'
import { StoreBanner } from '../components/Storefront'
import StatusTag from '../components/StatusTag'
import Welcome from '../components/Welcome'
import { formatNumber, formatWholeMoney } from '../format'
import { useActions } from '../inventory/actions'
import { getPeriods, getTopMovers, ranges } from '../inventory/report'
import { byLowestStock, removeSamples, SAMPLE_PREFIX, useInventory } from '../inventory/store'

const LOWEST_LIMIT = 5

export default function Dashboard() {
  const { products, movements } = useInventory()
  const { openStock, openSummary, notify, notifySaveFailed } = useActions()
  const [rangeId, setRangeId] = useState<string>('4w')

  const header = (
    <header className="page-header">
      <h1>Dashboard</h1>
      {products.length > 0 && (
        <button type="button" className="button button-primary" onClick={openSummary}>
          <SummaryIcon />
          Generate summary
        </button>
      )}
    </header>
  )
  if (products.length === 0) {
    return (
      <>
        {header}
        <Welcome />
      </>
    )
  }

  const totalValue = products.reduce((sum, item) => sum + item.value, 0)
  const totalUnits = products.reduce((sum, item) => sum + item.onHand, 0)
  const out = products.filter((item) => item.status === 'out').length
  const lowest = [...products].sort(byLowestStock).slice(0, LOWEST_LIMIT)

  const categoryValues = new Map<string, number>()
  for (const { category, value } of products) {
    categoryValues.set(category, (categoryValues.get(category) ?? 0) + value)
  }
  const categories = [...categoryValues]
    .map(([label, value]) => ({ id: label, label, value }))
    .sort((a, b) => b.value - a.value)

  const range = ranges.find(({ id }) => id === rangeId) ?? ranges[0]
  const periods = getPeriods(movements, range, new Date())
  const names = new Map(products.map((item) => [item.id, item.name]))
  const topMovers = getTopMovers(movements, periods[0].start, 6).map(({ productId, units }) => ({
    id: productId,
    label: names.get(productId) ?? 'Deleted product',
    value: units,
  }))
  const hasMovement = periods.some((period) => period.stockIn > 0 || period.stockOut > 0)

  const clearSamples = () => {
    if (removeSamples()) notify('Sample products removed')
    else notifySaveFailed()
  }

  return (
    <>
      {header}
      <StoreBanner />

      {products.some((item) => item.id.startsWith(SAMPLE_PREFIX)) && (
        <div className="notice">
          <span>These figures include made-up sample products.</span>
          <button type="button" className="button" onClick={clearSamples}>
            Remove samples
          </button>
        </div>
      )}

      <div className="stats panel">
        <div className="stat stat-main">
          <span>Stock value at cost</span>
          <strong>{formatWholeMoney(totalValue)}</strong>
        </div>
        <a className="stat" href="#/inventory">
          <span>Products</span>
          <strong>{formatNumber(products.length)}</strong>
        </a>
        <div className="stat">
          <span>Units on hand</span>
          <strong>{formatNumber(totalUnits)}</strong>
        </div>
        <a className="stat" href="#/inventory?status=out">
          <span>Out of stock</span>
          <strong>{formatNumber(out)}</strong>
        </a>
      </div>

      <div className="columns">
        <section className="panel card">
          <h2>Lowest stock</h2>
          <ul className="restock">
            {lowest.map((item) => (
              <li key={item.id}>
                <span className="restock-what">
                  <strong>{item.name}</strong>
                  <span className="muted small">{formatNumber(item.onHand)} left</span>
                </span>
                {item.status === 'out' && <StatusTag status="out" />}
                <button
                  type="button"
                  className="button"
                  aria-label={`Update stock of ${item.name}`}
                  onClick={() => openStock(item.id)}
                >
                  Update
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section className="panel card">
          <h2>Stock value by category</h2>
          <BarList items={categories} format={formatWholeMoney} />
        </section>
      </div>

      <div className="range-header">
        <h2>Stock movement</h2>
        <select
          aria-label="Period"
          value={rangeId}
          onChange={(event) => setRangeId(event.target.value)}
        >
          {ranges.map(({ id, label }) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </div>
      {hasMovement ? (
        <div className="columns columns-movement">
          <section className="panel card">
            <h3>Units in and out {range.days === 1 ? 'per day' : 'per week'}</h3>
            <MovementChart periods={periods} />
          </section>
          <section className="panel card">
            <h3>Most units out</h3>
            {topMovers.length > 0 ? (
              <BarList items={topMovers} format={formatNumber} />
            ) : (
              <p className="muted">Nothing went out in this period.</p>
            )}
          </section>
        </div>
      ) : (
        <p className="panel card no-movement muted">No stock moved in this period.</p>
      )}
    </>
  )
}
