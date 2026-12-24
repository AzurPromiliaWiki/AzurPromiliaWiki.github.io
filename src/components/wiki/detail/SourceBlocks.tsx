import { EntityLink } from '@/components/wiki/EntityLink'
import { InteractiveCard, SectionCard } from '@/components/wiki/SectionCard'
import { ElementBadge, RarityThumb, TagPill } from '@/components/wiki/WikiBadges'
import { FieldGroup, WikiSection } from '@/components/wiki/WikiSection'
import { useI18n } from '@/contexts/I18nContext'
import { HOMESTEAD_BY_ID } from '@/data/indexes'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type {
  AnyWikiEntry,
  DungeonCategoryKey,
  DungeonDrop,
  EquipmentEntry,
  ItemCount,
} from '@/types/wiki'
import {
  DROP_SOURCES_BY_REF,
  FORGE_RECIPES_BY_EQUIPMENT,
  formatStageLabel,
  GACHA_SOURCES_BY_TARGET,
  getDropSourceKindLabel,
  ITEM_USAGES_BY_ID,
  RECOMMENDED_CHARS_BY_EQUIPMENT,
  RECOMMENDED_CHARS_BY_KIBO,
  RECOMMENDED_CHARS_BY_SOULESSENCE,
  sortStageSources,
  STAGE_DROP_SOURCES_BY_REF,
  type EquipmentForgeRecipeSource,
  type ItemUsageKind,
  type StageDropSource,
} from './reverseIndexes'

interface DungeonDropListProps {
  drops: DungeonDrop[]
  showRecommendedCharacters?: boolean
}

function renderDropEntityLink(drop: DungeonDrop) {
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
}

