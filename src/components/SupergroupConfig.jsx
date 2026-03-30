import { useAppState, useAppDispatch } from '../AppState'
import FilterRow from './FilterRow'
import MembershipRules from './MembershipRules'
import EduTooltip from './Tooltip'

export default function SupergroupConfig() {
  const { viewMode, selectedEntityIds } = useAppState()
  const dispatch = useAppDispatch()
  const isReadonly = viewMode === 'readonly'
  const canContinue = selectedEntityIds.length > 0

  return (
    <div className="config-page">
      <div className="config-header">
        <h1 className="config-title">Partial viewer groups</h1>
        <p className="config-description">
          Define who can see responses, and for which employees.
          For example, managers could view responses from their direct reports.
        </p>
      </div>

      <div className="config-card">
        <div className="form-field">
          <label className="form-label">Group name</label>
          <input
            className="form-input"
            type="text"
            defaultValue="Viewer"
            readOnly={isReadonly}
          />
        </div>

        <div className="viewer-section">
          <div className="viewer-label-row" style={{ position: 'relative' }}>
            <span className="viewer-label">
              Viewer
              <span
                className="help-icon"
                onClick={() => dispatch({ type: 'TOGGLE_TOOLTIP' })}
                role="button"
                aria-label="Learn about scope"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
              </span>
            </span>
            <button className="btn-link">
              Advanced settings
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
            <EduTooltip />
          </div>

          <FilterRow />
          <MembershipRules />
        </div>

        <div className="config-footer">
          <button className="btn-link">
            Preview people
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
          {!isReadonly && <button className="btn-primary" disabled={!canContinue}>Continue</button>}
        </div>
      </div>
    </div>
  )
}
