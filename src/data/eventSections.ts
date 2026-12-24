export type EventSubPageKey = 'permanent' | 'current' | 'archive'

export interface EventSubPageDefinition {
  key: EventSubPageKey
  path: string
}

export const EVENT_SUB_PAGES: readonly EventSubPageDefinition[] = [
  { key: 'permanent', path: 'permanent' },
  { key: 'current', path: 'current' },
  { key: 'archive', path: 'archive' },
] as const

export const CURRENT_EVENT_VERSION = '1001'
export const STARLIGHT_SHOP_GROUP_ID = 1001

export function getEventSubPagePath(key: EventSubPageKey): string {
  if (key === 'current') return CURRENT_EVENT_VERSION
  return key
}

export interface EventArchiveVersion {
  version: string
  label: string
  eventIds: number[]
}

/**
 * Archived version groups shown inside `/:locale/events/archive`.
 * Currently empty because this is the first version; when a new version arrives,
 * move the previous version's limited-time event IDs into a new entry here.
 */
export const EVENT_ARCHIVE_VERSIONS: readonly EventArchiveVersion[] = []
