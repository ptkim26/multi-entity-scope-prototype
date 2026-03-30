import { useState } from 'react'
import { useAppState, useAppDispatch, useTriggerEvaluation } from '../AppState'
import { entities, userEntityId } from '../data/mock'

export default function Hud() {
  const state = useAppState()
  const dispatch = useAppDispatch()
  const triggerEval = useTriggerEvaluation()
  const [open, setOpen] = useState(true)

  const selCount = state.selectedEntityIds.length

  return (
    <div className="hud">
      {open && (
        <div className="hud-panel">
          <div className="hud-title">Prototype HUD</div>

          {/* Scope entities */}
          <div className="hud-group">
            <div className="hud-label">Scope ({selCount} selected)</div>
            <div className="hud-row">
              <button
                className={`hud-btn${state.isCompanyWide ? ' active' : ''}`}
                onClick={() => {
                  dispatch({ type: 'SET_SELECTED_ENTITIES', ids: entities.map(e => e.id) })
                  triggerEval()
                }}
              >
                All (Company-wide)
              </button>
              <button
                className={`hud-btn${!state.isCompanyWide && selCount === 1 ? ' active' : ''}`}
                onClick={() => {
                  dispatch({ type: 'SET_SELECTED_ENTITIES', ids: [userEntityId] })
                  triggerEval()
                }}
              >
                1 Entity
              </button>
            </div>
          </div>

          {/* View mode */}
          <div className="hud-group">
            <div className="hud-label">View mode</div>
            <div className="hud-row">
              <button
                className={`hud-btn${state.viewMode === 'edit' ? ' active' : ''}`}
                onClick={() => dispatch({ type: 'SET_VIEW_MODE', value: 'edit' })}
              >
                Edit
              </button>
              <button
                className={`hud-btn${state.viewMode === 'readonly' ? ' active' : ''}`}
                onClick={() => dispatch({ type: 'SET_VIEW_MODE', value: 'readonly' })}
              >
                Read-only
              </button>
            </div>
          </div>

          {/* Scenarios section */}
          <div className="hud-section-title">Scenarios</div>

          {/* Entity visibility */}
          <div className="hud-group">
            <div className="hud-label">Entity visibility</div>
            <div className="hud-row">
              <button
                className={`hud-btn${!state.showAllEntities ? ' active' : ''}`}
                onClick={() => dispatch({ type: 'SET_SHOW_ALL_ENTITIES', value: false })}
              >
                Accessible only
              </button>
              <button
                className={`hud-btn${state.showAllEntities ? ' active' : ''}`}
                onClick={() => dispatch({ type: 'SET_SHOW_ALL_ENTITIES', value: true })}
              >
                Show all (locked)
              </button>
            </div>
          </div>

          {/* User has entities */}
          <div className="hud-group">
            <div className="hud-label">User has entities</div>
            <div className="hud-row">
              <button
                className={`hud-btn${state.userHasEntities ? ' active' : ''}`}
                onClick={() => dispatch({ type: 'SET_USER_HAS_ENTITIES', value: true })}
              >
                Yes
              </button>
              <button
                className={`hud-btn${!state.userHasEntities ? ' active' : ''}`}
                onClick={() => dispatch({ type: 'SET_USER_HAS_ENTITIES', value: false })}
              >
                No
              </button>
            </div>
          </div>

          {/* Inaccessible entity pre-selected */}
          <div className="hud-group">
            <div className="hud-label">Pre-selected inaccessible</div>
            <div className="hud-row">
              <button
                className={`hud-btn${!state.inaccessibleEntityScenario ? ' active' : ''}`}
                onClick={() => dispatch({ type: 'SET_INACCESSIBLE_SCENARIO', value: false })}
              >
                Off
              </button>
              <button
                className={`hud-btn${state.inaccessibleEntityScenario ? ' active' : ''}`}
                onClick={() => dispatch({ type: 'SET_INACCESSIBLE_SCENARIO', value: true })}
              >
                On (removable)
              </button>
            </div>
          </div>

          {/* Evaluation delay */}
          <div className="hud-group">
            <div className="hud-label">Evaluation delay</div>
            <div className="hud-row">
              {[0, 1500, 3000, 5000].map(ms => (
                <button
                  key={ms}
                  className={`hud-btn${state.evaluationDelay === ms ? ' active' : ''}`}
                  onClick={() => dispatch({ type: 'SET_EVALUATION_DELAY', value: ms })}
                >
                  {ms === 0 ? '0ms' : `${ms / 1000}s`}
                </button>
              ))}
            </div>
          </div>

          {/* Force error */}
          <div className="hud-group">
            <div className="hud-label">Force evaluation error</div>
            <div className="hud-row">
              <button
                className={`hud-btn${!state.forceEvaluationError ? ' active' : ''}`}
                onClick={() => dispatch({ type: 'SET_FORCE_EVALUATION_ERROR', value: false })}
              >
                Off
              </button>
              <button
                className={`hud-btn${state.forceEvaluationError ? ' active' : ''}`}
                onClick={() => dispatch({ type: 'SET_FORCE_EVALUATION_ERROR', value: true })}
              >
                On
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="hud-group">
            <div className="hud-label">Actions</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <button
                className="hud-action-btn"
                onClick={() => dispatch({ type: 'RESET_RULES' })}
              >
                Reset all rules
              </button>
              <button
                className="hud-action-btn"
                onClick={() => {
                  dispatch({ type: 'FORCE_UNSUPPORTED' })
                  dispatch({ type: 'SET_SELECTED_ENTITIES', ids: [userEntityId] })
                }}
              >
                Trigger unsupported state
              </button>
            </div>
          </div>
        </div>
      )}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button className="hud-toggle" onClick={() => setOpen(!open)}>
          {open ? '\u00d7' : '\u2699'}
        </button>
      </div>
    </div>
  )
}