export function DungeonDropList({
  drops,
  showRecommendedCharacters = false,
}: DungeonDropListProps) {
  const { t } = useI18n()

  if (!showRecommendedCharacters) {
    return <div className="row" style={{ gap: 6 }}>{drops.map(renderDropEntityLink)}</div>
  }

  const nonEquipmentDrops = drops.filter((drop) => drop.kind !== 'equipment')
  const equipmentDrops = drops.filter((drop) => drop.kind === 'equipment')

  if (equipmentDrops.length === 0) {
    return <div className="row" style={{ gap: 6 }}>{drops.map(renderDropEntityLink)}</div>
  }

  return (
    <div className="stack-sm">
      {nonEquipmentDrops.length > 0 && (
        <div className="row" style={{ gap: 6 }}>
          {nonEquipmentDrops.map(renderDropEntityLink)}
        </div>
      )}
      <div className="static-list">
        <div
          className="static-row inline"
          style={{
            background: 'var(--mtrl-sys-color-surface-container)',
            paddingBlock: 'var(--wiki-space-2)',
          }}
        >
          <span className="t-label-md muted">{t.modules.equipment.title}</span>
          <span className="t-label-md muted">{t.detail.recommendedCharacters}</span>
        </div>
        {equipmentDrops.map((drop) => {
          const matches = RECOMMENDED_CHARS_BY_EQUIPMENT.get(drop.refId) ?? []
          return (
            <div key={`${drop.kind}:${drop.refId}`} className="static-row inline">
              <div style={{ flexShrink: 0 }}>{renderDropEntityLink(drop)}</div>
              {matches.length > 0 ? (
                <div className="row" style={{ gap: 6, flex: 1, minWidth: 0, justifyContent: 'flex-end' }}>
                  {matches.map(({ character }) => (
                    <EntityLink key={character.id} kind="character" id={character.id} />
                  ))}
                </div>
              ) : (
                <span className="t-body-sm muted">—</span>
              )}
            </div>
          )
        })}
      </div>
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

  return (
    <div className="row" style={{ gap: 6 }}>
      {sources.map(({ dungeon, stageCodes, kinds }) => {
        const codes = stageCodes.length > 0 ? ` (${stageCodes.join(' / ')})` : ''
        const kindText = kinds.map((kind) => getDropSourceKindLabel(kind, t)).join(' / ')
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

interface EquipmentSourcesGroupsProps {
  equipment: EquipmentEntry
  compact?: boolean
}

export function EquipmentSourcesGroups({
  equipment,
  compact = false,
}: EquipmentSourcesGroupsProps) {
  const { locale, t } = useI18n()
  const allStages = sortStageSources(STAGE_DROP_SOURCES_BY_REF.get(equipment.id) ?? [])

  const groupedStages: Array<{ category: DungeonCategoryKey; stages: StageDropSource[] }> = []
  for (const src of allStages) {
    const last = groupedStages[groupedStages.length - 1]
    if (last && last.category === src.dungeon.category) {
      last.stages.push(src)
    } else {
      groupedStages.push({ category: src.dungeon.category, stages: [src] })
    }
  }

  const forgeSources = FORGE_RECIPES_BY_EQUIPMENT.get(equipment.id) ?? []
  const groupedForgeRecipes: Array<{ buildingId: string; recipes: EquipmentForgeRecipeSource[] }> =
    []
  for (const src of forgeSources) {
    const existing = groupedForgeRecipes.find((g) => g.buildingId === src.recipe.buildingId)
    if (existing) {
      existing.recipes.push(src)
    } else {
      groupedForgeRecipes.push({ buildingId: src.recipe.buildingId, recipes: [src] })
    }
  }

  if (groupedStages.length === 0 && groupedForgeRecipes.length === 0) return null

  return (
    <div
      className={compact ? 'stack-sm' : 'stack'}
      style={compact ? { gap: 6, paddingLeft: 4 } : undefined}
    >
      {groupedStages.map((group) => (
        <FieldGroup key={group.category} label={t.dungeonCategories[group.category]}>
          <div className="row" style={{ gap: 6 }}>
            {group.stages.map((src) => (
              <EntityLink
                key={src.key}
                kind="dungeonStage"
                id={src.stage.id}
                dungeonId={src.dungeon.id}
                label={formatStageLabel(src, locale)}
              />
            ))}
          </div>
        </FieldGroup>
      ))}
      {groupedForgeRecipes.map((group) => {
        const building = HOMESTEAD_BY_ID.get(group.buildingId)
        const buildingName = building ? resolveLocalizedText(building.name, locale) : ''
        const groupLabel = buildingName
          ? `${t.detail.equipmentForgeTab} · ${buildingName}`
          : t.detail.equipmentForgeTab
        return (
          <FieldGroup key={group.buildingId} label={groupLabel}>
            <div className="row" style={{ gap: 6 }}>
              {group.recipes.map((src) => {
                const recipeName = resolveLocalizedText(src.recipe.name, locale)
                const diffLabel = formatMessage(t.detail.equipmentForgeDifficulty, {
                  level: src.recipe.difficulty,
                })
                const pct =
                  src.totalWeight > 0
                    ? `${Number(((src.outputWeight / src.totalWeight) * 100).toFixed(1))}%`
                    : undefined
                return (
                  <EntityLink
                    key={src.recipe.id}
                    kind="homestead"
                    id={src.recipe.buildingId}
                    route={`equipment/${equipment.slug}/sources#forge-recipe-${src.recipe.id}`}
                    label={`${recipeName} · ${diffLabel}`}
                    suffix={pct}
                  />
                )
              })}
            </div>
          </FieldGroup>
        )
      })}
    </div>
  )
}

interface EquipmentSourcesBlockProps {
  entry: EquipmentEntry
}

export function EquipmentSourcesBlock({ entry }: EquipmentSourcesBlockProps) {
  const { t } = useI18n()
  const hasStages = (STAGE_DROP_SOURCES_BY_REF.get(entry.id)?.length ?? 0) > 0
  const hasForge = (FORGE_RECIPES_BY_EQUIPMENT.get(entry.id)?.length ?? 0) > 0
  if (!hasStages && !hasForge) return null

  return (
    <WikiSection
      title={hasForge ? t.detail.obtainWay : t.detail.dropSources}
      description={hasForge ? t.detail.dropAndCraftSourcesHint : t.detail.dropSourcesHint}
    >
      <SectionCard>
        <EquipmentSourcesGroups equipment={entry} />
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
      case 'starGiftCompose':
        return t.detail.itemUsageStarGiftCompose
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
    'starGiftCompose',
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
    <div className="stack-lg">
      {grouped.map(({ kind, entries }) => (
        <WikiSection key={kind} title={`${usageLabel(kind)} (${entries.length})`}>
          <SectionCard>
            <div className="row" style={{ gap: 6 }}>
              {entries.map((u) => (
                <EntityLink key={`${u.kind}:${u.id}`} kind={u.entityKind} id={u.id} />
              ))}
            </div>
          </SectionCard>
        </WikiSection>
      ))}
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
