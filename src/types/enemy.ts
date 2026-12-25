import type { LocalizedText } from '@/i18n'
import type { ElementKey } from '@/types/wiki'

export type EnemyTypeCode = 1 | 2 | 3

export interface EnemySkillEntry {
  slot: number
  skillId: number
  name: LocalizedText
  element?: ElementKey
  iconUrl?: string
}

export interface EnemySpawnEntry {
  sceneId: number
  sceneName: LocalizedText
  regionId?: number
  regionName?: LocalizedText
  category: string
  count: number
}

export interface EnemyHandbookMeta {
  id: number
  name?: LocalizedText
  desc?: LocalizedText
  type?: number
}

export interface EnemyEntry {
  id: string
  slug: string
  enemyId: number
  module: 'enemies'
  name: LocalizedText
  desc?: LocalizedText
  enemyType: EnemyTypeCode
  elements: ElementKey[]
  hpBarType: number
  breakPoint: number
  unitId: number
  propertyId: number
  moveType?: number
  petId?: number
  kiboSlug?: string
  iconUrl?: string
  handbook?: EnemyHandbookMeta
  skills?: EnemySkillEntry[]
  spawns?: EnemySpawnEntry[]
  spawnCount: number
}
