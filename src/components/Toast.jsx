import { useEffect, useState, useCallback } from 'react'
import { useAppState, useAppDispatch } from '../AppState'

export default function ToastContainer() {
  const { toasts } = useAppState()

  return (
    <div className="toast-container">
      {toasts.map(toast => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  )
}

function ToastItem({ toast }) {
  const dispatch = useAppDispatch()
  const [leaving, setLeaving] = useState(false)

  const dismiss = useCallback(() => {
    setLeaving(true)
    setTimeout(() => dispatch({ type: 'DISMISS_TOAST', id: toast.id }), 150)
  }, [dispatch, toast.id])

  useEffect(() => {
    const timer = setTimeout(dismiss, 5000)
    return () => clearTimeout(timer)
  }, [dismiss])

  return (
    <div className={`toast${leaving ? ' toast--leaving' : ''}`}>
      <svg className="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="16" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12.01" y2="8" />
      </svg>
      <span className="toast-text">{toast.text}</span>
      <button
        className="toast-undo"
        onClick={() => {
          dispatch({ type: 'UNDO_REMOVE', toastId: toast.id })
        }}
      >
        Undo
      </button>
      <svg
        className="toast-close"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        onClick={dismiss}
      >
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </svg>
    </div>
  )
}
