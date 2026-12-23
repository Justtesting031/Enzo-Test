import { useEffect } from 'react'

interface ToastProps {
  message: string
  onUndo?: () => void
  onDismiss: () => void
}

/** Give each new toast its own `key` so the timer restarts. */
export default function Toast({ message, onUndo, onDismiss }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 8000)
    return () => clearTimeout(timer)
  }, [onDismiss])

  return (
    <div className="toast">
      <span>{message}</span>
      {onUndo && (
        <button type="button" onClick={onUndo}>
          Undo
        </button>
      )}
    </div>
  )
}
