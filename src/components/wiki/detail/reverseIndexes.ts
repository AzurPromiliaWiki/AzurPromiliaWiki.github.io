import {
  CHARACTERS,
  DUNGEONS_LIST,
  EQUIPMENT_LIST,
  EQUIPMENT_SYSTEM,
  GACHA_LIST,
  ITEMS_LIST,
  SOULESSENCES_LIST,
} from '@/data'
import type { EntityLinkKind } from '@/components/wiki/EntityLink'
import { resolveLocalizedText, type Locale, type LocalizedText } from '@/i18n'
import type { TranslationSchema } from '@/i18n/messages/zh'
import type {
  CharacterEntry,
  DungeonCategoryKey,
  DungeonDrop,
  DungeonEntry,
  DungeonStage,
  EquipmentForgeRecipe,
  GachaEntry,
  ItemEntry,
} from '@/types/wiki'

export type DropSourceKind = 'regular' | 'firstClear' | 'extra' | 'star' | 'milestone'

export function getDropSourceKindLabel(kind: DropSourceKind, t: TranslationSchema): string {
  switch (kind) {
    case 'regular':
      return t.detail.dropSourceRegular
    case 'firstClear':
      return t.detail.dropSourceFirstClear
    case 'extra':
      return t.detail.dropSourceExtra
    case 'star':
      return t.detail.dropSourceStar
    case 'milestone':
      return t.detail.dropSourceMilestone
  }
}

export interface ReverseDropSource {
  dungeon: DungeonEntry
  stageCodes: string[]
  kinds: DropSourceKind[]
}

export interface StageDropSource {
  key: string
  dungeon: DungeonEntry
  stage: DungeonStage
  kinds: DropSourceKind[]
}

const DUNGEON_CATEGORY_ORDER: Record<DungeonCategoryKey, number> = {
  equipmentDomain: 0,
  crisisCrusade: 1,
  basicMaterial: 2,
  bossChallenge: 3,
  weeklyBoss: 4,
  mainCommission: 5,
  abyss: 6,
  training: 7,
  repeatEvent: 8,
}

export function sortStageSources(sources: StageDropSource[]): StageDropSource[] {
  return [...sources].sort((a, b) => {
    const orderDiff =
      (DUNGEON_CATEGORY_ORDER[a.dungeon.category] ?? 99) -
      (DUNGEON_CATEGORY_ORDER[b.dungeon.category] ?? 99)
    if (orderDiff !== 0) return orderDiff
    const dDiff = a.dungeon.id.localeCompare(b.dungeon.id)
    if (dDiff !== 0) return dDiff
    return (
      (a.stage.difficulty ?? a.stage.recommendedLevel ?? 0) -
      (b.stage.difficulty ?? b.stage.recommendedLevel ?? 0)
    )
  })
}

export function formatStageLabel(source: StageDropSource, locale: Locale): string {
  const dungeonName = resolveLocalizedText(source.dungeon.name, locale) ?? ''
  const stageName = source.stage.name ? resolveLocalizedText(source.stage.name, locale) : ''
  const code = source.stage.code ?? ''

  if (stageName) {
    const stagePart = code ? `${code} ${stageName}` : stageName
    return `${dungeonName} · ${stagePart}`
  }
  if (code) {
    return `${dungeonName} ${code}`
  }
  if (source.stage.recommendedLevel !== undefined) {
    return `${dungeonName} Lv.${source.stage.recommendedLevel}`
  }
  return dungeonName
}

const SOURCE_LOOKUP_DUNGEON_CATEGORIES: ReadonlySet<DungeonCategoryKey> = new Set([
  'bossChallenge',
  'equipmentDomain',
  'weeklyBoss',
  'mainCommission',
  'crisisCrusade',
])

const ALWAYS_EXCLUDED_DROP_REF_IDS: ReadonlySet<string> = new Set(['currency-10'])

const BASIC_MATERIAL_DROP_REF_IDS: ReadonlySet<string> = (() => {
  const ids = new Set<string>()
  const collect = (drops: DungeonDrop[] | undefined) => {
    if (!drops) return
    for (const drop of drops) {
      if (!ALWAYS_EXCLUDED_DROP_REF_IDS.has(drop.refId)) ids.add(drop.refId)
    }
  }
  for (const dungeon of DUNGEONS_LIST) {
    if (dungeon.category !== 'basicMaterial') continue
    for (const stage of dungeon.stages) {
      collect(stage.drops)
      collect(stage.firstClearDrops)
      collect(stage.extraDrops)
      if (stage.starRewards) {
        for (const starDrops of stage.starRewards) collect(starDrops)
      }
    }
    if (dungeon.milestoneRewards) {
      for (const ms of dungeon.milestoneRewards) collect(ms.drops)
    }
  }
  return ids
})()

