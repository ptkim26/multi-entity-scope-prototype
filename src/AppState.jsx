import { createContext, useContext, useReducer, useRef, useCallback } from 'react'
import { entities, userEntityId, membershipRules } from './data/mock'

const AppStateContext = createContext(null)
const DispatchContext = createContext(null)
const EvalContext = createContext(null)

const allEntityIds = entities.map(e => e.id)

const initialState = {
  selectedEntityIds: [userEntityId],
  viewMode: 'edit',
  showTooltip: false,
  pointInTime: { enabled: false, date: 'March 19, 2025' },
  rules: membershipRules.map(r => ({ ...r })),
  removedRules: [],
  toasts: [],

  evaluationStatus: 'idle',
  evaluationDelay: 1500,
  forceEvaluationError: false,

  userHasEntities: true,
  showAllEntities: false,
  inaccessibleEntityScenario: false,
  lockedEntityIds: [],
}

let toastId = 0

function isCompanyWide(selectedIds) {
  return allEntityIds.length > 0 && allEntityIds.every(id => selectedIds.includes(id))
}

function derivedScope(selectedIds) {
  if (isCompanyWide(selectedIds)) return 'company-wide'
  if (selectedIds.length > 0) return 'entity'
  return 'none'
}

function reducer(state, action) {
  switch (action.type) {
    case 'TOGGLE_ENTITY': {
      const id = action.id
      if (state.lockedEntityIds.includes(id)) return state
      const has = state.selectedEntityIds.includes(id)
      const next = has
        ? state.selectedEntityIds.filter(x => x !== id)
        : [...state.selectedEntityIds, id]
      return { ...state, selectedEntityIds: next }
    }
    case 'SET_COMPANY_WIDE': {
      const currentlyAll = isCompanyWide(state.selectedEntityIds)
      if (currentlyAll) {
        const inaccessibleSelected = state.selectedEntityIds.filter(
          id => { const e = entities.find(x => x.id === id); return e && !e.accessible }
        )
        return { ...state, selectedEntityIds: [...state.lockedEntityIds, ...inaccessibleSelected] }
      }
      return { ...state, selectedEntityIds: [...allEntityIds] }
    }
    case 'SET_SELECTED_ENTITIES':
      return { ...state, selectedEntityIds: action.ids }

    case 'SET_VIEW_MODE':
      return { ...state, viewMode: action.value }
    case 'TOGGLE_TOOLTIP':
      return { ...state, showTooltip: !state.showTooltip }
    case 'SET_TOOLTIP':
      return { ...state, showTooltip: action.value }
    case 'SET_POINT_IN_TIME':
      return { ...state, pointInTime: { ...state.pointInTime, ...action.value } }

    case 'SET_EVALUATION_STATUS':
      return { ...state, evaluationStatus: action.value }
    case 'SET_EVALUATION_DELAY':
      return { ...state, evaluationDelay: action.value }
    case 'SET_FORCE_EVALUATION_ERROR':
      return { ...state, forceEvaluationError: action.value }

    case 'SET_USER_HAS_ENTITIES': {
      if (!action.value) {
        return {
          ...state,
          userHasEntities: false,
          selectedEntityIds: [...allEntityIds],
        }
      }
      return { ...state, userHasEntities: true }
    }
    case 'SET_SHOW_ALL_ENTITIES':
      return { ...state, showAllEntities: action.value }
    case 'SET_INACCESSIBLE_SCENARIO': {
      if (action.value) {
        const inaccessibleIds = entities.filter(e => !e.accessible).map(e => e.id)
        const sel = [...new Set([...state.selectedEntityIds, ...inaccessibleIds])]
        return {
          ...state,
          inaccessibleEntityScenario: true,
          lockedEntityIds: [],
          selectedEntityIds: sel,
        }
      }
      return {
        ...state,
        inaccessibleEntityScenario: false,
        lockedEntityIds: [],
      }
    }

    case 'REMOVE_RULE': {
      const rule = state.rules.find(r => r.id === action.id)
      if (!rule) return state
      return {
        ...state,
        rules: state.rules.filter(r => r.id !== action.id),
        removedRules: [...state.removedRules, rule],
        toasts: [
          ...state.toasts,
          { id: ++toastId, text: `Removed: ${rule.field} ${rule.operator} ${rule.value}`, ruleId: action.id },
        ],
      }
    }
    case 'REMOVE_UNSUPPORTED': {
      const scope = derivedScope(state.selectedEntityIds)
      const unsupported = state.rules.filter(
        r => r.supportedScopes && !r.supportedScopes.includes(scope)
      )
      const count = unsupported.length
      if (count === 0) return state
      return {
        ...state,
        rules: state.rules.filter(
          r => r.supportedScopes && r.supportedScopes.includes(scope)
        ),
        removedRules: [...state.removedRules, ...unsupported],
        toasts: [
          ...state.toasts,
          {
            id: ++toastId,
            text: count === 1 ? 'Rule removed' : `Removed ${count} rules`,
            ruleIds: unsupported.map(r => r.id),
          },
        ],
      }
    }
    case 'UNDO_REMOVE': {
      const toast = state.toasts.find(t => t.id === action.toastId)
      if (!toast) return state
      const idsToRestore = toast.ruleIds || [toast.ruleId]
      const restored = state.removedRules.filter(r => idsToRestore.includes(r.id))
      return {
        ...state,
        rules: [...state.rules, ...restored],
        removedRules: state.removedRules.filter(r => !idsToRestore.includes(r.id)),
        toasts: state.toasts.filter(t => t.id !== action.toastId),
      }
    }
    case 'DISMISS_TOAST':
      return { ...state, toasts: state.toasts.filter(t => t.id !== action.id) }
    case 'RESET_RULES':
      return {
        ...state,
        rules: membershipRules.map(r => ({ ...r })),
        removedRules: [],
        toasts: [],
      }
    case 'FORCE_UNSUPPORTED':
      return {
        ...state,
        rules: membershipRules.map(r => ({ ...r })),
        removedRules: [],
      }
    default:
      return state
  }
}

