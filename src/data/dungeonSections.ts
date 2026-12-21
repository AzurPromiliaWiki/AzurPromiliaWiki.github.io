import type { DungeonCategoryKey } from '@/types/wiki'

export type DungeonSubPageKey =
  | 'basic-materials'
  | 'boss-challenges'
  | 'equipment-domains'
  | 'weekly-bosses'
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
    key: 'basic-materials',
    path: 'basic-materials',
    categories: ['basicMaterial'],
  },
  {
    key: 'boss-challenges',
    path: 'boss-challenges',
    categories: ['bossChallenge'],
  },
  {
    key: 'equipment-domains',
    path: 'equipment-domains',
    categories: ['equipmentDomain'],
  },
  {
    key: 'weekly-bosses',
    path: 'weekly-bosses',
    categories: ['weeklyBoss'],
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
