import type { FormEvent } from 'react'
import Dialog from '../components/Dialog'
import { CURRENCY_SYMBOL } from '../format'
import { useActions } from './actions'
import { addProduct, deleteProduct, editProduct } from './store'
import type { ProductDraft, StockedProduct } from './types'

interface ProductFormProps {
  /** Leave out to add a new product */
  product?: StockedProduct
  products: StockedProduct[]
  onClose: () => void
}

export default function ProductForm({ product, products, onClose }: ProductFormProps) {
  const { notify, notifySaveFailed } = useActions()
  const categories = [...new Set(products.map((item) => item.category))].sort()

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const text = (name: string) => String(fields.get(name) ?? '').trim()
    const draft: ProductDraft = {
      name: text('name'),
      category: text('category') || 'Uncategorized',
      unit: text('unit') || 'unit',
      cost: Number(text('cost')),
      price: Number(text('price')),
    }

    const saved = product
      ? editProduct(product.id, draft)
      : addProduct(draft, Number(text('openingStock')))
    if (!saved) return notifySaveFailed()
    notify(product ? `${draft.name} saved` : `${draft.name} added`)
    onClose()
  }

  const remove = () => {
    if (!product) return
    const undo = deleteProduct(product.id)
    if (!undo) return notifySaveFailed()
    notify(`${product.name} and its history deleted`, undo)
    onClose()
  }

  return (
    <Dialog title={product ? 'Edit product' : 'Add product'} onClose={onClose}>
      <form className="form" onSubmit={save}>
        <label className="field">
          Product name
          <input
            name="name"
            required
            pattern=".*\S.*"
            title="Enter a name"
            autoComplete="off"
            defaultValue={product?.name}
            data-autofocus
          />
        </label>
        <div className="field-row">
          <label className="field">
            Category
            <input
              name="category"
              list="categories"
              autoComplete="off"
              defaultValue={product?.category}
            />
          </label>
          <label className="field">
            Counted by
            <input
              name="unit"
              placeholder="bottle, pack, box"
              autoComplete="off"
              defaultValue={product?.unit}
            />
          </label>
        </div>
        <datalist id="categories">
          {categories.map((category) => (
            <option key={category} value={category} />
          ))}
        </datalist>
        <div className="field-row">
          <label className="field">
            Unit cost ({CURRENCY_SYMBOL})
            <input
              name="cost"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              required
              defaultValue={product?.cost}
            />
          </label>
          <label className="field">
            Selling price ({CURRENCY_SYMBOL})
            <input
              name="price"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              required
              defaultValue={product?.price}
            />
          </label>
        </div>
        {!product && (
          <label className="field">
            Quantity on hand now
            <input
              name="openingStock"
              type="number"
              inputMode="numeric"
              min="0"
              step="1"
              required
              defaultValue={0}
            />
          </label>
        )}
        <footer className="form-actions">
          {product && (
            <button type="button" className="button button-danger" onClick={remove}>
              Delete
            </button>
          )}
          <button type="submit" className="button button-primary">
            {product ? 'Save changes' : 'Add product'}
          </button>
        </footer>
      </form>
    </Dialog>
  )
}
