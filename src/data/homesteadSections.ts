import type { HomesteadEntry, HomesteadSubPageKey } from '@/types/wiki'

export type { HomesteadSubPageKey }

export interface HomesteadSubPageDefinition {
  key: HomesteadSubPageKey
  path: string
}

export const HOMESTEAD_SUB_PAGES: readonly HomesteadSubPageDefinition[] = [
  {
    key: 'production',
    path: 'production',
  },
  {
    key: 'home-gathering',
    path: 'home-gathering',
  },
  {
    key: 'world-gathering',
    path: 'world-gathering',
  },
] as const

export function matchesHomesteadSubPage(
  entry: HomesteadEntry,
  section: HomesteadSubPageDefinition,
): boolean {
  return entry.subPage === section.key
}

export function getHomesteadSubPage(key: HomesteadSubPageKey): HomesteadSubPageDefinition {
  const found = HOMESTEAD_SUB_PAGES.find((item) => item.key === key)
  if (!found) {
    throw new Error(`Unknown homestead sub-page: ${key}`)
  }
  return found
}

export function getHomesteadSubPageForEntry(
  entry: HomesteadEntry,
): HomesteadSubPageDefinition | undefined {
  return HOMESTEAD_SUB_PAGES.find((item) => item.key === entry.subPage)
}
