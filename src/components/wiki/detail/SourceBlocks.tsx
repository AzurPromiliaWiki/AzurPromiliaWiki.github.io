import { Divider } from 'material/react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { resolveLocalizedText, type LocalizedText } from '@/i18n'
import type { AnyWikiEntry, DungeonDrop, ItemCount } from '@/types/wiki'
import { EntityLink } from '@/components/wiki/EntityLink'
import { ElementBadge, RarityThumb, TagPill } from '@/components/wiki/WikiBadges'
import { resolveHomesteadObtainWayIds } from './obtainWayLinks'
import {
  DROP_SOURCES_BY_REF,
  GACHA_SOURCES_BY_TARGET,
  ITEM_USAGES_BY_ID,
  RECOMMENDED_CHARS_BY_EQUIPMENT,
  RECOMMENDED_CHARS_BY_KIBO,
  RECOMMENDED_CHARS_BY_SOULESSENCE,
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
        const count: ItemCount | undefined =
          drop.minAmount !== undefined && drop.maxAmount !== undefined
            ? [drop.minAmount, drop.maxAmount]
            : drop.amount
        return (
          <EntityLink
            key={`${drop.kind}:${drop.refId}`}
            kind={drop.kind}
            id={drop.refId}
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
  const { t } = useI18n()
  const sources = GACHA_SOURCES_BY_TARGET.get(targetId)
  if (!sources || sources.length === 0) return null

  return (
    <div className="surface-sub stack-sm">
      <div>
        <div className="muted" style={{ fontSize: 12, lineHeight: '16px', fontWeight: 500 }}>{t.detail.gachaSources}</div>
        <div className="muted" style={{ fontSize: 12, lineHeight: '16px' }}>{t.detail.gachaSourcesHint}</div>
      </div>
      <div className="row">
        {sources.map((gacha) => (
          <EntityLink
            key={gacha.id}
            kind="gacha"
            id={gacha.id}
            suffix={`· ${t.detail.gachaUpBadge}`}
            tone="accent"
          />
        ))}
      </div>
    </div>
  )
}

interface DropSourcesListProps {
  refId: string
  homesteadIds?: string[]
}

export function DropSourcesList({ refId, homesteadIds = [] }: DropSourcesListProps) {
  const { t } = useI18n()
  const sources = DROP_SOURCES_BY_REF.get(refId) ?? []
  if (sources.length === 0 && homesteadIds.length === 0) return null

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
    <div className="row">
      {sources.map(({ dungeon, stageCodes, kinds }) => {
        const codes = stageCodes.length > 0 ? ` (${stageCodes.join(' / ')})` : ''
        const kindText = kinds.map(kindLabel).join(' / ')
        return (
          <EntityLink
            key={dungeon.id}
            kind="dungeon"
            id={dungeon.id}
            suffix={`${t.dungeonCategories[dungeon.category]} · ${kindText}${codes}`}
          />
        )
      })}
      {homesteadIds.map((homesteadId) => (
        <EntityLink
          key={homesteadId}
          kind="homestead"
          id={homesteadId}
          suffix={t.detail.homesteadCraftSource}
        />
      ))}
    </div>
  )
}

interface DropSourcesBlockProps {
  refId: string
  obtainWay?: LocalizedText
}

export function DropSourcesBlock({ refId, obtainWay }: DropSourcesBlockProps) {
  const { locale, t } = useI18n()
  const sources = DROP_SOURCES_BY_REF.get(refId) ?? []
  const homesteadIds = resolveHomesteadObtainWayIds(obtainWay, locale)
  if (sources.length === 0 && homesteadIds.length === 0) return null

  const hasHomestead = homesteadIds.length > 0

  return (
    <div className="surface-sub stack-sm">
      <div>
        <div className="muted" style={{ fontSize: 12, lineHeight: '16px', fontWeight: 500 }}>
          {hasHomestead ? t.detail.obtainWay : t.detail.dropSources}
        </div>
        <div className="muted" style={{ fontSize: 12, lineHeight: '16px' }}>
          {hasHomestead ? t.detail.dropAndCraftSourcesHint : t.detail.dropSourcesHint}
        </div>
      </div>
      <DropSourcesList refId={refId} homesteadIds={homesteadIds} />
    </div>
  )
}

interface ItemUsageSourcesBlockProps {
  itemId: string
}

export function ItemUsageSourcesBlock({ itemId }: ItemUsageSourcesBlockProps) {
  const { t } = useI18n()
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
              {entries.map((u) => (
                <EntityLink key={`${u.kind}:${u.id}`} kind={u.entityKind} id={u.id} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

interface RecommendedCharactersSectionProps {
  entry: AnyWikiEntry
}

export function RecommendedCharactersSection({ entry }: RecommendedCharactersSectionProps) {
  const { locale, localePath, t } = useI18n()
  const matches =
    entry.module === 'soulessences'
      ? (RECOMMENDED_CHARS_BY_SOULESSENCE.get(entry.id) ?? [])
      : entry.module === 'kibo'
        ? (RECOMMENDED_CHARS_BY_KIBO.get(entry.id) ?? [])
        : entry.module === 'equipment'
          ? (RECOMMENDED_CHARS_BY_EQUIPMENT.get(entry.id) ?? [])
          : []

  if (matches.length === 0) return null

  return (
    <>
      <Divider />
      <section className="stack-sm">
        <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>
          {t.detail.recommendedCharacters}
        </h3>
        <div className="grid-2">
          {matches.map(({ character, isPrimary }) => {
            const charName = resolveLocalizedText(character.name, locale)
            return (
              <Link
                key={character.id}
                to={localePath(`characters/${character.slug}`)}
                className="card-link"
              >
                <div className="row-nowrap" style={{ minWidth: 0 }}>
                  {character.iconUrl && <RarityThumb entry={character} size={44} />}
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="row" style={{ gap: 6 }}>
                      <span className="truncate" style={{ fontSize: 14, fontWeight: 600 }}>
                        {charName}
                      </span>
                      {isPrimary && <TagPill label={t.detail.primaryRecommendation} tone="accent" />}
                    </div>
                    <div className="row" style={{ gap: 6, marginTop: 4 }}>
                      {character.elements?.map((el) => <ElementBadge key={el} element={el} />)}
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </section>
    </>
  )
}
