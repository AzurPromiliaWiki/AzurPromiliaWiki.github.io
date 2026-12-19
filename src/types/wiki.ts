import type { LocalizedText } from '@/i18n'

export type ElementKey =
  | 'fire'
  | 'water'
  | 'wood'
  | 'wind'
  | 'thunder'
  | 'earth'
  | 'ice'
  | 'light'
  | 'dark'

export type HomesteadRoleKey =
  | 'elemental'
  | 'farming'
  | 'crafting'
  | 'kindling'
  | 'watering'
  | 'mining'
  | 'forging'
  | 'caretaking'
  | 'logging'

export type KiboTagKey =
  | 'juvenile'
  | 'growing'
  | 'mature'
  | 'overlimit'
  | 'sturdy'
  | 'energetic'
  | 'flying'
  | 'hunter'
  | 'swift'

export type EquipmentSlotKey = 'weapon' | 'top' | 'bottom' | 'headwear' | 'handwear'

export type ItemCategoryKey =
  | 'food'
  | 'kiboFactorFruit'
  | 'kiboEchoMaterial'
  | 'material'
  | 'starGift'
  | 'seed'
  | 'edibleCrop'
  | 'bundle'
  | 'resonance'
  | 'souvenir'
  | 'craftwork'
  | 'herb'
  | 'quest'
  | 'bondGift'
  | 'kiboGrowthItem'
  | 'starSealCard'
  | 'wildFruit'
  | 'cookingIngredient'
  | 'collectible'
  | 'kiboPotentialFruit'
  | 'explorationTool'
  | 'junk'
  | 'primordialFlow'
  | 'flower'
  | 'characterExp'
  | 'kiboExpFruit'
  | 'kiboVeinFruit'
  | 'buildingTool'
  | 'sleepwear'
  | 'summonTicket'
  | 'currency'
  | 'exchangeItem'
  | 'ascensionMaterial'
  | 'randomSoulItem'
  | 'starRhythm'
  | 'textileCrop'
  | 'equipmentMaterial'
  | 'potion'
  | 'ticket'
  | 'potentialTrainingMaterial'
  | 'kiboFruit'
  | 'soulMaterial'
  | 'mysteryStarSealCard'

export type WikiModuleKey =
  | 'characters'
  | 'kibo'
  | 'equipment'
  | 'items'
  | 'world'
  | 'mechanics'
  | 'updates'

export type WikiNavGroup = 'overview' | 'database' | 'world'

export interface BaseWikiEntry {
  id: string
  slug: string
  module: WikiModuleKey
  name: LocalizedText
  summary: LocalizedText
  tags?: string[]
  iconUrl?: string
  coverUrl?: string
  updatedAt?: string
}

export interface CharacterEntry extends BaseWikiEntry {
  module: 'characters'
  rarity?: number
  elements?: ElementKey[]
  weaponType?: string
  faction?: LocalizedText
}

export interface KiboEntry extends BaseWikiEntry {
  module: 'kibo'
  element?: ElementKey
  habitat?: LocalizedText
  homesteadRoles?: HomesteadRoleKey[]
  tags?: KiboTagKey[]
}

export interface EquipmentEntry extends BaseWikiEntry {
  module: 'equipment'
  rarity?: number
  slot?: EquipmentSlotKey
}

export interface ItemEntry extends BaseWikiEntry {
  module: 'items'
  rarity?: number
  category?: ItemCategoryKey
}

export interface ArticleEntry extends BaseWikiEntry {
  module: 'world' | 'mechanics' | 'updates'
  sections?: Array<{
    id: string
    heading: LocalizedText
    body: LocalizedText
  }>
}

export type AnyWikiEntry =
  | CharacterEntry
  | KiboEntry
  | EquipmentEntry
  | ItemEntry
  | ArticleEntry
