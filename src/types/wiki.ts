import type { LocalizedText } from '@/i18n'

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
  element?: string
  weaponType?: string
  faction?: LocalizedText
}

export interface KiboEntry extends BaseWikiEntry {
  module: 'kibo'
  element?: string
  habitat?: LocalizedText
  homesteadRoles?: string[]
}

export interface EquipmentEntry extends BaseWikiEntry {
  module: 'equipment'
  rarity?: number
  slot?: string
}

export interface ItemEntry extends BaseWikiEntry {
  module: 'items'
  rarity?: number
  category?: string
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
