import type { ItemCount, WikiModuleKey } from '@/types/wiki'

export type RarityLevel = '1' | '2' | '3' | '4' | '5'

const COLOR_RARITY_MODULES: ReadonlySet<WikiModuleKey> = new Set<WikiModuleKey>([
  'characters',
  'soulessences',
  'equipment',
  'items',
])

export function usesColorRarity(module: WikiModuleKey): boolean {
  return COLOR_RARITY_MODULES.has(module)
}

export function clampRarity(rarity: number): RarityLevel {
  return String(Math.min(5, Math.max(1, Math.round(rarity)))) as RarityLevel
}

export function getRarityClass(rarity?: number): string {
  if (rarity === undefined) return ''
  return `rarity-${clampRarity(rarity)}`
}

export function formatItemCount(count?: ItemCount): string | undefined {
  if (count === undefined) return undefined
  if (typeof count === 'number') return `×${count.toLocaleString()}`
  return `×${count[0].toLocaleString()}–${count[1].toLocaleString()}`
}
