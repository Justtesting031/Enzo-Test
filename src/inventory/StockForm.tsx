import { useState, type FormEvent } from 'react'
import Dialog from '../components/Dialog'
import { formatNumber } from '../format'
import { useActions } from './actions'
import { addMovement } from './store'
import type { MovementType, StockedProduct } from './types'

const modes: Record<MovementType, { label: string; quantity: string; note: string }> = {
  in: { label: 'Stock in', quantity: 'Quantity received', note: 'Supplier, invoice number' },
  out: { label: 'Stock out', quantity: 'Quantity out', note: 'Customer, receipt number' },
  count: { label: 'Set count', quantity: 'Quantity counted', note: 'Reason for the change' },
}
const modeIds = Object.keys(modes) as MovementType[]

interface StockFormProps {
  product: StockedProduct
  onClose: () => void
}

export default function StockForm({ product, onClose }: StockFormProps) {
  const { notify, notifySaveFailed } = useActions()
  const [type, setType] = useState<MovementType>('in')
  const [lost, setLost] = useState(false)
  const [quantity, setQuantity] = useState('')
  const [note, setNote] = useState('')

  const amount = Number(quantity)
  const entered = quantity !== '' && Number.isInteger(amount) && amount >= 0
  const change = { in: amount, out: -amount, count: amount - product.onHand }[type]
  const after = product.onHand + change
  const short = entered && after < 0

  const save = (event: FormEvent) => {
    event.preventDefault()
    if (!entered || short) return
    if (change === 0) {
      notify(`${product.name} is already at ${formatNumber(product.onHand)}`)
    } else if (addMovement(product.id, type, change, note.trim(), type === 'out' && lost)) {
      notify(`${product.name}: ${formatNumber(after)} on hand`)
    } else {
      return notifySaveFailed()
    }
    onClose()
  }

  return (
    <Dialog title="Update stock" onClose={onClose}>
      <form className="form" onSubmit={save}>
        <p>
          <strong>{product.name}</strong>
        </p>
        <fieldset className="segments">
          <legend className="visually-hidden">What happened</legend>
          {modeIds.map((id) => (
            <label key={id}>
              <input type="radio" name="type" checked={type === id} onChange={() => setType(id)} />
              {modes[id].label}
            </label>
          ))}
        </fieldset>
        {type === 'out' && (
          <fieldset className="segments segments-two">
            <legend className="visually-hidden">Why it went out</legend>
            <label>
              <input type="radio" name="reason" checked={!lost} onChange={() => setLost(false)} />
              Sold
            </label>
            <label>
              <input type="radio" name="reason" checked={lost} onChange={() => setLost(true)} />
              Lost or damaged
            </label>
          </fieldset>
        )}
        <label className="field">
          {modes[type].quantity}
          <input
            name="quantity"
            type="number"
            inputMode="numeric"
            min={type === 'count' ? 0 : 1}
            step="1"
            required
            autoComplete="off"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            aria-describedby="stock-after"
            aria-invalid={short}
            data-autofocus
          />
        </label>
        <p id="stock-after" className="stock-after" aria-live="polite">
          {short ? (
            <span className="field-error">Only {formatNumber(product.onHand)} on hand</span>
          ) : (
            <>
              On hand: {formatNumber(product.onHand)}
              {entered && (
                <>
                  {' → '}
                  <strong>{formatNumber(after)}</strong>
                </>
              )}
            </>
          )}
        </p>
        <label className="field">
          Note (optional)
          <input
            name="note"
            placeholder={type === 'out' && lost ? 'Damaged, expired, missing' : modes[type].note}
            autoComplete="off"
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        </label>
        <footer className="form-actions">
          <button type="submit" className="button button-primary">
            Save
          </button>
        </footer>
      </form>
    </Dialog>
  )
}
