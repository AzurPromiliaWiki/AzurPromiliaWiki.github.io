import attrsData from './generated/attrs.json'
import charactersData from './generated/characters.json'
import characterTalentRunesData from './generated/character-talent-runes.json'
import dungeonsData from './generated/dungeons.json'
import eggsData from './generated/eggs.json'
import eventsData from './generated/events.json'
import equipmentData from './generated/equipment.json'
import equipmentSetsData from './generated/equipment-sets.json'
import equipmentSystemData from './generated/equipment-system.json'
import gachaData from './generated/gacha.json'
import homesteadData from './generated/homestead.json'
import itemsData from './generated/items.json'
import kiboData from './generated/kibo.json'
import kiboDnasData from './generated/kibo-dnas.json'
import kiboDuelBaseStatsData from './generated/kibo-duel-base-stats.json'
import kiboDuelSkillsData from './generated/kibo-duel-skills.json'
import kiboDuelTagsData from './generated/kibo-duel-tags.json'
import kiboFarmProductsData from './generated/kibo-farm-products.json'
import kiboHomesteadTalentsData from './generated/kibo-homestead-talents.json'
import kiboResearchLevelsData from './generated/kibo-research-levels.json'
import kiboSkillsData from './generated/kibo-skills.json'
import kiboStarsoulNodesData from './generated/kibo-starsoul-nodes.json'
import kiboSystemData from './generated/kibo-system.json'
import shopData from './generated/shop.json'
import soulessencesData from './generated/soulessences.json'
import { resolveAssetUrlsDeep } from '@/config/site'
import {
  hydrateAttrs,
  hydrateCharacterEntries,
  hydrateEquipmentEntries,
  hydrateHomesteadEntries,
  hydrateKiboEntries,
} from './hydrate'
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
const ATTRS_DICT = attrsData as unknown as Record<string, Record<string, unknown>>

export const CHARACTERS: CharacterEntry[] = resolveAssetUrlsDeep(
  hydrateAttrs(
    hydrateCharacterEntries(
      charactersData as unknown as Record<string, unknown>[],
      {
        'character-talent-runes': characterTalentRunesData as unknown as Record<string, Record<string, unknown>>,
      },
    ),
    ATTRS_DICT,
  ) as unknown as CharacterEntry[],
)
export const KIBO_LIST: KiboEntry[] = resolveAssetUrlsDeep(
  hydrateAttrs(
    hydrateKiboEntries(
      kiboData as unknown as Record<string, unknown>[],
      {
        'kibo-starsoul-nodes': kiboStarsoulNodesData as unknown as Record<string, Record<string, unknown>>,
        'kibo-dnas': kiboDnasData as unknown as Record<string, Record<string, unknown>>,
        'kibo-skills': kiboSkillsData as unknown as Record<string, Record<string, unknown>>,
        'kibo-duel-skills': kiboDuelSkillsData as unknown as Record<string, Record<string, unknown>>,
        'kibo-duel-tags': kiboDuelTagsData as unknown as Record<string, Record<string, unknown>>,
        'kibo-duel-base-stats': kiboDuelBaseStatsData as unknown as Record<string, Record<string, unknown>>,
        'kibo-research-levels': kiboResearchLevelsData as unknown as Record<string, Record<string, unknown>>,
        'kibo-homestead-talents': kiboHomesteadTalentsData as unknown as Record<string, Record<string, unknown>>,
        'kibo-farm-products': kiboFarmProductsData as unknown as Record<string, Record<string, unknown>>,
      },
    ),
    ATTRS_DICT,
  ) as unknown as KiboEntry[],
)
export const EGGS_LIST: EggEntry[] = resolveAssetUrlsDeep(eggsData as EggEntry[])
export const KIBO_SYSTEM: KiboSystemReference = resolveAssetUrlsDeep(
  hydrateAttrs(
    kiboSystemData as unknown as KiboSystemReference,
    ATTRS_DICT,
  ),
)
export const SOULESSENCES_LIST: SoulessenceEntry[] = resolveAssetUrlsDeep(
  hydrateAttrs(
    soulessencesData as unknown as SoulessenceEntry[],
    ATTRS_DICT,
  ),
)
export const EQUIPMENT_LIST: EquipmentEntry[] = resolveAssetUrlsDeep(
  hydrateAttrs(
    hydrateEquipmentEntries(
      equipmentData as unknown as Record<string, unknown>[],
      equipmentSetsData as unknown as Record<string, Record<string, unknown>>,
    ) as unknown as EquipmentEntry[],
    ATTRS_DICT,
  ),
)
export const EQUIPMENT_SYSTEM: EquipmentSystemReference = resolveAssetUrlsDeep(
  hydrateAttrs(
    equipmentSystemData as unknown as EquipmentSystemReference,
    ATTRS_DICT,
  ),
)
export const ITEMS_LIST: ItemEntry[] = resolveAssetUrlsDeep(
  hydrateAttrs(
    itemsData as unknown as ItemEntry[],
    ATTRS_DICT,
  ),
)
export const DUNGEONS_LIST: DungeonEntry[] = resolveAssetUrlsDeep(dungeonsData as DungeonEntry[])
export const GACHA_LIST: GachaEntry[] = resolveAssetUrlsDeep(gachaData as GachaEntry[])
export const HOMESTEAD_LIST: HomesteadEntry[] = resolveAssetUrlsDeep(
  hydrateHomesteadEntries(
    homesteadData as unknown as Record<string, unknown>[],
    kiboHomesteadTalentsData as unknown as Record<string, Record<string, unknown>>,
  ) as unknown as HomesteadEntry[],
)
export const EVENTS_LIST: EventEntry[] = resolveAssetUrlsDeep(eventsData as EventEntry[])
export const SHOP_DATA: ShopData = resolveAssetUrlsDeep(shopData as ShopData)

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
