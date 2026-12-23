import { Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  FORGE_RECIPES_BY_EQUIPMENT,
  STAGE_DROP_SOURCES_BY_REF,
  type EquipmentForgeRecipeSource,
  type StageDropSource,
} from '@/components/wiki/detail/reverseIndexes'
import { EntityLink } from '@/components/wiki/EntityLink'
import { ModuleIcon } from '@/components/wiki/ModuleIcon'
import { InteractiveCard, SectionCard } from '@/components/wiki/SectionCard'
import { InlineEmpty } from '@/components/wiki/StatePanel'
import { ElementBadge, RarityThumb, TagPill } from '@/components/wiki/WikiBadges'
import { FieldGroup, WikiSection } from '@/components/wiki/WikiSection'
import { useI18n } from '@/contexts/I18nContext'
import {
  EGG_BY_ID,
  EQUIPMENT_BY_ID,
  HOMESTEAD_BY_ID,
  KIBO_BY_ID,
  SOULESSENCE_BY_ID,
} from '@/data/indexes'
import { formatMessage, resolveLocalizedText, type Locale } from '@/i18n'
import type { CharacterRecommendedEquipmentBuild, DungeonCategoryKey, KiboEntry } from '@/types/wiki'
import type { CharacterSectionProps } from './shared'

const DUNGEON_CATEGORY_ORDER: Record<DungeonCategoryKey, number> = {
  equipmentDomain: 0,
  crisisCrusade: 1,
  basicMaterial: 2,
  bossChallenge: 3,
  weeklyBoss: 4,
  mainCommission: 5,
  abyss: 6,
  training: 7,
  repeatEvent: 8,
}

interface KiboEggSource {
  id: string
  probability?: number
}

interface KiboSourceTags {
  eggs: KiboEggSource[]
  hasEggHint: boolean
  regions: Array<{ key: string; label: string }>
}

function resolveKiboSourceTags(kibo: KiboEntry, locale: Locale): KiboSourceTags {
  const visited = new Set<string>()
  const chain: KiboEntry[] = []
  let cur: KiboEntry | undefined = kibo
  while (cur && !visited.has(cur.id)) {
    visited.add(cur.id)
    chain.push(cur)
    const prevId: string | undefined = cur.evolution?.fromId
    cur = prevId ? KIBO_BY_ID.get(prevId) : undefined
  }

  const chainIds = new Set(chain.map((m) => m.id))
  const eggIdSet = new Set<string>()
  for (const m of chain) {
    for (const eggId of m.eggIds ?? []) {
      eggIdSet.add(eggId)
    }
  }

  const eggs: KiboEggSource[] = [...eggIdSet].map((eggId) => {
    const egg = EGG_BY_ID.get(eggId)
    if (!egg || egg.hatchPool.length === 0) return { id: eggId }
    const totalWeight = egg.hatchPool.reduce((sum, item) => sum + item.weight, 0)
    const matchedWeight = egg.hatchPool.reduce(
      (sum, item) => (chainIds.has(item.kiboId) ? sum + item.weight : sum),
      0,
    )
    const probability =
      totalWeight > 0 && matchedWeight > 0
        ? Number(((matchedWeight / totalWeight) * 100).toFixed(2))
        : undefined
    return { id: eggId, probability }
  })
  eggs.sort((a, b) => (b.probability ?? -1) - (a.probability ?? -1))

  const hasEggHint =
    eggs.length === 0 &&
    chain.some((m) => {
      const how = resolveLocalizedText(m.howToGet, locale) ?? ''
      return how.includes('奇波蛋') || how.includes('タマゴ') || /egg/i.test(how)
    })

  const regionMap = new Map<string, string>()
  for (const m of chain) {
    for (const spot of m.habitats ?? []) {
      const label = (resolveLocalizedText(spot.name, locale) ?? '').trim()
      if (!label) continue
      const key = `id:${spot.id}`
      if (!regionMap.has(key)) regionMap.set(key, label)
    }
  }

  return {
    eggs,
    hasEggHint,
    regions: [...regionMap.entries()].map(([key, label]) => ({ key, label })),
  }
}

function formatStageLabel(source: StageDropSource, locale: Locale): string {
  const dungeonName = resolveLocalizedText(source.dungeon.name, locale) ?? ''
  const stageName = source.stage.name ? resolveLocalizedText(source.stage.name, locale) : ''
  const code = source.stage.code ?? ''

  if (stageName) {
    const stagePart = code ? `${code} ${stageName}` : stageName
    return `${dungeonName} · ${stagePart}`
  }
  if (code) {
    return `${dungeonName} ${code}`
  }
  if (source.stage.recommendedLevel !== undefined) {
    return `${dungeonName} Lv.${source.stage.recommendedLevel}`
  }
  return dungeonName
}

