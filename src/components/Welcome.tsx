import { useActions } from '../inventory/actions'
import { createSamples } from '../inventory/samples'
import { addAll } from '../inventory/store'
import { PlusIcon } from './Icons'
import { StoreDrawing } from './Storefront'

/** Shown on every page until there is a product. */
export default function Welcome() {
  const { openProduct, notify, notifySaveFailed } = useActions()

  const loadSamples = () => {
    if (addAll(createSamples())) notify('Sample products added')
    else notifySaveFailed()
  }

  return (
    <div className="empty panel">
      <StoreDrawing />
      <h2>Add your first product</h2>
      <p className="muted">
        Enter what you sell and how many you have. Stock levels, charts and summaries follow from
        there.
      </p>
      <div className="empty-actions">
        <button type="button" className="button button-primary" onClick={() => openProduct()}>
          <PlusIcon />
          Add product
        </button>
        <button type="button" className="button" onClick={loadSamples}>
          Try it with sample data
        </button>
      </div>
    </div>
  )
}
