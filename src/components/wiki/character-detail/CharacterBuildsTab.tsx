import { Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { formatMessage, resolveLocalizedText, type Locale } from '@/i18n'
import { EntityLink } from '@/components/wiki/EntityLink'
import { ModuleIcon } from '@/components/wiki/ModuleIcon'
import { ElementBadge, RarityThumb, TagPill } from '@/components/wiki/WikiBadges'
import { STAGE_DROP_SOURCES_BY_REF, type StageDropSource } from '@/components/wiki/detail/reverseIndexes'
import { EQUIPMENT_BY_ID, KIBO_BY_ID, SOULESSENCE_BY_ID } from '@/data/indexes'
import type { CharacterRecommendedEquipmentBuild, DungeonCategoryKey, KiboEggRef, KiboEntry } from '@/types/wiki'
import type { CharacterSectionProps } from './shared'

const DUNGEON_CATEGORY_ORDER: Record<DungeonCategoryKey, number> = {
  equipmentDomain: 0,
  crisisCrusade: 1,
  worldBoss: 2,
  basicMaterial: 3,
  bossChallenge: 4,
  weeklyBoss: 5,
  mainCommission: 6,
  abyss: 7,
  training: 8,
  repeatEvent: 9,
}

interface KiboEggSourceLink {
  egg: KiboEggRef
  sourceKiboSlug: string
}

interface KiboSourceTags {
  eggs: KiboEggSourceLink[]
  hasEggHint: boolean
  regions: Array<{ key: string; label: string; kind: 'map' | 'mapRegion' }>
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

  const eggMap = new Map<string, KiboEggSourceLink>()
  for (const m of chain) {
    for (const egg of m.eggs ?? []) {
      if (!eggMap.has(egg.id)) eggMap.set(egg.id, { egg, sourceKiboSlug: m.slug })
    }
  }

  const hasEggHint =
    eggMap.size === 0 &&
    chain.some((m) => {
      const zh = m.howToGet?.zh ?? ''
      const ja = m.howToGet?.ja ?? ''
      const en = m.howToGet?.en ?? ''
      return zh.includes('奇波蛋') || ja.includes('タマゴ') || /egg/i.test(en)
    })

  const regionMap = new Map<string, { label: string; kind: 'map' | 'mapRegion' }>()
  const addRegion = (id: number | string | undefined, label: string, kind: 'map' | 'mapRegion') => {
    const trimmed = label.trim()
    if (!trimmed) return
    const key = id !== undefined ? `id:${id}` : `name:${trimmed}`
    if (!regionMap.has(key)) regionMap.set(key, { label: trimmed, kind })
  }

  const formatArea = (mapName?: { zh?: string; ja?: string; en?: string }, regionName?: { zh?: string; ja?: string; en?: string }) => {
    const mapText = mapName ? resolveLocalizedText(mapName, locale) : ''
    const regText = regionName ? resolveLocalizedText(regionName, locale) : ''
    if (mapText && regText && mapText !== regText) return `${mapText} · ${regText}`
    return regText || mapText
  }

  const resolveAreaKind = (mapName?: { zh?: string; ja?: string; en?: string }, regionName?: { zh?: string; ja?: string; en?: string }): 'map' | 'mapRegion' => {
    const mapText = mapName ? resolveLocalizedText(mapName, locale) : ''
    const regText = regionName ? resolveLocalizedText(regionName, locale) : ''
    return mapText && regText && mapText !== regText ? 'mapRegion' : 'map'
  }

  for (const m of chain) {
    const ss = m.sourceSummary
    for (const reg of ss?.wildRegions ?? []) {
      addRegion(reg.regionId, formatArea(reg.mapName, reg.name), resolveAreaKind(reg.mapName, reg.name))
    }
    for (const boss of ss?.bossLocations ?? []) {
      if (boss.regionName) {
        addRegion(boss.regionId, formatArea(boss.mapName, boss.regionName), resolveAreaKind(boss.mapName, boss.regionName))
      }
    }
    for (const reg of ss?.fightRegions ?? []) {
      addRegion(reg.regionId, formatArea(reg.mapName, reg.name), resolveAreaKind(reg.mapName, reg.name))
    }
  }

  if (regionMap.size === 0) {
    for (const m of chain) {
      for (const spot of m.habitats ?? []) {
        addRegion(spot.id, resolveLocalizedText(spot.name, locale), 'map')
      }
    }
  }

  return {
    eggs: [...eggMap.values()],
    hasEggHint,
    regions: [...regionMap.entries()].map(([key, value]) => ({ key, ...value })),
  }
}

function formatStageLabel(source: StageDropSource, locale: Locale): string {
  const dungeonName = resolveLocalizedText(source.dungeon.name, locale)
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

      {groupedStages.length > 0 && (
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
                        <img src={kibo.iconUrl} alt={kiboName} loading="lazy" style={{ objectFit: 'contain' }} />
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
                      {sourceTags.eggs.map(({ egg, sourceKiboSlug }) => (
                        <EntityLink
                          key={egg.id}
                          kind="kiboEgg"
                          id={egg.id}
                          route={`kibo/${sourceKiboSlug}/evolution`}
                          label={resolveLocalizedText(egg.name, locale)}
                          iconUrl={egg.iconUrl}
                          rarity={egg.rarity}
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
                          kind={reg.kind}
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