function sortStageSources(sources: StageDropSource[]): StageDropSource[] {
  return [...sources].sort((a, b) => {
    const orderDiff =
      (DUNGEON_CATEGORY_ORDER[a.dungeon.category] ?? 99) -
      (DUNGEON_CATEGORY_ORDER[b.dungeon.category] ?? 99)
    if (orderDiff !== 0) return orderDiff
    const dDiff = a.dungeon.id.localeCompare(b.dungeon.id)
    if (dDiff !== 0) return dDiff
    return (
      (a.stage.difficulty ?? a.stage.recommendedLevel ?? 0) -
      (b.stage.difficulty ?? b.stage.recommendedLevel ?? 0)
    )
  })
}

interface EquipmentDropRowProps {
  eqId: string
}

function EquipmentDropRow({ eqId }: EquipmentDropRowProps) {
  const { locale, localePath, t } = useI18n()
  const eq = EQUIPMENT_BY_ID.get(eqId)

  if (!eq) {
    return (
      <div className="row-nowrap" style={{ gap: 10 }}>
        <div
          className="thumb muted mono t-label-sm"
          style={{
            width: 44,
            height: 44,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 4,
          }}
        >
          {eqId}
        </div>
      </div>
    )
  }

  const eqName = resolveLocalizedText(eq.name, locale)
  const allStages = sortStageSources(STAGE_DROP_SOURCES_BY_REF.get(eqId) ?? [])

  const groupedStages: Array<{ category: DungeonCategoryKey; stages: StageDropSource[] }> = []
  for (const src of allStages) {
    const last = groupedStages[groupedStages.length - 1]
    if (last && last.category === src.dungeon.category) {
      last.stages.push(src)
    } else {
      groupedStages.push({ category: src.dungeon.category, stages: [src] })
    }
  }

  const forgeSources = FORGE_RECIPES_BY_EQUIPMENT.get(eqId) ?? []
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

  return (
    <div
      className="stack-sm"
      style={{
        paddingTop: 10,
        borderTop: '1px solid var(--mtrl-sys-color-outline-variant)',
      }}
    >
      <Link to={localePath(`equipment/${eq.slug}`)} className="row-nowrap" style={{ gap: 8, minWidth: 0 }}>
        <RarityThumb
          entry={eq}
          size={40}
          padding={4}
          fallback={<ModuleIcon module="equipment" size={20} />}
        />
        <span className="truncate t-title-sm">{eqName}</span>
      </Link>

      {(groupedStages.length > 0 || groupedForgeRecipes.length > 0) && (
        <div className="stack-sm" style={{ gap: 6, paddingLeft: 4 }}>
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
                        route={`equipment/${eq.slug}/forge#forge-recipe-${src.recipe.id}`}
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
      )}
    </div>
  )
}

interface BuildCardProps {
  build: CharacterRecommendedEquipmentBuild
}

function BuildCard({ build }: BuildCardProps) {
  const { locale, t } = useI18n()

  const setNames: string[] = []
  for (const eqId of build.equipmentIds) {
    const eq = EQUIPMENT_BY_ID.get(eqId)
    if (!eq?.setName) continue
    const name = resolveLocalizedText(eq.setName, locale)
    if (name && !setNames.includes(name)) setNames.push(name)
  }

  return (
    <SectionCard
      title={resolveLocalizedText(build.name, locale) ?? undefined}
      badges={setNames.map((setName) => (
        <TagPill key={setName} label={setName} />
      ))}
      actions={
        <TagPill
          label={formatMessage(t.detail.recommendedStarSenseLevel, { level: build.recommendedLevel })}
          tone="accent"
        />
      }
    >
      <div className="stack-sm">
        {build.equipmentIds.map((eqId) => (
          <EquipmentDropRow key={eqId} eqId={eqId} />
        ))}
      </div>
    </SectionCard>
  )
}

