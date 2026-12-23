import { EntityLink } from '@/components/wiki/EntityLink'
import { InteractiveCard, SectionCard } from '@/components/wiki/SectionCard'
import { ElementBadge, RarityThumb, TagPill } from '@/components/wiki/WikiBadges'
import { FieldGroup, WikiSection } from '@/components/wiki/WikiSection'
import { useI18n } from '@/contexts/I18nContext'
import { resolveLocalizedText, type LocalizedText } from '@/i18n'
import type { AnyWikiEntry, DungeonDrop, ItemCount } from '@/types/wiki'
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
    <WikiSection title={t.detail.gachaSources} description={t.detail.gachaSourcesHint}>
      <SectionCard>
        <div className="row" style={{ gap: 6 }}>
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
      </SectionCard>
    </WikiSection>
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
    <div className="row" style={{ gap: 6 }}>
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
    <WikiSection
      title={hasHomestead ? t.detail.obtainWay : t.detail.dropSources}
      description={hasHomestead ? t.detail.dropAndCraftSourcesHint : t.detail.dropSourcesHint}
    >
      <SectionCard>
        <DropSourcesList refId={refId} homesteadIds={homesteadIds} />
      </SectionCard>
    </WikiSection>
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
    <WikiSection title={t.detail.itemUsageSources} description={t.detail.itemUsageSourcesHint}>
      <SectionCard>
        <div className="stack">
          {grouped.map(({ kind, entries }) => (
            <FieldGroup key={kind} label={`${usageLabel(kind)} (${entries.length})`}>
              <div className="row" style={{ gap: 6 }}>
                {entries.map((u) => (
                  <EntityLink key={`${u.kind}:${u.id}`} kind={u.entityKind} id={u.id} />
                ))}
              </div>
            </FieldGroup>
          ))}
        </div>
      </SectionCard>
    </WikiSection>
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
    <WikiSection title={t.detail.recommendedCharacters}>
      <div className="grid-2">
        {matches.map(({ character, isPrimary }) => {
          const charName = resolveLocalizedText(character.name, locale)
          return (
            <InteractiveCard
              key={character.id}
              to={localePath(`characters/${character.slug}`)}
              compact
            >
              <div className="row-nowrap" style={{ minWidth: 0 }}>
                {character.iconUrl && <RarityThumb entry={character} size={44} />}
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="row" style={{ gap: 6 }}>
                    <h3 className="truncate t-title-sm">{charName}</h3>
                    {isPrimary && <TagPill label={t.detail.primaryRecommendation} tone="accent" />}
                  </div>
                  <div className="row" style={{ gap: 6, marginTop: 4 }}>
                    {character.elements?.map((el) => <ElementBadge key={el} element={el} />)}
                  </div>
                </div>
              </div>
            </InteractiveCard>
          )
        })}
      </div>
    </WikiSection>
  )
}
