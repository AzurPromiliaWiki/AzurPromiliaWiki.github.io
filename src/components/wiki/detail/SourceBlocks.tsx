import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { resolveLocalizedText } from '@/i18n'
import type { DungeonDrop, ItemCount } from '@/types/wiki'
import { ItemPill } from '@/components/wiki/WikiBadges'
import { EQUIPMENT_BY_ID, ITEM_BY_ID } from '@/data/indexes'
import { DROP_SOURCES_BY_REF, GACHA_SOURCES_BY_TARGET } from './reverseIndexes'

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

  return (
    <div className="surface-sub stack-sm">
      <div>
        <div className="muted" style={{ fontSize: 12, lineHeight: '16px', fontWeight: 500 }}>{t.detail.dropSources}</div>
        <div className="muted" style={{ fontSize: 12, lineHeight: '16px' }}>{t.detail.dropSourcesHint}</div>
      </div>
      <div className="row">
        {sources.map(({ dungeon, stageCodes }) => {
          const name = resolveLocalizedText(dungeon.name, locale)
          const codes =
            stageCodes.length > 0
              ? ` (${stageCodes.slice(0, 4).join(' / ')}${stageCodes.length > 4 ? ` +${stageCodes.length - 4}` : ''})`
              : ''
          return (
            <Link key={dungeon.id} to={localePath(`dungeons/${dungeon.slug}`)} className="md-pill">
              {dungeon.iconUrl && <img src={dungeon.iconUrl} alt={name} loading="lazy" style={{ width: 18, height: 18, objectFit: 'contain' }} />}
              <strong>{name}</strong>
              <span className="muted">{t.dungeonCategories[dungeon.category]}{codes}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