export const DROP_SOURCES_BY_REF: Map<string, ReverseDropSource[]> = (() => {
  const map = new Map<string, Map<string, ReverseDropSource>>()
  const registerDrops = (
    dungeon: DungeonEntry,
    drops: DungeonDrop[] | undefined,
    stageLabel: string,
    kind: DropSourceKind,
  ) => {
    if (!drops || drops.length === 0) return
    const isBasicMaterialDungeon = dungeon.category === 'basicMaterial'
    for (const drop of drops) {
      if (ALWAYS_EXCLUDED_DROP_REF_IDS.has(drop.refId)) continue
      if (!isBasicMaterialDungeon && BASIC_MATERIAL_DROP_REF_IDS.has(drop.refId)) continue
      let byDungeon = map.get(drop.refId)
      if (!byDungeon) {
        byDungeon = new Map()
        map.set(drop.refId, byDungeon)
      }
      let rec = byDungeon.get(dungeon.id)
      if (!rec) {
        rec = { dungeon, stageCodes: [], kinds: [] }
        byDungeon.set(dungeon.id, rec)
      }
      if (stageLabel && !rec.stageCodes.includes(stageLabel)) rec.stageCodes.push(stageLabel)
      if (!rec.kinds.includes(kind)) rec.kinds.push(kind)
    }
  }

  for (const dungeon of DUNGEONS_LIST) {
    if (
      dungeon.category !== 'basicMaterial' &&
      !SOURCE_LOOKUP_DUNGEON_CATEGORIES.has(dungeon.category)
    ) {
      continue
    }
    for (const stage of dungeon.stages) {
      const stageLabel =
        stage.code ?? (stage.difficulty ? `Lv.${stage.recommendedLevel ?? stage.difficulty}` : '')
      registerDrops(dungeon, stage.drops, stageLabel, 'regular')
      registerDrops(dungeon, stage.firstClearDrops, stageLabel, 'firstClear')
      registerDrops(dungeon, stage.extraDrops, stageLabel, 'extra')
      if (stage.starRewards) {
        for (const starDrops of stage.starRewards) {
          registerDrops(dungeon, starDrops, stageLabel, 'star')
        }
      }
    }
    if (dungeon.milestoneRewards) {
      for (const ms of dungeon.milestoneRewards) {
        registerDrops(dungeon, ms.drops, '', 'milestone')
      }
    }
  }
  const result = new Map<string, ReverseDropSource[]>()
  for (const [refId, byDungeon] of map.entries()) result.set(refId, [...byDungeon.values()])
  return result
})()

export const STAGE_DROP_SOURCES_BY_REF: Map<string, StageDropSource[]> = (() => {
  const map = new Map<string, Map<string, StageDropSource>>()
  const registerStageDrops = (
    dungeon: DungeonEntry,
    stage: DungeonStage,
    drops: DungeonDrop[] | undefined,
    kind: DropSourceKind,
  ) => {
    if (!drops || drops.length === 0) return
    const stageKey = `${dungeon.id}::${stage.id}`
    for (const drop of drops) {
      if (
        ALWAYS_EXCLUDED_DROP_REF_IDS.has(drop.refId) ||
        BASIC_MATERIAL_DROP_REF_IDS.has(drop.refId)
      ) {
        continue
      }
      let byStage = map.get(drop.refId)
      if (!byStage) {
        byStage = new Map()
        map.set(drop.refId, byStage)
      }
      let rec = byStage.get(stageKey)
      if (!rec) {
        rec = { key: stageKey, dungeon, stage, kinds: [] }
        byStage.set(stageKey, rec)
      }
      if (!rec.kinds.includes(kind)) rec.kinds.push(kind)
    }
  }

  for (const dungeon of DUNGEONS_LIST) {
    if (!SOURCE_LOOKUP_DUNGEON_CATEGORIES.has(dungeon.category)) continue
    for (const stage of dungeon.stages) {
      registerStageDrops(dungeon, stage, stage.drops, 'regular')
      registerStageDrops(dungeon, stage, stage.firstClearDrops, 'firstClear')
      registerStageDrops(dungeon, stage, stage.extraDrops, 'extra')
      if (stage.starRewards) {
        for (const starDrops of stage.starRewards) {
          registerStageDrops(dungeon, stage, starDrops, 'star')
        }
      }
    }
  }

  const result = new Map<string, StageDropSource[]>()
  for (const [refId, byStage] of map.entries()) result.set(refId, [...byStage.values()])
  return result
})()

