import { useAppState, useAppDispatch, useTriggerEvaluation } from '../AppState'
import { entities } from '../data/mock'

export default function Notice() {
  const { rules, scope, selectedEntityIds, evaluationStatus } = useAppState()
  const dispatch = useAppDispatch()
  const triggerEval = useTriggerEvaluation()

  if (evaluationStatus === 'error') {
    return (
      <div className="notice notice--error">
        <svg className="notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="15" y1="9" x2="9" y2="15" />
          <line x1="9" y1="9" x2="15" y2="15" />
        </svg>
        <span className="notice-text">Couldn&rsquo;t update rules for this scope. Try again, or select a different scope.</span>
        <button className="notice-action" onClick={triggerEval}>
          Retry
        </button>
      </div>
    )
  }

  if (evaluationStatus === 'loading') return null

  const unsupported = rules.filter(
    r => r.supportedScopes && !r.supportedScopes.includes(scope)
  )

  if (unsupported.length === 0) return null

  const scopeLabel = buildScopeLabel(selectedEntityIds)
  const count = unsupported.length
  const message = count === 1
    ? `1 rule can\u2019t be used in ${scopeLabel} scope.`
    : `${count} rules can\u2019t be used in ${scopeLabel} scope.`

  const actionLabel = count === 1 ? 'Remove rule' : `Remove ${count} rules`

  return (
    <div className="notice notice--warning">
      <svg className="notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
      <span className="notice-text">{message}</span>
      <button
        className="notice-action"
        onClick={() => dispatch({ type: 'REMOVE_UNSUPPORTED' })}
      >
        {actionLabel}
      </button>
    </div>
  )
}

function buildScopeLabel(selectedIds) {
  if (selectedIds.length === 0) return 'empty'
  if (selectedIds.length === 1) {
    const ent = entities.find(e => e.id === selectedIds[0])
    return ent ? ent.name : selectedIds[0]
  }
  return `${selectedIds.length}-entity`
}
