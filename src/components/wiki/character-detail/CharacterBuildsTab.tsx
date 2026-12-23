import { Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { formatMessage, resolveLocalizedText, type Locale } from '@/i18n'
import { EntityLink } from '@/components/wiki/EntityLink'
import { ModuleIcon } from '@/components/wiki/ModuleIcon'
import { ElementBadge, RarityThumb, TagPill } from '@/components/wiki/WikiBadges'
import {
  FORGE_RECIPES_BY_EQUIPMENT,
  STAGE_DROP_SOURCES_BY_REF,
  type EquipmentForgeRecipeSource,
  type StageDropSource,
} from '@/components/wiki/detail/reverseIndexes'
import { EGG_BY_ID, EQUIPMENT_BY_ID, HOMESTEAD_BY_ID, KIBO_BY_ID, SOULESSENCE_BY_ID } from '@/data/indexes'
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
    return (a.stage.difficulty ?? a.stage.recommendedLevel ?? 0) -
      (b.stage.difficulty ?? b.stage.recommendedLevel ?? 0)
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
        <div className="thumb muted mono" style={{ width: 44, height: 44, fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 4, flexShrink: 0 }}>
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
  const groupedForgeRecipes: Array<{ buildingId: string; recipes: EquipmentForgeRecipeSource[] }> = []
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
        gap: 6,
        paddingTop: 8,
        borderTop: '1px solid var(--mtrl-sys-color-outline-variant)',
      }}
    >
      <Link
        to={localePath(`equipment/${eq.slug}`)}
        className="row-nowrap"
        style={{ gap: 8, minWidth: 0 }}
      >
        <RarityThumb
          entry={eq}
          size={40}
          padding={4}
          fallback={<ModuleIcon module="equipment" size={20} />}
        />
        <span className="truncate" style={{ fontSize: 13, lineHeight: '18px', fontWeight: 500 }}>
          {eqName}
        </span>
      </Link>

      {(groupedStages.length > 0 || groupedForgeRecipes.length > 0) && (
        <div className="stack-sm" style={{ gap: 6, paddingLeft: 4 }}>
          {groupedStages.map((group) => (
            <div key={group.category} className="stack-sm" style={{ gap: 4 }}>
              <span className="muted" style={{ fontSize: 11, lineHeight: '16px' }}>
                {t.dungeonCategories[group.category]}
              </span>
              <div className="row" style={{ gap: 6 }}>
                {group.stages.map((src) => (
                  <EntityLink
                    key={src.key}
                    kind="dungeonStage"
                    id={src.stage.id}
                    dungeonId={src.dungeon.id}
                    label={formatStageLabel(src, locale)}
                    style={{ fontSize: 12 }}
                  />
                ))}
              </div>
            </div>
          ))}
          {groupedForgeRecipes.map((group) => {
            const building = HOMESTEAD_BY_ID.get(group.buildingId)
            const buildingName = building ? resolveLocalizedText(building.name, locale) : ''
            const groupLabel = buildingName
              ? `${t.detail.equipmentForgeTab} · ${buildingName}`
              : t.detail.equipmentForgeTab
            return (
              <div key={group.buildingId} className="stack-sm" style={{ gap: 4 }}>
                <span className="muted" style={{ fontSize: 11, lineHeight: '16px' }}>
                  {groupLabel}
                </span>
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
                        style={{ fontSize: 12 }}
                      />
                    )
                  })}
                </div>
              </div>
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
    <div className="surface-sub stack-sm">
      <div className="row-between">
        <div className="row" style={{ gap: 8 }}>
          <h4 style={{ fontSize: 14 }}>{resolveLocalizedText(build.name, locale)}</h4>
          {setNames.map((setName) => (
            <TagPill key={setName} label={setName} />
          ))}
        </div>
        <TagPill
          label={formatMessage(t.detail.recommendedStarSenseLevel, { level: build.recommendedLevel })}
          tone="accent"
        />
      </div>
      <div className="stack-sm" style={{ gap: 8 }}>
        {build.equipmentIds.map((eqId) => (
          <EquipmentDropRow key={eqId} eqId={eqId} />
        ))}
      </div>
    </div>
  )
}

