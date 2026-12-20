import type { DungeonCategoryKey } from '@/types/wiki'

export type DungeonSubPageKey =
  | 'domains'
  | 'commissions'
  | 'crisis'
  | 'abyss'
  | 'world-bosses'
  | 'training'
  | 'events'

export interface DungeonSubPageDefinition {
  key: DungeonSubPageKey
  path: string
  categories: readonly DungeonCategoryKey[]
}

export const DUNGEON_SUB_PAGES: readonly DungeonSubPageDefinition[] = [
  {
    key: 'domains',
    path: 'domains',
    categories: ['basicMaterial', 'bossChallenge', 'equipmentDomain', 'weeklyBoss'],
  },
  {
    key: 'commissions',
    path: 'commissions',
    categories: ['mainCommission'],
  },
  {
    key: 'crisis',
    path: 'crisis',
    categories: ['crisisCrusade'],
  },
  {
    key: 'abyss',
    path: 'abyss',
    categories: ['abyss'],
  },
  {
    key: 'world-bosses',
    path: 'world-bosses',
    categories: ['worldBoss'],
  },
  {
    key: 'training',
    path: 'training',
    categories: ['training'],
  },
  {
    key: 'events',
    path: 'events',
    categories: ['repeatEvent'],
  },
] as const

export function getDungeonSubPage(key: DungeonSubPageKey): DungeonSubPageDefinition {
  const found = DUNGEON_SUB_PAGES.find((item) => item.key === key)
  if (!found) {
    throw new Error(`Unknown dungeon sub-page: ${key}`)
  }
  return found
}

export function getDungeonSubPageForCategory(
  category: DungeonCategoryKey,
): DungeonSubPageDefinition | undefined {
  return DUNGEON_SUB_PAGES.find((item) => item.categories.includes(category))
}
