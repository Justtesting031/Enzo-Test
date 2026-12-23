import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import Toast from '../components/Toast'
import ProductForm from './ProductForm'
import StockForm from './StockForm'
import { useInventory } from './store'
import SummaryDialog from './SummaryDialog'

interface Actions {
  /** Without an id, opens the form for a new product. */
  openProduct: (id?: string) => void
  openStock: (id: string) => void
  openSummary: () => void
  /** `undo` returns false if it could not be saved. */
  notify: (message: string, undo?: () => boolean) => void
  notifySaveFailed: () => void
}

const ActionsContext = createContext<Actions | null>(null)

export function useActions() {
  const actions = useContext(ActionsContext)
  if (!actions) throw new Error('useActions needs InventoryActions around it')
  return actions
}

type OpenForm =
  | { kind: 'product'; id?: string }
  | { kind: 'stock'; id: string }
  | { kind: 'summary'; id?: undefined }

interface Message {
  key: number
  text: string
  undo?: () => boolean
}

/** Holds the forms and messages that any page can open. */
export function InventoryActions({ children }: { children: ReactNode }) {
  const { products } = useInventory()
  const [form, setForm] = useState<OpenForm | null>(null)
  const [message, setMessage] = useState<Message | null>(null)

  const actions = useMemo<Actions>(() => {
    const notify: Actions['notify'] = (text, undo) => setMessage({ key: Date.now(), text, undo })
    return {
      openProduct: (id) => setForm({ kind: 'product', id }),
      openStock: (id) => setForm({ kind: 'stock', id }),
      openSummary: () => setForm({ kind: 'summary' }),
      notify,
      notifySaveFailed: () =>
        notify('Not saved. The browser is blocking storage, or its storage is full.'),
    }
  }, [])
  const closeForm = useCallback(() => setForm(null), [])
  const dismiss = useCallback(() => setMessage(null), [])

  const undo = message?.undo
  const runUndo = () => {
    if (undo?.()) dismiss()
    else actions.notifySaveFailed()
  }

  const product = products.find((item) => item.id === form?.id)

  return (
    <ActionsContext value={actions}>
      {children}
      {form?.kind === 'product' && (product || !form.id) && (
        <ProductForm product={product} products={products} onClose={closeForm} />
      )}
      {form?.kind === 'stock' && product && <StockForm product={product} onClose={closeForm} />}
      {form?.kind === 'summary' && <SummaryDialog onClose={closeForm} />}
      <div className="toast-area" role="status">
        {message && (
          <Toast
            key={message.key}
            message={message.text}
            onUndo={undo && runUndo}
            onDismiss={dismiss}
          />
        )}
      </div>
    </ActionsContext>
  )
}
