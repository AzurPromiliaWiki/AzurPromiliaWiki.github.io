import { Star } from 'lucide-react'
import { useI18n } from '@/contexts/I18nContext'
import type { ElementKey } from '@/types/wiki'

const ELEMENT_ICON_URLS: Record<ElementKey, string> = {
  none: '/images/UI/Icon/PetElem/tex_icon_petelem_wu.png',
  fire: '/images/UI/Icon/PetElem/tex_icon_petelem_fire.png',
  water: '/images/UI/Icon/PetElem/tex_icon_petelem_water.png',
  wood: '/images/UI/Icon/PetElem/tex_icon_petelem_wood.png',
  wind: '/images/UI/Icon/PetElem/tex_icon_petelem_wind.png',
  thunder: '/images/UI/Icon/PetElem/tex_icon_petelem_thunder.png',
  earth: '/images/UI/Icon/PetElem/tex_icon_petelem_earth.png',
  ice: '/images/UI/Icon/PetElem/tex_icon_petelem_ice.png',
  light: '/images/UI/Icon/PetElem/tex_icon_petelem_light.png',
  dark: '/images/UI/Icon/PetElem/tex_icon_petelem_dark.png',
}

const RARITY_STYLES: Record<number, string> = {
  1: 'border-slate-300/80 bg-slate-100/80 text-slate-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300',
  2: 'border-emerald-300/80 bg-emerald-50/90 text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300',
  3: 'border-sky-300/80 bg-sky-50/90 text-sky-700 dark:border-sky-500/35 dark:bg-sky-500/15 dark:text-sky-300',
  4: 'border-purple-300/80 bg-purple-50/90 text-purple-700 dark:border-purple-500/35 dark:bg-purple-500/15 dark:text-purple-300',
  5: 'border-amber-300/80 bg-amber-50/90 text-amber-700 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300',
}

interface ElementBadgeProps {
  element: ElementKey
}

export function ElementBadge({ element }: ElementBadgeProps) {
  const { t } = useI18n()
  const label = t.elements[element]
  return (
    <img
      src={ELEMENT_ICON_URLS[element]}
      alt={label}
      title={label}
      loading="lazy"
      className="h-5 w-5 shrink-0 object-contain"
    />
  )
}

interface RarityBadgeProps {
  rarity: number
}

export function RarityBadge({ rarity }: RarityBadgeProps) {
  const clamped = Math.min(5, Math.max(1, rarity))
  const style = RARITY_STYLES[clamped] ?? RARITY_STYLES[1]
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${style}`}
    >
      <Star className="h-3 w-3 fill-current" />
      <span>{rarity}</span>
    </span>
  )
}

interface TagPillProps {
  label: string
  tone?: 'neutral' | 'accent'
}

export function TagPill({ label, tone = 'neutral' }: TagPillProps) {
  const style =
    tone === 'accent'
      ? 'border-celestial-200/80 bg-celestial-50/80 text-celestial-700 dark:border-celestial-500/30 dark:bg-celestial-500/15 dark:text-celestial-300'
      : 'border-slate-200/90 bg-slate-100/75 text-slate-600 dark:border-slate-700/80 dark:bg-slate-800/75 dark:text-slate-300'
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${style}`}>
      {label}
    </span>
  )
}
