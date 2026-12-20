import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { ITEMS_LIST } from '@/data'
import { resolveLocalizedText } from '@/i18n'
import type { AnyWikiEntry, ElementKey, ItemStack, ItemWithCount } from '@/types/wiki'
import { clampRarity, formatItemCount, getRarityClass } from './rarity'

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

interface RarityPillProps {
  rarity: number
}

export function RarityPill({ rarity }: RarityPillProps) {
  const { t } = useI18n()
  const level = clampRarity(rarity)
  return <span className={`md-pill rarity-${level}`}>{t.itemRarities[level]}</span>
}

interface TagPillProps {
  label: string
  tone?: 'neutral' | 'accent'
}

export function TagPill({ label, tone = 'neutral' }: TagPillProps) {
  return <span className={`md-pill${tone === 'accent' ? ' accent' : ''}`}>{label}</span>
}

interface RarityThumbProps {
  entry: AnyWikiEntry
  size: number
  src?: string
  padding?: number
  borderRadius?: number
  fallback?: ReactNode
}

export function RarityThumb({
  entry,
  size,
  src,
  padding,
  borderRadius,
  fallback,
}: RarityThumbProps) {
  const { locale } = useI18n()
  const imgSrc = src ?? entry.iconUrl
  const alt = resolveLocalizedText(entry.name, locale)
  const isCharacter = entry.module === 'characters'
  const cover = isCharacter || entry.module === 'gacha'
  const rarity = 'rarity' in entry ? entry.rarity : undefined
  const rarityClass = getRarityClass(rarity)
  const resolvedPadding = padding ?? (cover ? 0 : entry.module === 'soulessences' ? 3 : 6)

  return (
    <div
      className={`thumb${rarityClass ? ` ${rarityClass}` : ''}`}
      style={{
        width: size,
        height: size,
        padding: resolvedPadding,
        borderRadius,
        ...(!imgSrc && fallback
          ? { display: 'flex', alignItems: 'center', justifyContent: 'center' }
          : undefined),
      }}
    >
      {imgSrc ? (
        <img
          src={imgSrc}
          alt={alt}
          loading="lazy"
          style={{
            objectFit: cover ? 'cover' : 'contain',
            objectPosition: isCharacter ? 'top' : 'center',
          }}
        />
      ) : (
        fallback
      )}
    </div>
  )
}

interface ItemPillProps extends ItemWithCount {
  link?: boolean
  compact?: boolean
  tone?: 'neutral' | 'accent'
}

export function ItemPill({
  item,
  fallbackLabel,
  count,
  link = true,
  compact = false,
  tone = 'neutral',
}: ItemPillProps) {
  const { locale, localePath } = useI18n()
  const label = item ? resolveLocalizedText(item.name, locale) : (fallbackLabel ?? '')
  const isCharacter = item?.module === 'characters'
  const rarityClass = getRarityClass(item?.rarity)
  const cls = rarityClass ? `md-pill ${rarityClass}` : `md-pill${tone === 'accent' ? ' accent' : ''}`
  const countText = formatItemCount(count)
  const iconSize = compact ? 14 : 16
  const style = compact ? { maxWidth: 160 } : undefined
  const to = link && item ? localePath(`${item.module}/${item.slug}`) : undefined

  const inner = (
    <>
      {item?.iconUrl && (
        <img
          src={item.iconUrl}
          alt={label}
          loading="lazy"
          style={{
            width: iconSize,
            height: iconSize,
            objectFit: isCharacter ? 'cover' : 'contain',
            objectPosition: isCharacter ? 'top' : 'center',
            borderRadius: isCharacter ? 3 : undefined,
          }}
        />
      )}
      <span className={compact ? 'truncate' : undefined}>{label}</span>
      {countText && (
        <span className="mono" style={{ fontSize: 11, opacity: 0.8 }}>
          {countText}
        </span>
      )}
    </>
  )

  return to ? (
    <Link to={to} className={cls} style={style}>
      {inner}
    </Link>
  ) : (
    <span className={cls} style={style}>
      {inner}
    </span>
  )
}

interface ItemStackListProps {
  items: ItemStack[]
}

export function ItemStackList({ items }: ItemStackListProps) {
  return (
    <div className="row" style={{ gap: 6 }}>
      {items.map((stack) => (
        <ItemPill
          key={`${stack.itemId}-${stack.amount}`}
          item={ITEM_BY_ID.get(stack.itemId)}
          fallbackLabel={stack.itemId}
          count={stack.amount}
        />
      ))}
    </div>
  )
}
