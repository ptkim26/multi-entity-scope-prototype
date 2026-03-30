import { useAppState, useAppDispatch } from '../AppState'

export default function EduTooltip() {
  const { showTooltip } = useAppState()
  const dispatch = useAppDispatch()

  if (!showTooltip) return null

  return (
    <div className="edu-tooltip" role="tooltip">
      <strong>How scope works</strong>
      <p style={{ marginTop: 6 }}>
        Scope decides who&rsquo;s included. Then, membership rules
        filter within that group.
      </p>
      <p style={{ marginTop: 6, color: 'var(--text-secondary)' }}>
        Changing scope can make some rules invalid if they
        rely on data specific to certain entities.
      </p>
      <button
        style={{
          marginTop: 8,
          background: 'none',
          border: 'none',
          color: 'var(--text-link)',
          cursor: 'pointer',
          fontFamily: 'var(--font-family)',
          fontSize: 'var(--label-medium-size)',
          fontWeight: 500,
          padding: 0,
        }}
        onClick={() => dispatch({ type: 'SET_TOOLTIP', value: false })}
      >
        Got it
      </button>
    </div>
  )
}
