import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { resolveLocalizedText } from '@/i18n'
import type { DungeonDrop, ItemCount } from '@/types/wiki'
import { ItemPill } from '@/components/wiki/WikiBadges'
import { EQUIPMENT_BY_ID, ITEM_BY_ID } from '@/data/indexes'
import {
  DROP_SOURCES_BY_REF,
  GACHA_SOURCES_BY_TARGET,
  ITEM_USAGES_BY_ID,
  type DropSourceKind,
  type ItemUsageKind,
} from './reverseIndexes'

interface DungeonDropListProps {
  drops: DungeonDrop[]
}

export function DungeonDropList({ drops }: DungeonDropListProps) {
  return (
    <div className="row" style={{ gap: 6 }}>
      {drops.map((drop) => {
        const linked = drop.kind === 'item' ? ITEM_BY_ID.get(drop.refId) : EQUIPMENT_BY_ID.get(drop.refId)
        const count: ItemCount | undefined =
          drop.minAmount !== undefined && drop.maxAmount !== undefined
            ? [drop.minAmount, drop.maxAmount]
            : drop.amount
        return (
          <ItemPill
            key={`${drop.kind}:${drop.refId}`}
            item={linked}
            fallbackLabel={drop.refId}
            count={count}
            tone={drop.isMain ? 'accent' : 'neutral'}
          />
        )
      })}
    </div>
  )
}

interface GachaSourcesBlockProps {
  targetId: string
}

export function GachaSourcesBlock({ targetId }: GachaSourcesBlockProps) {
  const { locale, t, localePath } = useI18n()
  const sources = GACHA_SOURCES_BY_TARGET.get(targetId)
  if (!sources || sources.length === 0) return null

  return (
    <div className="surface-sub stack-sm">
      <div>
        <div className="muted" style={{ fontSize: 12, lineHeight: '16px', fontWeight: 500 }}>{t.detail.gachaSources}</div>
        <div className="muted" style={{ fontSize: 12, lineHeight: '16px' }}>{t.detail.gachaSourcesHint}</div>
      </div>
      <div className="row">
        {sources.map((gacha) => {
          const typeLabel = resolveLocalizedText(gacha.typeName, locale)
          const bannerName = resolveLocalizedText(gacha.name, locale)
          const displayLabel = typeLabel && typeLabel !== bannerName ? `${typeLabel} · ${bannerName}` : bannerName
          return (
            <Link key={gacha.id} to={localePath(`gacha/${gacha.slug}`)} className="md-pill accent">
              {gacha.iconUrl && (
                <img src={gacha.iconUrl} alt={bannerName} loading="lazy" style={{ width: 18, height: 18, borderRadius: 4, objectFit: 'cover', objectPosition: 'top' }} />
              )}
              <span>{displayLabel} · {t.detail.gachaUpBadge}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

interface DropSourcesBlockProps {
  refId: string
}

export function DropSourcesBlock({ refId }: DropSourcesBlockProps) {
  const { locale, t, localePath } = useI18n()
  const sources = DROP_SOURCES_BY_REF.get(refId)
  if (!sources || sources.length === 0) return null

  const kindLabel = (kind: DropSourceKind) => {
    switch (kind) {
      case 'regular':
        return t.detail.dropSourceRegular
      case 'firstClear':
        return t.detail.dropSourceFirstClear
      case 'extra':
        return t.detail.dropSourceExtra
      case 'star':
        return t.detail.dropSourceStar
      case 'milestone':
        return t.detail.dropSourceMilestone
    }
  }

  return (
    <div className="surface-sub stack-sm">
      <div>
        <div className="muted" style={{ fontSize: 12, lineHeight: '16px', fontWeight: 500 }}>{t.detail.dropSources}</div>
        <div className="muted" style={{ fontSize: 12, lineHeight: '16px' }}>{t.detail.dropSourcesHint}</div>
      </div>
      <div className="row">
        {sources.map(({ dungeon, stageCodes, kinds }) => {
          const name = resolveLocalizedText(dungeon.name, locale)
          const codes =
            stageCodes.length > 0
              ? ` (${stageCodes.slice(0, 4).join(' / ')}${stageCodes.length > 4 ? ` +${stageCodes.length - 4}` : ''})`
              : ''
          const kindText = kinds.map(kindLabel).join(' / ')
          return (
            <Link key={dungeon.id} to={localePath(`dungeons/${dungeon.slug}`)} className="md-pill">
              {dungeon.iconUrl && <img src={dungeon.iconUrl} alt={name} loading="lazy" style={{ width: 18, height: 18, objectFit: 'contain' }} />}
              <strong>{name}</strong>
              <span className="muted">{t.dungeonCategories[dungeon.category]} · {kindText}{codes}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

interface ItemUsageSourcesBlockProps {
  itemId: string
}

export function ItemUsageSourcesBlock({ itemId }: ItemUsageSourcesBlockProps) {
  const { locale, t, localePath } = useI18n()
  const usages = ITEM_USAGES_BY_ID.get(itemId)
  if (!usages || usages.length === 0) return null

  const usageLabel = (kind: ItemUsageKind) => {
    switch (kind) {
      case 'characterAscension':
        return t.detail.itemUsageCharacterAscension
      case 'characterSkill':
        return t.detail.itemUsageCharacterSkill
      case 'characterTalent':
        return t.detail.itemUsageCharacterTalent
      case 'equipmentUpgrade':
        return t.detail.itemUsageEquipmentUpgrade
      case 'soulessenceDecompose':
        return t.detail.itemUsageSoulessenceDecompose
      case 'gachaCost':
        return t.detail.itemUsageGachaCost
      case 'dungeonStamina':
        return t.detail.itemUsageDungeonStamina
    }
  }

  const order: ItemUsageKind[] = [
    'characterAscension',
    'characterSkill',
    'characterTalent',
    'equipmentUpgrade',
    'soulessenceDecompose',
    'gachaCost',
    'dungeonStamina',
  ]

  const grouped = order
    .map((kind) => ({
      kind,
      entries: usages.filter((u) => u.kind === kind),
    }))
    .filter((g) => g.entries.length > 0)

  return (
    <div className="surface-sub stack-sm">
      <div>
        <div className="muted" style={{ fontSize: 12, lineHeight: '16px', fontWeight: 500 }}>{t.detail.itemUsageSources}</div>
        <div className="muted" style={{ fontSize: 12, lineHeight: '16px' }}>{t.detail.itemUsageSourcesHint}</div>
      </div>
      <div className="stack-sm" style={{ gap: 8 }}>
        {grouped.map(({ kind, entries }) => (
          <div key={kind} className="stack-sm" style={{ gap: 4 }}>
            <div className="nav-group-label" style={{ padding: 0 }}>
              {usageLabel(kind)} ({entries.length})
            </div>
            <div className="row" style={{ gap: 6 }}>
              {entries.slice(0, 24).map((u) => {
                const name = resolveLocalizedText(u.name, locale)
                return (
                  <Link key={`${u.kind}:${u.id}`} to={localePath(u.route)} className="md-pill">
                    {u.iconUrl && (
                      <img
                        src={u.iconUrl}
                        alt={name}
                        loading="lazy"
                        style={{ width: 18, height: 18, borderRadius: 4, objectFit: 'cover', objectPosition: 'top' }}
                      />
                    )}
                    <span>{name}</span>
                  </Link>
                )
              })}
              {entries.length > 24 && (
                <span className="md-pill muted mono">+{entries.length - 24}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
