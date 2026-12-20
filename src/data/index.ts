import charactersData from './generated/characters.json'
import dungeonsData from './generated/dungeons.json'
import equipmentData from './generated/equipment.json'
import gachaData from './generated/gacha.json'
import itemsData from './generated/items.json'
import kiboData from './generated/kibo.json'
import soulessencesData from './generated/soulessences.json'
import type {
  AnyWikiEntry,
  ArticleEntry,
  CharacterEntry,
  DungeonEntry,
  EquipmentEntry,
  GachaEntry,
  ItemEntry,
  KiboEntry,
  SoulessenceEntry,
  WikiModuleKey,
  WikiNavGroup,
} from '@/types/wiki'

/**
 * Generated game data registries.
 * Article modules remain manually authored.
 */
export const CHARACTERS: CharacterEntry[] = charactersData as CharacterEntry[]
export const KIBO_LIST: KiboEntry[] = kiboData as KiboEntry[]
export const SOULESSENCES_LIST: SoulessenceEntry[] = soulessencesData as SoulessenceEntry[]
export const EQUIPMENT_LIST: EquipmentEntry[] = equipmentData as EquipmentEntry[]
export const ITEMS_LIST: ItemEntry[] = itemsData as ItemEntry[]
export const DUNGEONS_LIST: DungeonEntry[] = dungeonsData as DungeonEntry[]
export const GACHA_LIST: GachaEntry[] = gachaData as GachaEntry[]
export const WORLD_ARTICLES: ArticleEntry[] = []
export const MECHANICS_ARTICLES: ArticleEntry[] = []
export const UPDATE_ARTICLES: ArticleEntry[] = []

export interface WikiModuleDefinition {
  key: WikiModuleKey
  group: Exclude<WikiNavGroup, 'overview'>
  path: string
  dataFile: string
  supportsDetail: boolean
  supportsViewToggle: boolean
  entries: AnyWikiEntry[]
}

export const WIKI_MODULES: WikiModuleDefinition[] = [
  {
    key: 'characters',
    group: 'database',
    path: 'characters',
    dataFile: 'src/data/index.ts → CHARACTERS',
    supportsDetail: true,
    supportsViewToggle: true,
    entries: CHARACTERS,
  },
  {
    key: 'kibo',
    group: 'database',
    path: 'kibo',
    dataFile: 'src/data/index.ts → KIBO_LIST',
    supportsDetail: true,
    supportsViewToggle: true,
    entries: KIBO_LIST,
  },
  {
    key: 'soulessences',
    group: 'database',
    path: 'soulessences',
    dataFile: 'src/data/index.ts → SOULESSENCES_LIST',
    supportsDetail: true,
    supportsViewToggle: true,
    entries: SOULESSENCES_LIST,
  },
  {
    key: 'equipment',
    group: 'database',
    path: 'equipment',
    dataFile: 'src/data/index.ts → EQUIPMENT_LIST',
    supportsDetail: true,
    supportsViewToggle: true,
    entries: EQUIPMENT_LIST,
  },
  {
    key: 'items',
    group: 'database',
    path: 'items',
    dataFile: 'src/data/index.ts → ITEMS_LIST',
    supportsDetail: true,
    supportsViewToggle: true,
    entries: ITEMS_LIST,
  },
  {
    key: 'dungeons',
    group: 'database',
    path: 'dungeons',
    dataFile: 'src/data/index.ts → DUNGEONS_LIST',
    supportsDetail: true,
    supportsViewToggle: true,
    entries: DUNGEONS_LIST,
  },
  {
    key: 'gacha',
    group: 'database',
    path: 'gacha',
    dataFile: 'src/data/index.ts → GACHA_LIST',
    supportsDetail: true,
    supportsViewToggle: true,
    entries: GACHA_LIST,
  },
  {
    key: 'world',
    group: 'world',
    path: 'world',
    dataFile: 'src/data/index.ts → WORLD_ARTICLES',
    supportsDetail: true,
    supportsViewToggle: false,
    entries: WORLD_ARTICLES,
  },
  {
    key: 'mechanics',
    group: 'world',
    path: 'mechanics',
    dataFile: 'src/data/index.ts → MECHANICS_ARTICLES',
    supportsDetail: true,
    supportsViewToggle: false,
    entries: MECHANICS_ARTICLES,
  },
  {
    key: 'updates',
    group: 'world',
    path: 'updates',
    dataFile: 'src/data/index.ts → UPDATE_ARTICLES',
    supportsDetail: true,
    supportsViewToggle: false,
    entries: UPDATE_ARTICLES,
  },
]

export function getModuleDefinition(key: WikiModuleKey): WikiModuleDefinition {
  const found = WIKI_MODULES.find((item) => item.key === key)
  if (!found) {
    throw new Error(`Unknown wiki module: ${key}`)
  }
  return found
}

export function getAllEntries(): AnyWikiEntry[] {
  return WIKI_MODULES.flatMap((mod) => mod.entries)
}
