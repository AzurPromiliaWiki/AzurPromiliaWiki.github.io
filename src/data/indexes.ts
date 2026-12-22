import {
  CHARACTERS,
  DUNGEONS_LIST,
  EGGS_LIST,
  EQUIPMENT_LIST,
  GACHA_LIST,
  HOMESTEAD_LIST,
  ITEMS_LIST,
  KIBO_LIST,
  SOULESSENCES_LIST,
} from '@/data'
import type { DungeonEntry, DungeonStage } from '@/types/wiki'

export interface DungeonStageRef {
  dungeon: DungeonEntry
  stage: DungeonStage
}

export const CHARACTER_BY_ID = new Map(CHARACTERS.map((entry) => [entry.id, entry]))
export const KIBO_BY_ID = new Map(KIBO_LIST.map((entry) => [entry.id, entry]))
export const EGG_BY_ID = new Map(EGGS_LIST.map((entry) => [entry.id, entry]))
export const SOULESSENCE_BY_ID = new Map(SOULESSENCES_LIST.map((entry) => [entry.id, entry]))
export const ITEM_BY_ID = new Map(ITEMS_LIST.map((entry) => [entry.id, entry]))
export const EQUIPMENT_BY_ID = new Map(EQUIPMENT_LIST.map((entry) => [entry.id, entry]))
export const DUNGEON_BY_ID = new Map(DUNGEONS_LIST.map((entry) => [entry.id, entry]))
export const GACHA_BY_ID = new Map(GACHA_LIST.map((entry) => [entry.id, entry]))
export const HOMESTEAD_BY_ID = new Map(HOMESTEAD_LIST.map((entry) => [entry.id, entry]))

export const DUNGEON_STAGE_BY_ID: Map<string, DungeonStageRef> = (() => {
  const map = new Map<string, DungeonStageRef>()
  for (const dungeon of DUNGEONS_LIST) {
    for (const stage of dungeon.stages) {
      map.set(stage.id, { dungeon, stage })
    }
  }
  return map
})()
