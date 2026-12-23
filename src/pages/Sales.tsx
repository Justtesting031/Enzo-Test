import { useState } from 'react'
import BarList from '../components/BarList'
import Welcome from '../components/Welcome'
import { formatWholeMoney } from '../format'
import { getSales, salesPeriods } from '../inventory/report'
import { useInventory } from '../inventory/store'

const TOP_LIMIT = 10

export default function Sales() {
  const { products, movements } = useInventory()
  const [periodId, setPeriodId] = useState<string>('all')

  if (products.length === 0) {
    return (
      <>
        <header className="page-header">
          <h1>Sales & loss</h1>
        </header>
        <Welcome />
      </>
    )
  }

  const period = salesPeriods.find(({ id }) => id === periodId) ?? salesPeriods[0]
  const { sales, cost, losses, byProduct } = getSales(products, movements, period.start(new Date()))
  const result = sales - cost - losses

  const top = (field: 'sales' | 'losses') =>
    byProduct
      .filter((item) => item[field] > 0)
      .sort((a, b) => b[field] - a[field])
      .slice(0, TOP_LIMIT)
      .map((item) => ({ id: item.id, label: item.name, value: item[field] }))
  const topSales = top('sales')
  const topLosses = top('losses')

  return (
    <>
      <header className="page-header">
        <h1>Sales & loss</h1>
        <select
          className="period-select"
          aria-label="Period"
          value={period.id}
          onChange={(event) => setPeriodId(event.target.value)}
        >
          {salesPeriods.map(({ id, label }) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </header>

      <div className="stats stats-money panel">
        <div className="stat stat-main">
          <span>Total sales</span>
          <strong>{formatWholeMoney(sales)}</strong>
        </div>
        <div className="stat">
          <span>Cost of goods sold</span>
          <strong>{formatWholeMoney(cost)}</strong>
        </div>
        <div className="stat">
          <span>Lost stock</span>
          <strong>{formatWholeMoney(losses)}</strong>
        </div>
        <div className="stat" data-negative={result < 0}>
          <span>{result < 0 ? 'Overall loss' : 'Overall profit'}</span>
          <strong>{formatWholeMoney(Math.abs(result))}</strong>
        </div>
      </div>

      <div className="columns">
        <section className="panel card">
          <h2>Top sales by product</h2>
          {topSales.length > 0 ? (
            <BarList items={topSales} format={formatWholeMoney} />
          ) : (
            <p className="muted">Nothing was sold in this period.</p>
          )}
        </section>
        <section className="panel card card-losses">
          <h2>Top losses by product</h2>
          {topLosses.length > 0 ? (
            <BarList items={topLosses} format={formatWholeMoney} />
          ) : (
            <p className="muted">No lost stock was recorded in this period.</p>
          )}
        </section>
      </div>

      <p className="muted small sales-note">
        Overall profit or loss is sales minus the cost of goods sold and lost stock. Expenses such
        as rent and wages are not included. Amounts use each product's current cost and price, and
        count corrections are left out. To record a loss, use Update stock, Stock out, Lost or
        damaged.
      </p>
    </>
  )
}
