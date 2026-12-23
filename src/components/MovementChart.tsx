import { useState } from 'react'
import { formatDay, formatNumber, formatTick } from '../format'
import { getTicks, type Period } from '../inventory/report'

const fullLabel = ({ start, end }: Period) =>
  start.getTime() === end.getTime() ? formatDay(start) : `${formatDay(start)} – ${formatDay(end)}`

/** Units in and out per period, as paired columns. */
export default function MovementChart({ periods }: { periods: Period[] }) {
  const [active, setActive] = useState<number | null>(null)
  const ticks = getTicks(Math.max(...periods.flatMap((p) => [p.stockIn, p.stockOut])))
  const top = ticks[ticks.length - 1]
  const percent = (value: number) => `${(value / top) * 100}%`
  const shown = active === null ? undefined : periods[active]
  const middle = (((active ?? 0) + 0.5) / periods.length) * 100

  return (
    <>
      <ul className="legend">
        <li data-series="in">Stock in</li>
        <li data-series="out">Stock out</li>
      </ul>
      <div className="chart" onPointerLeave={() => setActive(null)}>
        <div className="chart-ticks" aria-hidden="true">
          {ticks.map((tick) => (
            <span key={tick} style={{ bottom: percent(tick) }}>
              {formatTick(tick)}
            </span>
          ))}
        </div>
        <div className="chart-plot">
          {ticks.map((tick) => (
            <i key={tick} className="chart-line" style={{ bottom: percent(tick) }} />
          ))}
          {periods.map((period, index) => (
            <button
              key={period.start.getTime()}
              type="button"
              className="chart-period"
              aria-label={`${fullLabel(period)}: ${formatNumber(period.stockIn)} in, ${formatNumber(period.stockOut)} out`}
              onPointerEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              onBlur={() => setActive(null)}
            >
              <span data-series="in" style={{ height: percent(period.stockIn) }} />
              <span data-series="out" style={{ height: percent(period.stockOut) }} />
            </button>
          ))}
          {shown && (
            <div
              className="chart-tooltip"
              aria-hidden="true"
              // Slides from left-aligned to right-aligned, so it never leaves the plot.
              style={{ left: `${middle}%`, transform: `translateX(-${middle}%)` }}
            >
              <span>{fullLabel(shown)}</span>
              <span data-series="in">
                <strong>{formatNumber(shown.stockIn)}</strong> in
              </span>
              <span data-series="out">
                <strong>{formatNumber(shown.stockOut)}</strong> out
              </span>
            </div>
          )}
        </div>
        <div className="chart-labels" aria-hidden="true">
          {periods.map((period) => (
            <span key={period.start.getTime()}>{formatDay(period.start)}</span>
          ))}
        </div>
      </div>
      <details className="chart-table">
        <summary>Show as table</summary>
        <table>
          <thead>
            <tr>
              <th>Period</th>
              <th className="number">Stock in</th>
              <th className="number">Stock out</th>
            </tr>
          </thead>
          <tbody>
            {periods.map((period) => (
              <tr key={period.start.getTime()}>
                <td>{fullLabel(period)}</td>
                <td className="number">{formatNumber(period.stockIn)}</td>
                <td className="number">{formatNumber(period.stockOut)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  )
}
