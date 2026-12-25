import { Map as MapIcon } from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { getEnemyById, normalizeEnemySlug } from '@/data/enemies'
import {
  CHARACTER_BY_ID,
  DUNGEON_BY_ID,
  DUNGEON_STAGE_BY_ID,
  EGG_BY_ID,
  EQUIPMENT_BY_ID,
  GACHA_BY_ID,
  HOMESTEAD_BY_ID,
  HOMESTEAD_TALENT_BY_ID,
  ITEM_BY_ID,
  KIBO_BY_ID,
  SOULESSENCE_BY_ID,
} from '@/data/indexes'
import { resolveLocalizedText, type Locale } from '@/i18n'
import type {
  DungeonEntry,
  DungeonStage,
  ItemCount,
  WikiModuleKey,
} from '@/types/wiki'
import { ModuleIcon } from './ModuleIcon'
import { formatItemCount, getRarityClass } from './rarity'

export type EntityLinkKind =
  | 'character'
  | 'kibo'
  | 'kiboEgg'
  | 'soulessence'
  | 'equipment'
  | 'item'
  | 'dungeon'
  | 'dungeonStage'
  | 'gacha'
  | 'homestead'
  | 'homesteadTalent'
  | 'enemy'
  | 'map'

const MODULE_BY_KIND: Partial<Record<EntityLinkKind, WikiModuleKey>> = {
  character: 'characters',
  kibo: 'kibo',
  kiboEgg: 'eggs',
  soulessence: 'soulessences',
  equipment: 'equipment',
  item: 'items',
  dungeon: 'dungeons',
  dungeonStage: 'dungeons',
  gacha: 'gacha',
  homestead: 'homestead',
  homesteadTalent: 'homestead',
  enemy: 'enemies',
}

function renderFallbackIcon(kind: EntityLinkKind, size: number) {
  const iconStyle: CSSProperties = { flexShrink: 0, opacity: 0.8 }
  if (kind === 'map') {
    return <MapIcon size={size} aria-hidden="true" style={iconStyle} />
  }
  const mod = MODULE_BY_KIND[kind]
  if (!mod) return null
  return <ModuleIcon module={mod} size={size} aria-hidden="true" style={iconStyle} />
}

interface ResolvedEntity {
  route?: string
  label: string
  iconUrl?: string
  rarity?: number
  cover: boolean
  alignTop: boolean
}

function formatDungeonStageLabel(
  dungeon: DungeonEntry,
  stage: DungeonStage,
  locale: Locale,
): string {
  const dungeonName = resolveLocalizedText(dungeon.name, locale) ?? ''
  const stageName = stage.name ? resolveLocalizedText(stage.name, locale) : undefined
  if (stage.code && stageName) {
    return `${dungeonName} ${stage.code} · ${stageName}`
  }
  if (stage.code) {
    return `${dungeonName} ${stage.code}`
  }
  if (stageName) {
    return `${dungeonName} · ${stageName}`
  }
  return dungeonName
}

