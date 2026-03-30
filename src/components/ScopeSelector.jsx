import { useState, useRef, useEffect, useMemo, useCallback } from 'react'
import { useAppState, useAppDispatch, useScopeLabel, useTriggerEvaluation } from '../AppState'
import { entities, userEntityId } from '../data/mock'
import Chip, { ScopeIcon, ChevronDown } from './Chip'

export default function ScopeSelector() {
  const state = useAppState()
  const dispatch = useAppDispatch()
  const triggerEval = useTriggerEvaluation()
  const [open, setOpen] = useState(false)
  const [closing, setClosing] = useState(false)
  const [search, setSearch] = useState('')
  const ref = useRef(null)
  const searchRef = useRef(null)
  const scopeLabel = useScopeLabel()

  const {
    selectedEntityIds,
    isCompanyWide,
    viewMode,
    userHasEntities,
    showAllEntities,
    lockedEntityIds,
    inaccessibleEntityScenario,
  } = state

  const closeDropdown = useCallback(() => {
    setClosing(true)
    setTimeout(() => {
      setOpen(false)
      setClosing(false)
      setSearch('')
    }, 150)
  }, [])

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target) && !e.target.closest('.hud')) {
        closeDropdown()
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClick)
      if (searchRef.current) searchRef.current.focus()
    }
    return () => document.removeEventListener('mousedown', handleClick)
  }, [open, closeDropdown])

  const visibleEntities = useMemo(() => {
    if (showAllEntities) return [...entities]
    return entities.filter(e => {
      if (e.accessible) return true
      if (inaccessibleEntityScenario && selectedEntityIds.includes(e.id)) return true
      if (lockedEntityIds.includes(e.id)) return true
      return false
    })
  }, [showAllEntities, inaccessibleEntityScenario, lockedEntityIds, selectedEntityIds])

  const userEntity = visibleEntities.find(e => e.id === userEntityId)
  const otherEntities = visibleEntities
    .filter(e => e.id !== userEntityId)
    .sort((a, b) => a.name.localeCompare(b.name))

  const filteredOthers = search
    ? otherEntities.filter(e => e.name.toLowerCase().includes(search.toLowerCase()))
    : otherEntities

  const showSearch = visibleEntities.length >= 6
  const hasNoEntities = !userHasEntities
  const isEmpty = selectedEntityIds.length === 0
  const totalEntities = visibleEntities.length
  const selectedCount = selectedEntityIds.length

  function handleToggle(entityId) {
    dispatch({ type: 'TOGGLE_ENTITY', id: entityId })
    triggerEval()
  }

  function handleCompanyWide() {
    dispatch({ type: 'SET_COMPANY_WIDE' })
    triggerEval()
  }

  if (viewMode === 'readonly') {
    return <Chip variant="readonly" icon={<ScopeIcon />}>{scopeLabel}</Chip>
  }

  const chipVariant = isEmpty ? 'scope-warning' : 'scope'

  return (
    <div className="scope-selector" ref={ref}>
      <Chip
        variant={chipVariant}
        icon={<ScopeIcon />}
        onClick={() => open ? closeDropdown() : setOpen(true)}
      >
        {scopeLabel}
        <ChevronDown open={open} />
      </Chip>

      {open && (
        <div className={`scope-dropdown scope-dropdown--multi${closing ? ' scope-dropdown--closing' : ''}`}>
          <div className="scope-dropdown-header">Select scope</div>

          {/* Company-wide row */}
          <label className="scope-row scope-row--pinned" onClick={hasNoEntities ? undefined : (e) => { e.preventDefault(); handleCompanyWide() }}>
            <span className="scope-checkbox-wrap">
              <input
                type="checkbox"
                className="scope-checkbox"
                checked={isCompanyWide}
                disabled={hasNoEntities}
                readOnly
              />
              <span className="scope-checkmark" />
            </span>
            <span className="scope-row-content">
              <span className="scope-row-name">Company-wide</span>
              <span className="scope-row-desc">All {totalEntities} entities</span>
            </span>
          </label>

          <div className="scope-divider" />

          {hasNoEntities ? (
            <div className="scope-empty">
              <span className="scope-empty-text">
                No entity-scoped options are available for your permission profile. Scope is set to company-wide.
              </span>
            </div>
          ) : (
            <>
              {showSearch && (
                <div className="scope-search-wrap">
                  <svg className="scope-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    ref={searchRef}
                    className="scope-search"
                    type="text"
                    placeholder="Search entities…"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                  {search && (
                    <button
                      className="scope-search-clear"
                      onClick={() => setSearch('')}
                      aria-label="Clear search"
                    >
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  )}
                </div>
              )}

              <div className="scope-entity-list">
                {userEntity && (
                  <EntityRow
                    entity={userEntity}
                    checked={selectedEntityIds.includes(userEntity.id)}
                    locked={lockedEntityIds.includes(userEntity.id) || (showAllEntities && !userEntity.accessible)}
                    isUserEntity
                    onToggle={handleToggle}
                  />
                )}

                {userEntity && filteredOthers.length > 0 && (
                  <div className="scope-pinned-divider" />
                )}

                {filteredOthers.map(entity => (
                  <EntityRow
                    key={entity.id}
                    entity={entity}
                    checked={selectedEntityIds.includes(entity.id)}
                    locked={lockedEntityIds.includes(entity.id) || (showAllEntities && !entity.accessible)}
                    onToggle={handleToggle}
                  />
                ))}

                {search && filteredOthers.length === 0 && (
                  <div className="scope-no-results">No entities match &ldquo;{search}&rdquo;</div>
                )}
              </div>

              <div className="scope-dropdown-footer">
                {selectedCount} of {totalEntities} selected
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}

function EntityRow({ entity, checked, locked, isUserEntity, onToggle }) {
  const isLocked = locked || (!entity.accessible && !checked)
  const isInaccessible = !entity.accessible
  const isTrapdoor = isInaccessible && checked && !locked

  return (
    <label
      className={`scope-row${isLocked ? ' scope-row--locked' : ''}${isTrapdoor ? ' scope-row--trapdoor' : ''}`}
      onClick={isLocked ? undefined : (e) => { e.preventDefault(); onToggle(entity.id) }}
    >
      <span className="scope-checkbox-wrap">
        <input
          type="checkbox"
          className="scope-checkbox"
          checked={checked}
          disabled={isLocked}
          readOnly
        />
        <span className="scope-checkmark" />
      </span>
      <span className="scope-row-content">
        <span className="scope-row-name">
          {entity.name}
          {isUserEntity && <span className="scope-row-badge">your entity</span>}
          {isTrapdoor && <span className="scope-row-badge scope-row-badge--warn">no direct access</span>}
          {isLocked && (
            <svg className="scope-lock-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          )}
        </span>
        {isTrapdoor && (
          <span className="scope-row-desc scope-row-desc--warn">Removing this can&rsquo;t be undone without an admin</span>
        )}
        {isInaccessible && isLocked && (
          <span className="scope-row-desc scope-row-desc--locked">No access &mdash; an admin can change this</span>
        )}
      </span>
    </label>
  )
}
