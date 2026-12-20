import { DUNGEONS_LIST, GACHA_LIST } from '@/data'
import type { DungeonEntry, GachaEntry } from '@/types/wiki'

export interface ReverseDropSource {
  dungeon: DungeonEntry
  stageCodes: string[]
}

export const DROP_SOURCES_BY_REF: Map<string, ReverseDropSource[]> = (() => {
  const map = new Map<string, Map<string, ReverseDropSource>>()
  for (const dungeon of DUNGEONS_LIST) {
    for (const stage of dungeon.stages) {
      const stageLabel =
        stage.code ?? (stage.difficulty ? `Lv.${stage.recommendedLevel ?? stage.difficulty}` : '')
      for (const drop of stage.drops) {
        if (drop.refId === 'currency-10') continue
        let byDungeon = map.get(drop.refId)
        if (!byDungeon) {
          byDungeon = new Map()
          map.set(drop.refId, byDungeon)
        }
        let rec = byDungeon.get(dungeon.id)
        if (!rec) {
          rec = { dungeon, stageCodes: [] }
          byDungeon.set(dungeon.id, rec)
        }
        if (stageLabel && !rec.stageCodes.includes(stageLabel)) rec.stageCodes.push(stageLabel)
      }
    }
  }
  const result = new Map<string, ReverseDropSource[]>()
  for (const [refId, byDungeon] of map.entries()) result.set(refId, [...byDungeon.values()])
  return result
})()

export const GACHA_SOURCES_BY_TARGET: Map<string, GachaEntry[]> = (() => {
  const map = new Map<string, GachaEntry[]>()
  for (const gacha of GACHA_LIST) {
    for (const target of gacha.featuredTargets) {
      const list = map.get(target.id) ?? []
      if (!list.some((item) => item.id === gacha.id)) list.push(gacha)
      map.set(target.id, list)
    }
  }
  for (const list of map.values()) {
    list.sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || (a.gameId ?? 0) - (b.gameId ?? 0))
  }
  return map
})()