export function CharacterBuildsTab({ entry }: CharacterSectionProps) {
  const { locale, localePath, t } = useI18n()
  const builds = entry.recommendedEquipment ?? []
  const soulessences = entry.recommendedSoulessences ?? []
  const kiboIds = entry.recommendedKiboIds ?? []

  if (builds.length === 0 && soulessences.length === 0 && kiboIds.length === 0) {
    return <p className="muted">{t.detail.noExtraData}</p>
  }

  return (
    <div className="stack-lg">
      {soulessences.length > 0 && (
        <section className="stack-sm">
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.recommendedSoulessences}</h3>
          <div className="grid-2">
            {soulessences.map((se) => {
              const linked = SOULESSENCE_BY_ID.get(se.id)
              const label = resolveLocalizedText(linked?.name ?? se.name, locale)
              const obtainWay = linked?.obtainWay ? resolveLocalizedText(linked.obtainWay, locale) : ''
              const inner = (
                <div className="row-between" style={{ gap: 8, flexWrap: 'wrap' }}>
                  <div className="row-nowrap" style={{ minWidth: 0, flex: '1 1 auto' }}>
                    {linked?.iconUrl ? (
                      <RarityThumb entry={linked} size={36} padding={3} />
                    ) : (
                      <Sparkles size={16} />
                    )}
                    <span className="truncate" style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500 }}>{label}</span>
                  </div>
                  <div className="row" style={{ gap: 6, flexShrink: 0 }}>
                    {se.isPrimary && (
                      <TagPill label={t.detail.primaryRecommendation} tone="accent" />
                    )}
                    {obtainWay && (
                      <TagPill label={obtainWay} />
                    )}
                  </div>
                </div>
              )
              return linked ? (
                <Link key={se.id} to={localePath(`soulessences/${linked.slug}`)} className="card-link" style={{ padding: 10 }}>
                  {inner}
                </Link>
              ) : (
                <div key={se.id} className="surface-sub" style={{ padding: 10 }}>{inner}</div>
              )
            })}
          </div>
        </section>
      )}

      {builds.length > 0 && (
        <section className="stack-sm">
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.recommendedEquipmentTab}</h3>
          <div className="grid-2">
            {builds.map((build) => (
              <BuildCard key={build.caseId} build={build} />
            ))}
          </div>
        </section>
      )}

      {kiboIds.length > 0 && (
        <section className="stack-sm">
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.recommendedKibo}</h3>
          <div className="grid-2">
            {kiboIds.map((kiboId) => {
              const kibo = KIBO_BY_ID.get(kiboId)
              if (!kibo) return <div key={kiboId} className="surface-sub mono muted" style={{ fontSize: 12 }}>{kiboId}</div>
              const kiboName = resolveLocalizedText(kibo.name, locale)
              const codexLabel =
                kibo.codexNumber !== undefined
                  ? `#${String(kibo.codexNumber).padStart(3, '0')}${kibo.codexSuffix ?? ''}`
                  : undefined
              const sourceTags = resolveKiboSourceTags(kibo, locale)
              return (
                <div key={kiboId} className="surface-sub stack-sm" style={{ padding: 10, gap: 8 }}>
                  <Link
                    to={localePath(`kibo/${kibo.slug}`)}
                    className="row-nowrap"
                    style={{ borderRadius: 8 }}
                  >
                    <div className="thumb" style={{ width: 44, height: 44, padding: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {kibo.iconUrl ? (
                        <img src={kibo.iconUrl} alt={kiboName ?? ''} loading="lazy" style={{ objectFit: 'contain' }} />
                      ) : (
                        <ModuleIcon module="kibo" size={20} />
                      )}
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="row" style={{ gap: 6 }}>
                        {codexLabel && <span className="mono muted" style={{ fontSize: 11 }}>{codexLabel}</span>}
                        <strong className="truncate" style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500 }}>{kiboName}</strong>
                      </div>
                      {kibo.elements && kibo.elements.length > 0 && (
                        <div className="row" style={{ gap: 4, marginTop: 4 }}>
                          {kibo.elements.map((el) => <ElementBadge key={el} element={el} />)}
                        </div>
                      )}
                    </div>
                  </Link>

                  {(sourceTags.eggs.length > 0 || sourceTags.hasEggHint) && (
                    <div className="row" style={{ gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                      <span className="muted" style={{ fontSize: 11 }}>{t.detail.kiboEggTagLabel}</span>
                      {sourceTags.eggs.map((egg) => (
                        <EntityLink
                          key={egg.id}
                          kind="kiboEgg"
                          id={egg.id}
                          suffix={
                            egg.probability !== undefined ? (
                              <span className="mono">{egg.probability}%</span>
                            ) : undefined
                          }
                          style={{ fontSize: 12 }}
                        />
                      ))}
                      {sourceTags.eggs.length === 0 && sourceTags.hasEggHint && (
                        <TagPill label={t.detail.kiboEggHatchHint} tone="accent" />
                      )}
                    </div>
                  )}

                  {sourceTags.regions.length > 0 && (
                    <div className="row" style={{ gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                      <span className="muted" style={{ fontSize: 11 }}>{t.detail.kiboRegionTagLabel}</span>
                      {sourceTags.regions.map((reg) => (
                        <EntityLink
                          key={reg.key}
                          kind="map"
                          id={reg.key}
                          label={reg.label}
                          style={{ fontSize: 12 }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
