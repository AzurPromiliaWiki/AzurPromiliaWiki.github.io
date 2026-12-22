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

function normalizeText(value: string | undefined): string {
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

const DUNGEONS_BY_NAME: ReadonlyMap<string, DungeonEntry[]> = (() => {
  const map = new Map<string, DungeonEntry[]>()
  const add = (rawName: string | undefined, dungeon: DungeonEntry) => {
    const key = normalizeText(rawName)
    if (!key) return
    const list = map.get(key)
    if (!list) {
      map.set(key, [dungeon])
    } else if (!list.some((item) => item.id === dungeon.id)) {
      list.push(dungeon)
    }
  }
  for (const dungeon of DUNGEONS_LIST) {
    add(dungeon.name.zh, dungeon)
    add(dungeon.name['zh-tw'], dungeon)
    add(dungeon.name.ja, dungeon)
    add(dungeon.name.en, dungeon)
  }
  return map
})()

function findStageByCode(dungeon: DungeonEntry, code: string): DungeonStage | undefined {
  const target = normalizeText(code)
  return dungeon.stages.find((stage) => normalizeText(stage.code) === target)
}

function matchSingleLine(rawLine: string): string | undefined {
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

  const candidates = DUNGEONS_BY_NAME.get(baseName)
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
 * Falls back to the corresponding canonical Chinese line when localized text differs.
 */
export function resolveObtainWayRoute(line: string, zhLine?: string): string | undefined {
  return matchSingleLine(line) ?? (zhLine && zhLine !== line ? matchSingleLine(zhLine) : undefined)
}

const HOMESTEAD_PREFIXES = new Set(['家园', '家園', '農園', 'homestead', 'home'])

const HOMESTEAD_BY_NAME: ReadonlyMap<string, string> = (() => {
  const map = new Map<string, string>()
  for (const building of HOMESTEAD_LIST) {
    for (const loc of ['zh', 'zh-tw', 'ja', 'en'] as const) {
      const key = normalizeText(building.name[loc])
      if (key && !map.has(key)) map.set(key, building.id)
    }
  }
  return map
})()

/**
 * Resolve homestead facility references (e.g. `家园-锻造铺`) from an entry's `obtainWay`.
 */
export function resolveHomesteadObtainWayIds(obtainWay?: LocalizedText): string[] {
  if (!obtainWay) return []
  const raw = obtainWay.zh ?? obtainWay['zh-tw'] ?? obtainWay.ja ?? obtainWay.en
  if (!raw) return []

  const ids: string[] = []
  for (const rawLine of raw.split('\n')) {
    const match = PREFIXED_LINE_RE.exec(rawLine.trim())
    if (!match) continue
    if (!HOMESTEAD_PREFIXES.has(match[1].trim().toLowerCase())) continue
    const id = HOMESTEAD_BY_NAME.get(normalizeText(match[2]))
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

const GACHA_BY_LABEL: ReadonlyMap<string, string> = (() => {
  const map = new Map<string, string>()
  const add = (raw: string | undefined, id: string) => {
    const key = normalizeText(raw)
    if (key && !map.has(key)) map.set(key, id)
  }
  for (const gacha of GACHA_LIST) {
    for (const loc of ['zh', 'zh-tw', 'ja', 'en'] as const) {
      const name = gacha.name[loc]
      const typeName = gacha.typeName[loc]
      add(name, gacha.id)
      if (typeName && name) {
        add(`${typeName} - ${name}`, gacha.id)
        add(`${typeName} · ${name}`, gacha.id)
      }
    }
  }
  return map
})()

const CHARACTER_BY_NAME: ReadonlyMap<string, string> = (() => {
  const map = new Map<string, string>()
  for (const ch of CHARACTERS) {
    for (const loc of ['zh', 'zh-tw', 'ja', 'en'] as const) {
      const key = normalizeText(ch.name[loc])
      if (key && !map.has(key)) map.set(key, ch.id)
    }
  }
  return map
})()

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
  const localized = resolveLocalizedText(obtainWay, locale).trim()
  const zh = obtainWay.zh?.trim()
  const candidates = zh && zh !== localized ? [localized, zh] : [localized]

  for (const text of candidates) {
    const norm = normalizeText(text)
    if (!norm) continue

    const gachaId = GACHA_BY_LABEL.get(norm)
    if (gachaId) {
      return { kind: 'gacha', id: gachaId }
    }

    if (STANDARD_POOL_ALIASES.has(norm)) {
      const standardPool = GACHA_LIST.find((g) => g.category === 'standardSoulessence')
      if (standardPool) {
        return { kind: 'gacha', id: standardPool.id }
      }
    }

    for (const re of BOND_STORY_PATTERNS) {
      const match = re.exec(text)
      if (!match) continue
      const charId = CHARACTER_BY_NAME.get(normalizeText(match[1]))
      if (charId) {
        const localMatch = re.exec(localized)
        return {
          kind: 'character',
          id: charId,
          suffix: localMatch ? `· ${localMatch[2]}` : `· ${match[2]}`,
        }
      }
    }

    for (const re of EXPLORATION_REWARD_PATTERNS) {
      const match = re.exec(text)
      if (match) {
        return { kind: 'map', id: match[1].trim(), label: localized }
      }
    }
  }

  return undefined
}