function resolveEntity(
  kind: EntityLinkKind,
  id: string,
  locale: Locale,
  dungeonId?: string,
): ResolvedEntity | undefined {
  switch (kind) {
    case 'character': {
      const entry = CHARACTER_BY_ID.get(id)
      if (!entry) return undefined
      return {
        route: `characters/${entry.slug}`,
        label: resolveLocalizedText(entry.name, locale) ?? '',
        iconUrl: entry.iconUrl,
        rarity: entry.rarity,
        cover: true,
        alignTop: true,
      }
    }
    case 'kibo': {
      const entry = KIBO_BY_ID.get(id)
      if (!entry) return undefined
      return {
        route: `kibo/${entry.slug}`,
        label: resolveLocalizedText(entry.name, locale) ?? '',
        iconUrl: entry.iconUrl,
        cover: false,
        alignTop: false,
      }
    }
    case 'soulessence': {
      const entry = SOULESSENCE_BY_ID.get(id)
      if (!entry) return undefined
      return {
        route: `soulessences/${entry.slug}`,
        label: resolveLocalizedText(entry.name, locale) ?? '',
        iconUrl: entry.iconUrl,
        rarity: entry.rarity,
        cover: false,
        alignTop: false,
      }
    }
    case 'equipment': {
      const entry = EQUIPMENT_BY_ID.get(id)
      if (!entry) return undefined
      return {
        route: `equipment/${entry.slug}`,
        label: resolveLocalizedText(entry.name, locale) ?? '',
        iconUrl: entry.iconUrl,
        rarity: entry.rarity,
        cover: false,
        alignTop: false,
      }
    }
    case 'item': {
      const entry = ITEM_BY_ID.get(id)
      if (!entry) return undefined
      return {
        route: `items/${entry.slug}`,
        label: resolveLocalizedText(entry.name, locale) ?? '',
        iconUrl: entry.iconUrl,
        rarity: entry.rarity,
        cover: false,
        alignTop: false,
      }
    }
    case 'dungeon': {
      const entry = DUNGEON_BY_ID.get(id)
      if (!entry) return undefined
      return {
        route: `dungeons/${entry.slug}`,
        label: resolveLocalizedText(entry.name, locale) ?? '',
        iconUrl: entry.iconUrl,
        cover: false,
        alignTop: false,
      }
    }
    case 'dungeonStage': {
      const parentDungeon = dungeonId ? DUNGEON_BY_ID.get(dungeonId) : undefined
      const scopedStage = parentDungeon?.stages.find((stage) => stage.id === id)
      const ref =
        parentDungeon && scopedStage
          ? { dungeon: parentDungeon, stage: scopedStage }
          : DUNGEON_STAGE_BY_ID.get(id)
      if (!ref) return undefined
      return {
        route: `dungeons/${ref.dungeon.slug}/stages#stage-${ref.stage.id}`,
        label: formatDungeonStageLabel(ref.dungeon, ref.stage, locale),
        iconUrl: ref.dungeon.iconUrl,
        cover: false,
        alignTop: false,
      }
    }
    case 'gacha': {
      const entry = GACHA_BY_ID.get(id)
      if (!entry) return undefined
      const typeLabel = resolveLocalizedText(entry.typeName, locale)
      const bannerName = resolveLocalizedText(entry.name, locale)
      const label =
        typeLabel && bannerName && typeLabel !== bannerName
          ? `${typeLabel} · ${bannerName}`
          : (bannerName || typeLabel || '')
      return {
        route: `gacha/${entry.slug}`,
        label,
        iconUrl: entry.iconUrl,
        cover: true,
        alignTop: true,
      }
    }
    case 'kiboEgg': {
      const entry = EGG_BY_ID.get(id)
      if (!entry) return undefined
      return {
        route: `kibo/eggs/${entry.slug}`,
        label: resolveLocalizedText(entry.name, locale) ?? '',
        iconUrl: entry.iconUrl,
        rarity: entry.rarity,
        cover: false,
        alignTop: false,
      }
    }
    case 'homestead': {
      const entry = HOMESTEAD_BY_ID.get(id)
      if (!entry) return undefined
      return {
        route: `homestead/${entry.slug}`,
        label: resolveLocalizedText(entry.name, locale) ?? '',
        iconUrl: entry.iconUrl,
        cover: false,
        alignTop: false,
      }
    }
    case 'homesteadTalent': {
      const talent = HOMESTEAD_TALENT_BY_ID.get(id)
      if (!talent) return undefined
      return {
        route: undefined,
        label: resolveLocalizedText(talent.name, locale) ?? '',
        iconUrl: talent.iconUrl ?? talent.tagIconUrl,
        cover: false,
        alignTop: false,
      }
    }
    case 'enemy': {
      const entry = getEnemyById(id)
      if (entry) {
        return {
          route: `enemies/${entry.slug}`,
          label: resolveLocalizedText(entry.name, locale) ?? `#${entry.enemyId}`,
          iconUrl: entry.iconUrl,
          cover: false,
          alignTop: false,
        }
      }
      const slug = normalizeEnemySlug(id)
      if (!slug) return undefined
      return {
        route: `enemies/${slug}`,
        label: id,
        cover: false,
        alignTop: false,
      }
    }
    case 'map': {
      return {
        route: undefined,
        label: id,
        cover: false,
        alignTop: false,
      }
    }
  }
}

