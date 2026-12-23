import { CHARACTERS, DUNGEONS_LIST, GACHA_LIST, HOMESTEAD_LIST } from '@/data'
import { resolveLocalizedText, type Locale, type LocalizedText } from '@/i18n'
import type { EntityLinkKind } from '@/components/wiki/EntityLink'
import type { DungeonCategoryKey, DungeonEntry, DungeonStage } from '@/types/wiki'

const ROMAN_MAP: ReadonlyArray<readonly [string, string]> = [
  ['Ⅰ', 'I'],
  ['Ⅱ', 'II'],
  ['Ⅲ', 'III'],
  ['Ⅳ', 'IV'],
  ['Ⅴ', 'V'],
  ['Ⅵ', 'VI'],
  ['Ⅶ', 'VII'],
  ['Ⅷ', 'VIII'],
  ['Ⅸ', 'IX'],
  ['Ⅹ', 'X'],
]

function normalizeText(value: string | null | undefined): string {
  if (!value) return ''
  let out = value.trim()
  for (const [full, ascii] of ROMAN_MAP) {
    out = out.replaceAll(full, ascii)
  }
  return out.toLowerCase()
}

const PREFIX_CATEGORY_MAP: ReadonlyMap<string, DungeonCategoryKey> = new Map([
  ['日常委托', 'basicMaterial'],
  ['デイリー依頼', 'basicMaterial'],
  ['daily commission', 'basicMaterial'],
  ['首领挑战', 'bossChallenge'],
  ['ボス挑戦', 'bossChallenge'],
  ['boss challenge', 'bossChallenge'],
  ['装备获取', 'equipmentDomain'],
  ['装备副本', 'equipmentDomain'],
  ['装備獲得', 'equipmentDomain'],
  ['equipment domain', 'equipmentDomain'],
  ['往厄残影', 'weeklyBoss'],
  ['灾厄残影', 'weeklyBoss'],
  ['災厄の残影', 'weeklyBoss'],
  ['災厄残影', 'weeklyBoss'],
  ['weekly boss', 'weeklyBoss'],
  ['危机讨伐', 'crisisCrusade'],
  ['危機討伐', 'crisisCrusade'],
  ['crisis crusade', 'crisisCrusade'],
  ['活动', 'repeatEvent'],
  ['イベント', 'repeatEvent'],
  ['event', 'repeatEvent'],
])

const MAIN_COMMISSION_RE =
  /^(?:主线委托|メイン(?:ストーリー)?依頼|Main\s*Commission)[^\d]*?(\d+-\d+)/i
const PREFIXED_LINE_RE = /^([^-－–]+)[-－–](.+)$/
const TRAILING_ROMAN_RE = /^(.*?)\s*(viii|vii|vi|iv|ix|iii|ii|i|v|x)$/i

const MAIN_COMMISSION_BY_CODE: ReadonlyMap<string, string> = (() => {
  const map = new Map<string, string>()
  for (const dungeon of DUNGEONS_LIST) {
    if (dungeon.category !== 'mainCommission') continue
    for (const stage of dungeon.stages) {
      if (stage.code) {
        map.set(stage.code, `dungeons/${dungeon.slug}#stage-${stage.id}`)
      }
    }
  }
  return map
})()

const dungeonsByNameCache = new Map<Locale, ReadonlyMap<string, DungeonEntry[]>>()

function getDungeonsByName(locale: Locale): ReadonlyMap<string, DungeonEntry[]> {
  const cached = dungeonsByNameCache.get(locale)
  if (cached) return cached

  const map = new Map<string, DungeonEntry[]>()
  for (const dungeon of DUNGEONS_LIST) {
    const key = normalizeText(resolveLocalizedText(dungeon.name, locale))
    if (!key) continue
    const list = map.get(key)
    if (!list) {
      map.set(key, [dungeon])
    } else if (!list.some((item) => item.id === dungeon.id)) {
      list.push(dungeon)
    }
  }
  dungeonsByNameCache.set(locale, map)
  return map
}

function findStageByCode(dungeon: DungeonEntry, code: string): DungeonStage | undefined {
  const target = normalizeText(code)
  return dungeon.stages.find((stage) => normalizeText(stage.code) === target)
}

function matchSingleLine(rawLine: string, locale: Locale): string | undefined {
  const line = rawLine.trim()
  if (!line) return undefined

  const commissionMatch = MAIN_COMMISSION_RE.exec(line)
  if (commissionMatch) {
    return MAIN_COMMISSION_BY_CODE.get(commissionMatch[1])
  }

  const prefixedMatch = PREFIXED_LINE_RE.exec(line)
  if (!prefixedMatch) return undefined

  const prefix = prefixedMatch[1].trim().toLowerCase()
  const hintCategory = PREFIX_CATEGORY_MAP.get(prefix)
  if (!hintCategory) return undefined

  const normalizedRest = normalizeText(prefixedMatch[2])
  let baseName = normalizedRest
  let stageSuffix: string | undefined
  const romanMatch = TRAILING_ROMAN_RE.exec(normalizedRest)
  if (romanMatch) {
    baseName = romanMatch[1].trim()
    stageSuffix = romanMatch[2].toUpperCase()
  }

  const candidates = getDungeonsByName(locale).get(baseName)
  if (!candidates || candidates.length === 0) return undefined

  const dungeon = candidates.find((d) => d.category === hintCategory) ?? candidates[0]
  if (stageSuffix) {
    const stage = findStageByCode(dungeon, stageSuffix)
    if (stage) return `dungeons/${dungeon.slug}#stage-${stage.id}`
  }

  return `dungeons/${dungeon.slug}`
}