export function CharacterBuildsTab({ entry }: CharacterSectionProps) {
  const { locale, localePath, t } = useI18n()
  const builds = entry.recommendedEquipment ?? []
  const soulessences = entry.recommendedSoulessences ?? []
  const kiboIds = entry.recommendedKiboIds ?? []

  if (builds.length === 0 && soulessences.length === 0 && kiboIds.length === 0) {
    return <InlineEmpty />
  }

  return (
    <div className="stack-lg">
      {soulessences.length > 0 && (
        <WikiSection title={t.detail.recommendedSoulessences}>
          <div className="grid-2">
            {soulessences.map((se) => {
              const linked = SOULESSENCE_BY_ID.get(se.id)
              const label = resolveLocalizedText(linked?.name ?? se.name, locale)
              const obtainWay = linked?.obtainWay
                ? resolveLocalizedText(linked.obtainWay, locale)
                : ''
              const inner = (
                <div className="row-between" style={{ gap: 8 }}>
                  <div className="row-nowrap" style={{ minWidth: 0, flex: '1 1 auto' }}>
                    {linked?.iconUrl ? (
                      <RarityThumb entry={linked} size={40} padding={3} />
                    ) : (
                      <Sparkles size={16} />
                    )}
                    <h3 className="truncate t-title-sm">{label}</h3>
                  </div>
                  <div className="row" style={{ gap: 6, flexShrink: 0 }}>
                    {se.isPrimary && (
                      <TagPill label={t.detail.primaryRecommendation} tone="accent" />
                    )}
                    {obtainWay && <TagPill label={obtainWay} />}
                  </div>
                </div>
              )
              return linked ? (
                <InteractiveCard key={se.id} to={localePath(`soulessences/${linked.slug}`)} compact>
                  {inner}
                </InteractiveCard>
              ) : (
                <SectionCard key={se.id}>{inner}</SectionCard>
              )
            })}
          </div>
        </WikiSection>
      )}

      {builds.length > 0 && (
        <WikiSection title={t.detail.recommendedEquipmentTab}>
          <div className="grid-2">
            {builds.map((build) => (
              <BuildCard key={build.caseId} build={build} />
            ))}
          </div>
        </WikiSection>
      )}

      {kiboIds.length > 0 && (
        <WikiSection title={t.detail.recommendedKibo}>
          <div className="grid-2">
            {kiboIds.map((kiboId) => {
              const kibo = KIBO_BY_ID.get(kiboId)
              if (!kibo) {
                return (
                  <SectionCard key={kiboId}>
                    <span className="mono muted t-body-sm">{kiboId}</span>
                  </SectionCard>
                )
              }
              const kiboName = resolveLocalizedText(kibo.name, locale)
              const codexLabel =
                kibo.codexNumber !== undefined
                  ? `#${String(kibo.codexNumber).padStart(3, '0')}${kibo.codexSuffix ?? ''}`
                  : undefined
              const sourceTags = resolveKiboSourceTags(kibo, locale)
              return (
                <SectionCard key={kiboId}>
                  <Link
                    to={localePath(`kibo/${kibo.slug}`)}
                    className="row-nowrap"
                    style={{ borderRadius: 8 }}
                  >
                    <div
                      className="thumb"
                      style={{
                        width: 44,
                        height: 44,
                        padding: 4,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {kibo.iconUrl ? (
                        <img
                          src={kibo.iconUrl}
                          alt={kiboName ?? ''}
                          loading="lazy"
                          style={{ objectFit: 'contain' }}
                        />
                      ) : (
                        <ModuleIcon module="kibo" size={20} />
                      )}
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="row" style={{ gap: 6 }}>
                        {codexLabel && (
                          <span className="mono num muted t-label-sm">{codexLabel}</span>
                        )}
                        <h3 className="truncate t-title-sm">{kiboName}</h3>
                      </div>
                      {kibo.elements && kibo.elements.length > 0 && (
                        <div className="row" style={{ gap: 4, marginTop: 4 }}>
                          {kibo.elements.map((el) => (
                            <ElementBadge key={el} element={el} />
                          ))}
                        </div>
                      )}
                    </div>
                  </Link>

                  {(sourceTags.eggs.length > 0 || sourceTags.hasEggHint) && (
                    <FieldGroup label={t.detail.kiboEggTagLabel} layout="inline">
                      {sourceTags.eggs.map((egg) => (
                        <EntityLink
                          key={egg.id}
                          kind="kiboEgg"
                          id={egg.id}
                          suffix={
                            egg.probability !== undefined ? (
                              <span className="mono num">{egg.probability}%</span>
                            ) : undefined
                          }
                        />
                      ))}
                      {sourceTags.eggs.length === 0 && sourceTags.hasEggHint && (
                        <TagPill label={t.detail.kiboEggHatchHint} tone="accent" />
                      )}
                    </FieldGroup>
                  )}

                  {sourceTags.regions.length > 0 && (
                    <FieldGroup label={t.detail.kiboRegionTagLabel} layout="inline">
                      {sourceTags.regions.map((reg) => (
                        <EntityLink key={reg.key} kind="map" id={reg.key} label={reg.label} />
                      ))}
                    </FieldGroup>
                  )}
                </SectionCard>
              )
            })}
          </div>
        </WikiSection>
      )}
    </div>
  )
}
