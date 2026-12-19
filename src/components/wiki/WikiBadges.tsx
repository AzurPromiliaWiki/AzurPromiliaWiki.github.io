import { Star } from 'lucide-react'
import { useI18n } from '@/contexts/I18nContext'
import type { ElementKey } from '@/types/wiki'

const ELEMENT_STYLES: Record<ElementKey, string> = {
  none: 'border-slate-300/80 bg-slate-100/80 text-slate-700 dark:border-slate-600/60 dark:bg-slate-800/80 dark:text-slate-300',
  fire: 'border-rose-300/80 bg-rose-50/90 text-rose-700 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-300',
  water: 'border-sky-300/80 bg-sky-50/90 text-sky-700 dark:border-sky-500/35 dark:bg-sky-500/15 dark:text-sky-300',
  wood: 'border-emerald-300/80 bg-emerald-50/90 text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300',
  wind: 'border-teal-300/80 bg-teal-50/90 text-teal-700 dark:border-teal-500/35 dark:bg-teal-500/15 dark:text-teal-300',
  thunder: 'border-violet-300/80 bg-violet-50/90 text-violet-700 dark:border-violet-500/35 dark:bg-violet-500/15 dark:text-violet-300',
  earth: 'border-amber-300/80 bg-amber-50/90 text-amber-800 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300',
  ice: 'border-cyan-300/80 bg-cyan-50/90 text-cyan-700 dark:border-cyan-500/35 dark:bg-cyan-500/15 dark:text-cyan-300',
  light: 'border-yellow-300/80 bg-yellow-50/90 text-yellow-800 dark:border-yellow-500/35 dark:bg-yellow-500/15 dark:text-yellow-300',
  dark: 'border-purple-300/80 bg-purple-50/90 text-purple-700 dark:border-purple-500/35 dark:bg-purple-500/15 dark:text-purple-300',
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
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${ELEMENT_STYLES[element]}`}
    >
      {t.elements[element]}
    </span>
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
