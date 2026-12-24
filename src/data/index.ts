import charactersData from './generated/characters.json'
import dungeonsData from './generated/dungeons.json'
import eggsData from './generated/eggs.json'
import eventsData from './generated/events.json'
import equipmentData from './generated/equipment.json'
import equipmentSystemData from './generated/equipment-system.json'
import gachaData from './generated/gacha.json'
import homesteadData from './generated/homestead.json'
import itemsData from './generated/items.json'
import kiboData from './generated/kibo.json'
import kiboSystemData from './generated/kibo-system.json'
import shopData from './generated/shop.json'
import soulessencesData from './generated/soulessences.json'
import type {
  AnyWikiEntry,
  CharacterEntry,
  DungeonEntry,
  EggEntry,
  EquipmentEntry,
  EquipmentSystemReference,
  EventEntry,
  GachaEntry,
  HomesteadEntry,
  ItemEntry,
  KiboEntry,
  KiboSystemReference,
  ShopData,
  SoulessenceEntry,
  WikiModuleKey,
  WikiNavGroup,
} from '@/types/wiki'

/**
 * Generated game data registries.
 */
export const CHARACTERS: CharacterEntry[] = charactersData as CharacterEntry[]
export const KIBO_LIST: KiboEntry[] = kiboData as KiboEntry[]
export const EGGS_LIST: EggEntry[] = eggsData as EggEntry[]
export const KIBO_SYSTEM: KiboSystemReference = kiboSystemData as KiboSystemReference
export const SOULESSENCES_LIST: SoulessenceEntry[] = soulessencesData as SoulessenceEntry[]
export const EQUIPMENT_LIST: EquipmentEntry[] = equipmentData as EquipmentEntry[]
export const EQUIPMENT_SYSTEM: EquipmentSystemReference = equipmentSystemData as EquipmentSystemReference
export const ITEMS_LIST: ItemEntry[] = itemsData as ItemEntry[]
export const DUNGEONS_LIST: DungeonEntry[] = dungeonsData as DungeonEntry[]
export const GACHA_LIST: GachaEntry[] = gachaData as GachaEntry[]
export const HOMESTEAD_LIST: HomesteadEntry[] = homesteadData as HomesteadEntry[]
export const EVENTS_LIST: EventEntry[] = eventsData as EventEntry[]
export const SHOP_DATA: ShopData = shopData as ShopData

export interface WikiModuleDefinition {
  key: WikiModuleKey
  group: Exclude<WikiNavGroup, 'overview'>
  path: string
  dataFile: string
  supportsDetail: boolean
  entries: AnyWikiEntry[]
}

export const WIKI_MODULES: WikiModuleDefinition[] = [
  {
    key: 'characters',
    group: 'database',
    path: 'characters',
    dataFile: 'src/data/index.ts → CHARACTERS',
    supportsDetail: true,
    entries: CHARACTERS,
  },
  {
    key: 'kibo',
    group: 'database',
    path: 'kibo',
    dataFile: 'src/data/index.ts → KIBO_LIST',
    supportsDetail: true,
    entries: KIBO_LIST,
  },
  {
    key: 'eggs',
    group: 'database',
    path: 'kibo/eggs',
    dataFile: 'src/data/index.ts → EGGS_LIST',
    supportsDetail: true,
    entries: EGGS_LIST,
  },
  {
    key: 'soulessences',
    group: 'database',
    path: 'soulessences',
    dataFile: 'src/data/index.ts → SOULESSENCES_LIST',
    supportsDetail: true,
    entries: SOULESSENCES_LIST,
  },
  {
    key: 'equipment',
    group: 'database',
    path: 'equipment',
    dataFile: 'src/data/index.ts → EQUIPMENT_LIST',
    supportsDetail: true,
    entries: EQUIPMENT_LIST,
  },
  {
    key: 'items',
    group: 'database',
    path: 'items',
    dataFile: 'src/data/index.ts → ITEMS_LIST',
    supportsDetail: true,
    entries: ITEMS_LIST,
  },
  {
    key: 'dungeons',
    group: 'database',
    path: 'dungeons',
    dataFile: 'src/data/index.ts → DUNGEONS_LIST',
    supportsDetail: true,
    entries: DUNGEONS_LIST,
  },
  {
    key: 'gacha',
    group: 'database',
    path: 'gacha',
    dataFile: 'src/data/index.ts → GACHA_LIST',
    supportsDetail: true,
    entries: GACHA_LIST,
  },
  {
    key: 'homestead',
    group: 'database',
    path: 'homestead',
    dataFile: 'src/data/index.ts → HOMESTEAD_LIST',
    supportsDetail: true,
    entries: HOMESTEAD_LIST,
  },
  {
    key: 'events',
    group: 'database',
    path: 'events',
    dataFile: 'src/data/index.ts → EVENTS_LIST',
    supportsDetail: true,
    entries: EVENTS_LIST,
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