export function AppStateProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  const timerRef = useRef(null)

  const triggerEvaluation = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    dispatch({ type: 'SET_EVALUATION_STATUS', value: 'loading' })

    timerRef.current = setTimeout(() => {
      if (state.forceEvaluationError) {
        dispatch({ type: 'SET_EVALUATION_STATUS', value: 'error' })
      } else {
        dispatch({ type: 'SET_EVALUATION_STATUS', value: 'idle' })
      }
      timerRef.current = null
    }, state.evaluationDelay)
  }, [state.evaluationDelay, state.forceEvaluationError])

  return (
    <AppStateContext.Provider value={state}>
      <DispatchContext.Provider value={dispatch}>
        <EvalContext.Provider value={triggerEvaluation}>
          {children}
        </EvalContext.Provider>
      </DispatchContext.Provider>
    </AppStateContext.Provider>
  )
}

export function useAppState() {
  const state = useContext(AppStateContext)
  return {
    ...state,
    scope: derivedScope(state.selectedEntityIds),
    isCompanyWide: isCompanyWide(state.selectedEntityIds),
    allEntityIds,
  }
}

export function useAppDispatch() {
  return useContext(DispatchContext)
}

export function useTriggerEvaluation() {
  return useContext(EvalContext)
}

export function useScopeLabel() {
  const { selectedEntityIds, isCompanyWide } = useAppState()
  if (isCompanyWide) return 'Scope: Company-wide'
  if (selectedEntityIds.length === 0) return 'Scope: Select entities'
  if (selectedEntityIds.length === 1) {
    const ent = entities.find(e => e.id === selectedEntityIds[0])
    return `Scope: ${ent ? ent.name : selectedEntityIds[0]}`
  }
  const firstName = entities.find(e => e.id === selectedEntityIds[0])?.name || selectedEntityIds[0]
  const remaining = selectedEntityIds.length - 1
  return `Scope: ${firstName} +${remaining}`
}
