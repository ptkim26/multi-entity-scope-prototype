import { useAppState, useAppDispatch } from '../AppState'
import Chip, { RuleIcon, WarningIcon } from './Chip'
import Notice from './Notice'

export default function MembershipRules() {
  const { rules, scope, viewMode, evaluationStatus } = useAppState()
  const dispatch = useAppDispatch()

  const isReadonly = viewMode === 'readonly'
  const isLoading = evaluationStatus === 'loading'
  const isError = evaluationStatus === 'error'
  const isMuted = isLoading || isError

  return (
    <div className={`rules-container${isMuted ? ' rules-container--muted' : ''}`}>
      <div className="rules-header">
        <span className="rules-header-label">Membership rules</span>
        {!isReadonly && (
          <div className="rules-header-actions">
            <button className="icon-btn" aria-label="Share" disabled={isMuted}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                <polyline points="16 6 12 2 8 6" />
                <line x1="12" y1="2" x2="12" y2="15" />
              </svg>
            </button>
            <button className="icon-btn" aria-label="Settings" disabled={isMuted}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </button>
            <button className="icon-btn" aria-label="More options" disabled={isMuted}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="1" />
                <circle cx="12" cy="5" r="1" />
                <circle cx="12" cy="19" r="1" />
              </svg>
            </button>
          </div>
        )}
      </div>

      {!isReadonly && <Notice />}

      <div className="rules-chips">
        {rules.map(rule => {
          const isUnsupported = !isMuted && rule.supportedScopes && !rule.supportedScopes.includes(scope)
          let variant = 'default'
          if (isReadonly) variant = 'readonly'
          else if (isMuted) variant = 'muted'
          else if (isUnsupported) variant = 'unsupported'

          const icon = isUnsupported
            ? <WarningIcon />
            : <RuleIcon />

          return (
            <Chip
              key={rule.id}
              variant={variant}
              icon={icon}
              onClose={!isReadonly && !isUnsupported && !isMuted ? () => dispatch({ type: 'REMOVE_RULE', id: rule.id }) : undefined}
            >
              {rule.field} {rule.operator} {rule.value}
            </Chip>
          )
        })}
        {rules.length === 0 && (
          <span style={{ color: 'var(--text-tertiary)', fontSize: 'var(--body-small-size)' }}>
            No rules yet
          </span>
        )}
      </div>

      <div className="rules-footer">
        <span className="rules-footer-label">Except:</span>
        <button className="btn-link" style={{ fontSize: 'var(--body-small-size)', color: 'var(--text-tertiary)' }}>
          + Add exception
        </button>
      </div>
    </div>
  )
}
