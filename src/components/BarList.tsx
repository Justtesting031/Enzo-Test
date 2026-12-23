interface BarListProps {
  items: { id: string; label: string; value: number }[]
  format: (value: number) => string
}

/** Horizontal bars with every name and value printed, so nothing hides behind a hover. */
export default function BarList({ items, format }: BarListProps) {
  const max = Math.max(...items.map((item) => item.value), 1)
  return (
    <ul className="bars">
      {items.map(({ id, label, value }) => (
        <li key={id}>
          <span>{label}</span>
          <strong className="number">{format(value)}</strong>
          <i style={{ width: `${(value / max) * 100}%` }} />
        </li>
      ))}
    </ul>
  )
}