export type ItemUsageKind =
  | 'characterAscension'
  | 'characterSkill'
  | 'characterTalent'
  | 'starGiftCompose'
  | 'equipmentUpgrade'
  | 'soulessenceDecompose'
  | 'gachaCost'
  | 'dungeonStamina'

export interface ItemUsageSource {
  kind: ItemUsageKind
  entityKind: EntityLinkKind
  route: string
  id: string
  name: LocalizedText
  iconUrl?: string
}

export const ITEM_USAGES_BY_ID: Map<string, ItemUsageSource[]> = (() => {
  const map = new Map<string, Map<string, ItemUsageSource>>()
  const add = (itemId: string, source: ItemUsageSource) => {
    if (BASIC_MATERIAL_DROP_REF_IDS.has(itemId)) return
    let bucket = map.get(itemId)
    if (!bucket) {
      bucket = new Map()
      map.set(itemId, bucket)
    }
    const key = `${source.kind}:${source.id}`
    if (!bucket.has(key)) bucket.set(key, source)
  }

  for (const char of CHARACTERS) {
    const base = {
      entityKind: 'character' as const,
      route: `characters/${char.slug}`,
      id: char.id,
      name: char.name,
      iconUrl: char.iconUrl,
    }
    for (const asc of char.ascensions ?? []) {
      if (asc.coinCost && asc.coinCost > 0) add('currency-2', { ...base, kind: 'characterAscension' })
      for (const item of asc.items ?? []) add(item.itemId, { ...base, kind: 'characterAscension' })
    }
    for (const skill of char.skills ?? []) {
      for (const lvl of skill.levels ?? []) {
        if (lvl.goldCost && lvl.goldCost > 0) add('currency-2', { ...base, kind: 'characterSkill' })
        for (const item of lvl.items ?? []) add(item.itemId, { ...base, kind: 'characterSkill' })
      }
    }
    for (const tr of char.talentRanks ?? []) {
      for (const cost of tr.breakthroughCosts ?? []) {
        add(cost.itemId, { ...base, kind: 'characterTalent' })
      }
      for (const node of tr.nodes ?? []) {
        if (node.runeItemId) add(node.runeItemId, { ...base, kind: 'characterTalent' })
        if (node.coinCost && node.coinCost > 0) add('currency-2', { ...base, kind: 'characterTalent' })
        for (const cost of node.particleCosts ?? []) {
          add(cost.itemId, { ...base, kind: 'characterTalent' })
        }
      }
    }
  }

  for (const equip of EQUIPMENT_LIST) {
    const base = {
      entityKind: 'equipment' as const,
      route: `equipment/${equip.slug}`,
      id: equip.id,
      name: equip.name,
      iconUrl: equip.iconUrl,
    }
    for (const lvl of equip.upgradeLevels ?? []) {
      for (const cost of lvl.cost ?? []) {
        add(cost.itemId, { ...base, kind: 'equipmentUpgrade' })
      }
    }
  }

  for (const soul of SOULESSENCES_LIST) {
    const base = {
      entityKind: 'soulessence' as const,
      route: `soulessences/${soul.slug}`,
      id: soul.id,
      name: soul.name,
      iconUrl: soul.iconUrl,
    }
    for (const dec of soul.decomposed ?? []) {
      add(dec.itemId, { ...base, kind: 'soulessenceDecompose' })
    }
  }

  for (const gacha of GACHA_LIST) {
    if (gacha.costItemId) {
      add(gacha.costItemId, {
        kind: 'gachaCost',
        entityKind: 'gacha',
        route: `gacha/${gacha.slug}`,
        id: gacha.id,
        name: gacha.name,
        iconUrl: gacha.iconUrl,
      })
    }
  }

  for (const item of ITEMS_LIST) {
    const materials = item.starGift?.compose?.materials
    if (!materials?.length) continue
    const base = {
      kind: 'starGiftCompose' as const,
      entityKind: 'item' as const,
      route: `items/${item.slug}`,
      id: item.id,
      name: item.name,
      iconUrl: item.iconUrl,
    }
    for (const mat of materials) {
      add(mat.itemId, base)
    }
  }

  for (const dungeon of DUNGEONS_LIST) {
    const base = {
      kind: 'dungeonStamina' as const,
      entityKind: 'dungeon' as const,
      route: `dungeons/${dungeon.slug}`,
      id: dungeon.id,
      name: dungeon.name,
      iconUrl: dungeon.iconUrl,
    }
    if (dungeon.staminaCost) add(dungeon.staminaCost.itemId, base)
    for (const stage of dungeon.stages) {
      if (stage.staminaCost) add(stage.staminaCost.itemId, base)
    }
  }

  const result = new Map<string, ItemUsageSource[]>()
  for (const [itemId, bucket] of map.entries()) result.set(itemId, [...bucket.values()])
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

export interface RecommendedCharacterMatch {
  character: CharacterEntry
  isPrimary: boolean
}

function addCharacterMatch(
  map: Map<string, Map<string, RecommendedCharacterMatch>>,
  targetId: string,
  character: CharacterEntry,
  isPrimary: boolean,
) {
  let byChar = map.get(targetId)
  if (!byChar) {
    byChar = new Map()
    map.set(targetId, byChar)
  }
  const existing = byChar.get(character.id)
  if (!existing || (isPrimary && !existing.isPrimary)) {
    byChar.set(character.id, { character, isPrimary })
  }
}

function finalizeCharacterMap(
  raw: Map<string, Map<string, RecommendedCharacterMatch>>,
): Map<string, RecommendedCharacterMatch[]> {
  const result = new Map<string, RecommendedCharacterMatch[]>()
  for (const [targetId, byChar] of raw.entries()) {
    const list = [...byChar.values()].sort(
      (a, b) => Number(b.isPrimary) - Number(a.isPrimary) || (a.character.gameId ?? 0) - (b.character.gameId ?? 0),
    )
    result.set(targetId, list)
  }
  return result
}

export const RECOMMENDED_CHARS_BY_SOULESSENCE: Map<string, RecommendedCharacterMatch[]> = (() => {
  const raw = new Map<string, Map<string, RecommendedCharacterMatch>>()
  for (const ch of CHARACTERS) {
    for (const rec of ch.recommendedSoulessences ?? []) {
      addCharacterMatch(raw, rec.id, ch, Boolean(rec.isPrimary))
    }
  }
  return finalizeCharacterMap(raw)
})()

export const RECOMMENDED_CHARS_BY_KIBO: Map<string, RecommendedCharacterMatch[]> = (() => {
  const raw = new Map<string, Map<string, RecommendedCharacterMatch>>()
  for (const ch of CHARACTERS) {
    if (ch.companionKiboId) {
      addCharacterMatch(raw, ch.companionKiboId, ch, true)
    }
    for (const kiboId of ch.recommendedKiboIds ?? []) {
      addCharacterMatch(raw, kiboId, ch, false)
    }
  }
  return finalizeCharacterMap(raw)
})()

export const RECOMMENDED_CHARS_BY_EQUIPMENT: Map<string, RecommendedCharacterMatch[]> = (() => {
  const raw = new Map<string, Map<string, RecommendedCharacterMatch>>()
  for (const ch of CHARACTERS) {
    for (const build of ch.recommendedEquipment ?? []) {
      for (const eqId of build.equipmentIds) {
        addCharacterMatch(raw, eqId, ch, false)
      }
    }
  }
  return finalizeCharacterMap(raw)
})()

export interface EquipmentForgeRecipeSource {
  recipe: EquipmentForgeRecipe
  outputWeight: number
  totalWeight: number
}

export const GIFT_BAG_SOURCES_BY_ITEM: Map<string, ItemEntry[]> = (() => {
  const map = new Map<string, Map<string, ItemEntry>>()
  for (const bag of ITEMS_LIST) {
    if (!bag.giftBagRewards?.length) continue
    for (const reward of bag.giftBagRewards) {
      let bucket = map.get(reward.itemId)
      if (!bucket) {
        bucket = new Map()
        map.set(reward.itemId, bucket)
      }
      if (!bucket.has(bag.id)) bucket.set(bag.id, bag)
    }
  }
  const result = new Map<string, ItemEntry[]>()
  for (const [itemId, bucket] of map.entries()) {
    result.set(
      itemId,
      [...bucket.values()].sort(
        (a, b) => (a.rarity ?? 0) - (b.rarity ?? 0) || (a.gameId ?? 0) - (b.gameId ?? 0),
      ),
    )
  }
  return result
})()

export const FORGE_RECIPES_BY_EQUIPMENT: Map<string, EquipmentForgeRecipeSource[]> = (() => {
  const map = new Map<string, EquipmentForgeRecipeSource[]>()
  for (const recipe of EQUIPMENT_SYSTEM.forgeRecipes) {
    const totalWeight = recipe.outputs.reduce((sum, out) => sum + out.weight, 0)
    for (const out of recipe.outputs) {
      let list = map.get(out.equipmentId)
      if (!list) {
        list = []
        map.set(out.equipmentId, list)
      }
      list.push({ recipe, outputWeight: out.weight, totalWeight })
    }
  }
  return map
})()
