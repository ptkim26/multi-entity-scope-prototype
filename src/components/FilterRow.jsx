import { useAppState } from '../AppState'
import ScopeSelector from './ScopeSelector'
import Chip from './Chip'

export default function FilterRow() {
  const { pointInTime, viewMode, evaluationStatus } = useAppState()

  return (
    <div className="filter-row">
      <ScopeSelector />
      {pointInTime.enabled && (
        <Chip variant={viewMode === 'readonly' ? 'readonly' : 'default'}>
          Rule matching as of {pointInTime.date}
        </Chip>
      )}
      {evaluationStatus === 'loading' && (
        <span className="filter-row-loading">
          <span className="spinner" />
          Updating rules for this scope&hellip;
        </span>
      )}
    </div>
  )
}
