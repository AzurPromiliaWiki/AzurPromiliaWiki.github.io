import type { ItemCategoryKey, ItemEntry } from '@/types/wiki'

export type ItemSubPageKey =
  | 'currencies'
  | 'growth'
  | 'kibo'
  | 'food'
  | 'homestead'
  | 'cosmetics'
  | 'gifts-misc'

export interface ItemSubPageDefinition {
  key: ItemSubPageKey
  path: string
  categories: readonly ItemCategoryKey[]
  includeUncategorized?: boolean
}

export const ITEM_SUB_PAGES: readonly ItemSubPageDefinition[] = [
  {
    key: 'currencies',
    path: 'currencies',
    categories: ['currency', 'summonTicket', 'primordialFlow', 'exchangeItem', 'ticket'],
  },
  {
    key: 'growth',
    path: 'growth',
    categories: [
      'starGift',
      'resonance',
      'characterExp',
      'ascensionMaterial',
    ],
  },
  {
    key: 'kibo',
    path: 'kibo',
    categories: [
      'kiboFactorFruit',
      'kiboEchoMaterial',
      'kiboGrowthItem',
      'starSealCard',
      'kiboPotentialFruit',
      'kiboExpFruit',
      'kiboVeinFruit',
      'mysteryStarSealCard',
      'kiboFruit',
      'potentialTrainingMaterial',
    ],
  },
  {
    key: 'food',
    path: 'food',
    categories: ['food', 'edibleCrop', 'herb', 'wildFruit', 'cookingIngredient'],
  },
  {
    key: 'homestead',
    path: 'homestead',
    categories: [
      'material',
      'seed',
      'craftwork',
      'flower',
      'buildingTool',
      'textileCrop',
      'equipmentMaterial',
      'soulMaterial',
      'randomSoulItem',
    ],
  },
  {
    key: 'cosmetics',
    path: 'cosmetics',
    categories: [
      'avatarCosmetic',
      'characterSkin',
      'kiboSkin',
      'playercardDress',
      'vehicle',
      'dormDecor',
      'homeBuilding',
      'libraryReading',
    ],
  },
  {
    key: 'gifts-misc',
    path: 'gifts-misc',
    categories: [
      'bundle',
      'souvenir',
      'quest',
      'bondGift',
      'collectible',
      'explorationTool',
      'junk',
      'sleepwear',
      'potion',
      'starRhythm',
    ],
    includeUncategorized: true,
  },
] as const

export function matchesItemSubPage(entry: ItemEntry, section: ItemSubPageDefinition): boolean {
  if (!entry.category) return Boolean(section.includeUncategorized)
  return section.categories.includes(entry.category)
}

export function getItemSubPage(key: ItemSubPageKey): ItemSubPageDefinition {
  const found = ITEM_SUB_PAGES.find((item) => item.key === key)
  if (!found) {
    throw new Error(`Unknown item sub-page: ${key}`)
  }
  return found
}

export function getItemSubPageForCategory(
  category?: ItemCategoryKey,
): ItemSubPageDefinition | undefined {
  if (!category) return ITEM_SUB_PAGES.find((item) => item.includeUncategorized)
  return ITEM_SUB_PAGES.find((item) => item.categories.includes(category))
}
