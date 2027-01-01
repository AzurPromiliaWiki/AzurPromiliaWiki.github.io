import { resolveAssetUrlsDeep } from '@/config/site'
import type { EnemyEntry } from '@/types/enemy'

let enemiesCache: EnemyEntry[] | null = null
let loadingPromise: Promise<EnemyEntry[]> | null = null

export const ENEMY_BY_ID = new Map<string, EnemyEntry>()
export const ENEMY_BY_SLUG = new Map<string, EnemyEntry>()

function populateIndexes(list: EnemyEntry[]) {
  ENEMY_BY_ID.clear()
  ENEMY_BY_SLUG.clear()
  for (const entry of list) {
    ENEMY_BY_ID.set(entry.id, entry)
    ENEMY_BY_ID.set(String(entry.enemyId), entry)
    ENEMY_BY_SLUG.set(entry.slug, entry)
  }
}

export async function loadEnemies(): Promise<EnemyEntry[]> {
  if (enemiesCache) return enemiesCache
  if (loadingPromise) return loadingPromise
  loadingPromise = import('./generated/enemies.json').then((mod) => {
    const list = resolveAssetUrlsDeep(mod.default as EnemyEntry[])
    enemiesCache = list
    populateIndexes(list)
    return list
  })
  return loadingPromise
}

export function getEnemyById(id: string): EnemyEntry | undefined {
  return ENEMY_BY_ID.get(id)
}

export function getEnemyBySlug(slug: string): EnemyEntry | undefined {
  return ENEMY_BY_SLUG.get(slug)
}

export function normalizeEnemySlug(idOrSlug: string): string | null {
  const trimmed = idOrSlug.trim()
  if (/^enemy-\d+$/.test(trimmed)) return trimmed
  if (/^\d+$/.test(trimmed)) return `enemy-${trimmed}`
  return null
}
