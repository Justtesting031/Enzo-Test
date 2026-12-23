import { stockStatuses, type StockStatus } from '../inventory/types'
import { CheckIcon, OutIcon } from './Icons'

const icons = { ok: CheckIcon, out: OutIcon }

export default function StatusTag({ status }: { status: StockStatus }) {
  const Icon = icons[status]
  return (
    <span className="status" data-status={status}>
      <Icon />
      {stockStatuses.find(({ id }) => id === status)?.label}
    </span>
  )
}