/**
 * Resolve a single `obtainWay` text line to a locale-relative dungeon or stage route
 * (e.g. `dungeons/dungeon-material-101#stage-material-10101`).
 */
export function resolveObtainWayRoute(line: string, locale: Locale): string | undefined {
  return matchSingleLine(line, locale)
}

const HOMESTEAD_PREFIXES = new Set(['家园', '家園', '農園', 'homestead', 'home'])

const homesteadByNameCache = new Map<Locale, ReadonlyMap<string, string>>()

function getHomesteadByName(locale: Locale): ReadonlyMap<string, string> {
  const cached = homesteadByNameCache.get(locale)
  if (cached) return cached

  const map = new Map<string, string>()
  for (const building of HOMESTEAD_LIST) {
    const key = normalizeText(resolveLocalizedText(building.name, locale))
    if (key && !map.has(key)) map.set(key, building.id)
  }
  homesteadByNameCache.set(locale, map)
  return map
}

/**
 * Resolve homestead facility references (e.g. `家园-锻造铺`) from an entry's `obtainWay`.
 */
export function resolveHomesteadObtainWayIds(
  obtainWay: LocalizedText | undefined,
  locale: Locale,
): string[] {
  if (!obtainWay) return []
  const raw = resolveLocalizedText(obtainWay, locale)
  if (!raw) return []

  const homesteadByName = getHomesteadByName(locale)
  const ids: string[] = []
  for (const rawLine of raw.split('\n')) {
    const match = PREFIXED_LINE_RE.exec(rawLine.trim())
    if (!match) continue
    if (!HOMESTEAD_PREFIXES.has(match[1].trim().toLowerCase())) continue
    const id = homesteadByName.get(normalizeText(match[2]))
    if (id && !ids.includes(id)) ids.push(id)
  }
  return ids
}

export interface ObtainWayEntityTarget {
  kind: EntityLinkKind
  id: string
  label?: string
  suffix?: string
}

const STANDARD_POOL_ALIASES = new Set(['普通卡池', 'ノーマルガチャ', 'standard banner', 'standard pool'])

const gachaByLabelCache = new Map<Locale, ReadonlyMap<string, string>>()

function getGachaByLabel(locale: Locale): ReadonlyMap<string, string> {
  const cached = gachaByLabelCache.get(locale)
  if (cached) return cached

  const map = new Map<string, string>()
  const add = (raw: string | null | undefined, id: string) => {
    const key = normalizeText(raw)
    if (key && !map.has(key)) map.set(key, id)
  }
  for (const gacha of GACHA_LIST) {
    const name = resolveLocalizedText(gacha.name, locale)
    const typeName = resolveLocalizedText(gacha.typeName, locale)
    add(name, gacha.id)
    if (typeName && name) {
      add(`${typeName} - ${name}`, gacha.id)
      add(`${typeName} · ${name}`, gacha.id)
    }
  }
  gachaByLabelCache.set(locale, map)
  return map
}

const characterByNameCache = new Map<Locale, ReadonlyMap<string, string>>()

function getCharacterByName(locale: Locale): ReadonlyMap<string, string> {
  const cached = characterByNameCache.get(locale)
  if (cached) return cached

  const map = new Map<string, string>()
  for (const ch of CHARACTERS) {
    const key = normalizeText(resolveLocalizedText(ch.name, locale))
    if (key && !map.has(key)) map.set(key, ch.id)
  }
  characterByNameCache.set(locale, map)
  return map
}

const BOND_STORY_PATTERNS: ReadonlyArray<RegExp> = [
  /^(.+?)\s*(牵绊剧情)$/,
  /^(.+?)\s*(牽絆劇情)$/,
  /^(.+?)の(絆ストーリー)$/,
  /^(.+?)\s+(bond story)$/i,
]

const EXPLORATION_REWARD_PATTERNS: ReadonlyArray<RegExp> = [
  /^(.+?)探索度奖励$/,
  /^(.+?)探索度獎勵$/,
  /^(.+?)の探索度報酬$/,
  /^(.+?)\s+exploration reward$/i,
]

/**
 * Resolve a soulessence `obtainWay` localized text to an `EntityLink` target
 * (gacha banner, character bond story, or map exploration reward).
 */
export function resolveSoulessenceObtainWayLink(
  obtainWay: LocalizedText,
  locale: Locale,
): ObtainWayEntityTarget | undefined {
  const localized = (resolveLocalizedText(obtainWay, locale) ?? '').trim()
  const norm = normalizeText(localized)
  if (!norm) return undefined

  const gachaId = getGachaByLabel(locale).get(norm)
  if (gachaId) {
    return { kind: 'gacha', id: gachaId }
  }

  if (STANDARD_POOL_ALIASES.has(norm)) {
    const standardPool = GACHA_LIST.find((g) => g.category === 'standardSoulessence')
    if (standardPool) {
      return { kind: 'gacha', id: standardPool.id }
    }
  }

  const characterByName = getCharacterByName(locale)
  for (const re of BOND_STORY_PATTERNS) {
    const match = re.exec(localized)
    if (!match) continue
    const charId = characterByName.get(normalizeText(match[1]))
    if (charId) {
      return {
        kind: 'character',
        id: charId,
        suffix: `· ${match[2]}`,
      }
    }
  }

  for (const re of EXPLORATION_REWARD_PATTERNS) {
    const match = re.exec(localized)
    if (match) {
      return { kind: 'map', id: match[1].trim(), label: localized }
    }
  }

  return undefined
}
