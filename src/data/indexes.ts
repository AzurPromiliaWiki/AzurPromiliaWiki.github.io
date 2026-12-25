import {
  CHARACTERS,
  DUNGEONS_LIST,
  EGGS_LIST,
  EQUIPMENT_LIST,
  GACHA_LIST,
  HOMESTEAD_LIST,
  ITEMS_LIST,
  KIBO_LIST,
  SHOP_DATA,
  SOULESSENCES_LIST,
} from '@/data'
import { CURRENT_EVENT_VERSION, STARLIGHT_SHOP_GROUP_ID } from '@/data/eventSections'
import type { LocalizedText } from '@/i18n'
import type {
  DungeonEntry,
  DungeonStage,
  KiboHomesteadTalent,
  ShopGroupData,
  ShopItemRef,
} from '@/types/wiki'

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

export interface KiboShopSource {
  route: string
  groupName: LocalizedText
  shopName: LocalizedText
  goodsId: number
  costs: ShopItemRef[]
  limitCount?: number
  unlockDesc?: LocalizedText
}

export const KIBO_SHOP_SOURCES_BY_ID: Map<string, KiboShopSource[]> = (() => {
  const map = new Map<string, KiboShopSource[]>()
  const scanGroups = (groups: ShopGroupData[], defaultRoute: string) => {
    for (const group of groups) {
      const route =
        group.groupId === STARLIGHT_SHOP_GROUP_ID
          ? `events/${CURRENT_EVENT_VERSION}?tab=shop`
          : defaultRoute
      for (const shop of group.shops) {
        for (const good of shop.goods) {
          for (const item of good.items) {
            if (!item.itemId?.startsWith('kibo-')) continue
            const list = map.get(item.itemId) ?? []
            list.push({
              route,
              groupName: group.name,
              shopName: shop.name,
              goodsId: good.goodsId,
              costs: good.costs,
              limitCount: good.limitCount,
              unlockDesc: good.unlockDesc,
            })
            map.set(item.itemId, list)
          }
        }
      }
    }
  }
  scanGroups(SHOP_DATA.mallGroups, 'shop/mall')
  scanGroups(SHOP_DATA.exchangeGroups, 'shop/exchange')
  scanGroups(SHOP_DATA.worldGroups, 'shop/exchange')
  return map
})()

export const HOMESTEAD_TALENT_BY_ID: Map<string, KiboHomesteadTalent> = (() => {
  const map = new Map<string, KiboHomesteadTalent>()
  for (const entry of HOMESTEAD_LIST) {
    for (const talent of entry.talents ?? []) {
      const key = String(talent.groupId)
      if (!map.has(key)) map.set(key, talent)
    }
  }
  for (const kibo of KIBO_LIST) {
    for (const detail of kibo.homestead?.laborDetails ?? []) {
      for (const talent of detail.talents ?? []) {
        const key = String(talent.groupId)
        if (!map.has(key)) map.set(key, talent)
      }
    }
  }
  return map
})()