export interface EntityLinkProps {
  kind: EntityLinkKind
  id: string
  /** Optional parent dungeon ID when resolving a dungeon stage. */
  dungeonId?: string
  /** Optional locale-relative route override (e.g. for inline sub-entities like kibo eggs). */
  route?: string
  /** Overrides the auto-resolved display text. */
  label?: string
  /** Fallback text when the entity ID cannot be found in the index. */
  fallbackLabel?: string
  /** Optional trailing description or badge content rendered after the text. */
  suffix?: ReactNode
  /** Optional item quantity or drop range (rendered as `×N` or `×min–max`). */
  count?: ItemCount
  /** Overrides the resolved icon URL. */
  iconUrl?: string
  /** Overrides the resolved rarity tier (used for background color). */
  rarity?: number
  /** Whether to render as a clickable link (defaults to `true`). */
  link?: boolean
  /** Compact mode uses a smaller icon and truncates long labels. */
  compact?: boolean
  /** Fallback pill tone when the entity has no rarity tier. */
  tone?: 'neutral' | 'accent'
  className?: string
  style?: CSSProperties
}

/**
 * Generic inline hyperlink pill for any supported Wiki entity:
 * character, kibo, kiboEgg, soulessence, equipment, item, dungeon, dungeonStage, gacha,
 * or map (map is currently display-only).
 *
 * Displays the entity icon followed by its text description, and matches
 * the background/border color to the entity's rarity whenever one is defined.
 */
export function EntityLink({
  kind,
  id,
  dungeonId,
  route,
  label,
  fallbackLabel,
  suffix,
  count,
  iconUrl,
  rarity,
  link = true,
  compact = false,
  tone = 'neutral',
  className,
  style,
}: EntityLinkProps) {
  const { locale, localePath } = useI18n()
  const resolved = resolveEntity(kind, id, locale, dungeonId)
  const displayLabel = label ?? (kind === 'enemy' && !getEnemyById(id) ? fallbackLabel : resolved?.label) ?? fallbackLabel ?? id
  const displayIcon = iconUrl ?? resolved?.iconUrl
  const effectiveRarity = rarity ?? resolved?.rarity
  const rarityClass = getRarityClass(effectiveRarity)
  const baseClass = rarityClass
    ? `md-pill ${rarityClass}`
    : `md-pill${tone === 'accent' ? ' accent' : ''}`
  const cls = className ? `${baseClass} ${className}` : baseClass
  const iconSize = compact ? 14 : 16
  const mergedStyle: CSSProperties | undefined = compact
    ? { maxWidth: 200, ...style }
    : style
  const countText = formatItemCount(count)
  const resolvedRoute = route ?? resolved?.route
  const to = link && resolvedRoute ? localePath(resolvedRoute) : undefined
  const cover = resolved?.cover ?? false
  const alignTop = resolved?.alignTop ?? false

  const inner = (
    <>
      {displayIcon ? (
        <img
          src={displayIcon}
          alt={displayLabel}
          loading="lazy"
          style={{
            width: iconSize,
            height: iconSize,
            flexShrink: 0,
            objectFit: cover ? 'cover' : 'contain',
            objectPosition: alignTop ? 'top' : 'center',
            borderRadius: cover ? 3 : undefined,
          }}
        />
      ) : (
        renderFallbackIcon(kind, iconSize)
      )}
      <span className={compact ? 'truncate' : undefined}>{displayLabel}</span>
      {suffix !== undefined && suffix !== null && (
        <span style={{ fontSize: 12, opacity: 0.8 }}>{suffix}</span>
      )}
      {countText && (
        <span className="mono" style={{ fontSize: 11, opacity: 0.8 }}>
          {countText}
        </span>
      )}
    </>
  )

  return to ? (
    <Link to={to} className={cls} style={mergedStyle}>
      {inner}
    </Link>
  ) : (
    <span className={cls} style={mergedStyle}>
      {inner}
    </span>
  )
}
