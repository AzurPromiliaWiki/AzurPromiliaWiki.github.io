import type { CharacterStatBonus } from '@/types/wiki'

export function stripUnityRichText(text: string): string {
  return text
    .replace(/<img\b[^>]*\/?>/gi, '')
    .replace(/<\/?(?:color|link|size|b|i)(?:=[^>]*)?>/gi, '')
    .trim()
}

export function formatStatValue(bonus: CharacterStatBonus): string {
  return bonus.isRatio
    ? `${Number((bonus.value / 100).toFixed(2))}%`
    : bonus.value.toLocaleString()
}
