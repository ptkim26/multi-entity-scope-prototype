export const entities = [
  { id: 'nw-league', name: 'NW League', accessible: true, isUserEntity: true },
  { id: 'acme-corp', name: 'Acme Corp', accessible: true },
  { id: 'globex', name: 'Globex Inc', accessible: true },
  { id: 'meridian', name: 'Meridian LLC', accessible: true },
  { id: 'pacific', name: 'Pacific Holdings', accessible: true },
  { id: 'summit', name: 'Summit Group', accessible: true },
  { id: 'atlas', name: 'Atlas Partners', accessible: true },
  { id: 'vanguard', name: 'Vanguard Solutions', accessible: false },
  { id: 'pinnacle', name: 'Pinnacle Systems', accessible: false },
]

export const userEntityId = 'nw-league'

export const accessibleEntityIds = entities
  .filter(e => e.accessible)
  .map(e => e.id)

export const membershipRules = [
  {
    id: 'rule-1',
    field: 'Role',
    operator: '\u2192',
    value: 'Managers',
    supportedScopes: ['entity', 'company-wide'],
  },
  {
    id: 'rule-2',
    field: 'Work Location',
    operator: '\u2192',
    value: 'Bangalore Office',
    supportedScopes: ['company-wide'],
  },
  {
    id: 'rule-3',
    field: 'Department',
    operator: '\u2192',
    value: 'Engineering',
    supportedScopes: ['entity', 'company-wide'],
  },
]

export const exceptions = [
  { id: 'exc-1', field: 'Department', operator: '\u2192', value: 'Finance' },
]
