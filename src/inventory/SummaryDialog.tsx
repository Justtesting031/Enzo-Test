import { useState } from 'react'
import Dialog from '../components/Dialog'
import { BUSINESS_NAME } from '../config'
import { useInventory } from './store'
import { summarize, toText } from './summary'

/** Local calendar day as the yyyy-mm-dd that date fields use. */
function toField(date: Date) {
  const pad = (value: number, length: number) => String(value).padStart(length, '0')
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1, 2)}-${pad(date.getDate(), 2)}`
}

/** `new Date('yyyy-mm-dd')` would read it as UTC and could land on another day. */
function fromField(value: string) {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function getPresets() {
  const now = new Date()
  const daysAgo = (days: number) =>
    toField(new Date(now.getFullYear(), now.getMonth(), now.getDate() - days))
  const today = daysAgo(0)
  return [
    { label: 'Today', from: today, to: today },
    { label: 'Yesterday', from: daysAgo(1), to: daysAgo(1) },
    { label: 'Last 7 days', from: daysAgo(6), to: today },
    {
      label: 'This month',
      from: toField(new Date(now.getFullYear(), now.getMonth(), 1)),
      to: today,
    },
  ]
}

export default function SummaryDialog({ onClose }: { onClose: () => void }) {
  const { products, movements } = useInventory()
  const presets = getPresets()
  const [from, setFrom] = useState(presets[0].from)
  const [to, setTo] = useState(presets[0].to)
  const [copyResult, setCopyResult] = useState('')

  const setRange = (nextFrom: string, nextTo: string) => {
    setFrom(nextFrom)
    setTo(nextTo)
    setCopyResult('')
  }

  const problem = !from || !to ? 'Choose both dates' : from > to ? 'From must be before To' : ''
  const summary = problem
    ? null
    : summarize(products, movements, fromField(from), fromField(to))

  const copy = async () => {
    if (!summary) return
    try {
      await navigator.clipboard.writeText(toText(`${BUSINESS_NAME} stock summary`, summary))
      setCopyResult('Copied')
    } catch {
      setCopyResult('The browser blocked copying. Select the text above instead.')
    }
  }

  return (
    <Dialog title="Stock summary" onClose={onClose}>
      <div className="form">
        <div className="presets">
          {presets.map((preset, index) => (
            <button
              key={preset.label}
              type="button"
              className="button"
              aria-pressed={preset.from === from && preset.to === to}
              data-autofocus={index === 0 ? '' : undefined}
              onClick={() => setRange(preset.from, preset.to)}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <div className="field-row">
          <label className="field">
            From
            <input
              name="from"
              type="date"
              value={from}
              onChange={(event) => setRange(event.target.value, to)}
            />
          </label>
          <label className="field">
            To
            <input
              name="to"
              type="date"
              value={to}
              onChange={(event) => setRange(from, event.target.value)}
            />
          </label>
        </div>
        {summary ? (
          <section className="summary" aria-live="polite">
            <h3>{summary.title}</h3>
            <dl>
              {summary.lines.map(({ label, text }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
            <p className="muted small">Amounts use each product's current cost and price.</p>
          </section>
        ) : (
          <p className="field-error" role="alert">
            {problem}
          </p>
        )}
        <footer className="form-actions">
          <span className="copy-result" role="status">
            {copyResult}
          </span>
          <button
            type="button"
            className="button button-primary"
            disabled={!summary}
            onClick={copy}
          >
            Copy summary
          </button>
        </footer>
      </div>
    </Dialog>
  )
}
