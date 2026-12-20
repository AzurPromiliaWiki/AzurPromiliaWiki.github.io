import { Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { ITEMS_LIST } from '@/data'
import { resolveLocalizedText } from '@/i18n'
import type { ElementKey, ItemStack } from '@/types/wiki'

const ITEM_BY_ID = new Map(ITEMS_LIST.map((item) => [item.id, item]))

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

const RARITY_TONE: Record<number, string> = {
  1: '',
  2: 'success',
  3: 'info',
  4: 'secondary',
  5: 'warning',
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
      style={{ width: 20, height: 20, flexShrink: 0, objectFit: 'contain' }}
    />
  )
}

interface RarityBadgeProps {
  rarity: number
}

export function RarityBadge({ rarity }: RarityBadgeProps) {
  const tone = RARITY_TONE[Math.min(5, Math.max(1, rarity))] ?? ''
  return (
    <span className={`md-pill${tone ? ` ${tone}` : ''}`}>
      <Star size={11} fill="currentColor" />
      <span>{rarity}</span>
    </span>
  )
}

interface TagPillProps {
  label: string
  tone?: 'neutral' | 'accent'
}

export function TagPill({ label, tone = 'neutral' }: TagPillProps) {
  return <span className={`md-pill${tone === 'accent' ? ' accent' : ''}`}>{label}</span>
}

interface ItemStackListProps {
  items: ItemStack[]
}

export function ItemStackList({ items }: ItemStackListProps) {
  const { locale, localePath } = useI18n()
  return (
    <div className="row" style={{ gap: 6 }}>
      {items.map((stack) => {
        const linked = ITEM_BY_ID.get(stack.itemId)
        const label = linked ? resolveLocalizedText(linked.name, locale) : stack.itemId
        const inner = (
          <>
            {linked?.iconUrl && (
              <img src={linked.iconUrl} alt={label} loading="lazy" style={{ width: 16, height: 16, objectFit: 'contain' }} />
            )}
            <span>{label}</span>
            <span className="mono muted" style={{ fontSize: 11 }}>
              ×{stack.amount.toLocaleString()}
            </span>
          </>
        )
        return linked ? (
          <Link key={`${stack.itemId}-${stack.amount}`} to={localePath(`items/${linked.slug}`)} className="md-pill">
            {inner}
          </Link>
        ) : (
          <span key={`${stack.itemId}-${stack.amount}`} className="md-pill">
            {inner}
          </span>
        )
      })}
    </div>
  )
}
