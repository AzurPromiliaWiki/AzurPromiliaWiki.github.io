import { Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EquipmentSourcesGroups } from '@/components/wiki/detail/SourceBlocks'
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
  KIBO_BY_ID,
  SOULESSENCE_BY_ID,
} from '@/data/indexes'
import { formatMessage, resolveLocalizedText, type Locale } from '@/i18n'
import type { CharacterRecommendedEquipmentBuild, KiboEntry } from '@/types/wiki'
import type { CharacterSectionProps } from './shared'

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

interface EquipmentDropRowProps {
  eqId: string
}

function EquipmentDropRow({ eqId }: EquipmentDropRowProps) {
  const { locale, localePath } = useI18n()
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

      <EquipmentSourcesGroups equipment={eq} compact />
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
