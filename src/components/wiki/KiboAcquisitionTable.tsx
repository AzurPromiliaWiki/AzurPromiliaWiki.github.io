import { Store } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import {
  buildExploreAreaSlug,
  loadExploreMapData,
  loadExploreMapsIndex,
} from '@/data/explore'
import {
  CHARACTER_BY_ID,
  EGG_BY_ID,
  KIBO_BY_ID,
  KIBO_SHOP_SOURCES_BY_ID,
} from '@/data/indexes'
import { resolveLocalizedText, type Locale } from '@/i18n'
import type {
  ExploreMapData,
  ExploreMapMeta,
  ExploreRegion,
  ExploreSubArea,
} from '@/types/explore'
import type { KiboEntry } from '@/types/wiki'
import { DataTable } from './DataTable'
import { EntityLink } from './EntityLink'
import { RarityThumb } from './WikiBadges'

interface KiboAcquisitionTableProps {
  entries: KiboEntry[]
}

interface KiboHabitatLocation {
  key: string
  label: string
  route?: string
  count?: number
}

interface LoadedExploreIndex {
  maps: ExploreMapMeta[]
  dataByScene: Map<number, ExploreMapData>
}

const PLACEHOLDER_HABITAT_TEXT = '(감탄사)'
const LOCATION_SEPARATOR = ' · '

function cleanLocalized(value: Parameters<typeof resolveLocalizedText>[0], locale: Locale): string {
  const text = resolveLocalizedText(value, locale)?.trim() ?? ''
  return text === PLACEHOLDER_HABITAT_TEXT ? '' : text
}

function buildLocationPath(
  areaName: string,
  regionName: string,
  subAreaName: string,
): string {
  const parts: string[] = []
  for (const part of [areaName, regionName, subAreaName]) {
    if (part && parts[parts.length - 1] !== part) {
      parts.push(part)
    }
  }
  return parts.join(LOCATION_SEPARATOR)
}

export function KiboAcquisitionTable({ entries }: KiboAcquisitionTableProps) {
  const { locale, t, localePath } = useI18n()
  const [exploreIndex, setExploreIndex] = useState<LoadedExploreIndex | null>(null)

  useEffect(() => {
    let active = true
    loadExploreMapsIndex()
      .then(async (maps) => {
        const loaded = await Promise.all(
          maps.map(async (m) => ({
            sceneId: m.sceneId,
            data: await loadExploreMapData(m.sceneId),
          })),
        )
        if (!active) return
        const dataByScene = new Map<number, ExploreMapData>()
        for (const item of loaded) {
          dataByScene.set(item.sceneId, item.data)
        }
        setExploreIndex({ maps, dataByScene })
      })
      .catch(() => {
        // Keep static kibo.json habitats as fallback if explore index fails to load.
      })
    return () => {
      active = false
    }
  }, [])

  // Build reverse-lookup index from explore map POIs + area/region/subArea metadata.
  const habitatIndex = useMemo(() => {
    if (!exploreIndex) return null

    const mapByScene = new Map<number, ExploreMapMeta>()
    const regionById = new Map<number, { map: ExploreMapMeta; region: ExploreRegion }>()
    const subAreaById = new Map<
      number,
      { map: ExploreMapMeta; region?: ExploreRegion; subArea: ExploreSubArea }
    >()
    const subAreaByName = new Map<
      string,
      { map: ExploreMapMeta; region?: ExploreRegion; subArea: ExploreSubArea }
    >()

    for (const map of exploreIndex.maps) {
      mapByScene.set(map.sceneId, map)
      for (const region of map.regions) {
        regionById.set(region.areaId, { map, region })
      }
      for (const subArea of map.subAreas) {
        const region = regionById.get(subArea.mainAreaId)?.region
        const record = { map, region, subArea }
        subAreaById.set(subArea.areaId, record)
        const name = cleanLocalized(subArea.name, locale)
        if (name && !subAreaByName.has(name)) {
          subAreaByName.set(name, record)
        }
      }
    }

    const poiByKiboSlug = new Map<string, KiboHabitatLocation[]>()
    const grouped = new Map<
      string,
      Map<
        string,
        {
          sceneId: number
          regionId?: number
          areaName: string
          regionName: string
          subAreaName: string
          count: number
        }
      >
    >()

    for (const [sceneId, mapData] of exploreIndex.dataByScene) {
      const mapMeta = mapByScene.get(sceneId)
      if (!mapMeta) continue
      const areaName = cleanLocalized(mapMeta.name, locale)

      for (const marker of mapData.markers) {
        if (!marker.enemies || marker.enemies.length === 0) continue

        const subRecord = marker.subAreaId !== undefined ? subAreaById.get(marker.subAreaId) : undefined
        const resolvedRegionId = marker.regionId ?? subRecord?.region?.areaId
        const regionRecord = resolvedRegionId !== undefined ? regionById.get(resolvedRegionId) : undefined
        const regionName = regionRecord ? cleanLocalized(regionRecord.region.name, locale) : ''
        const subAreaName = subRecord ? cleanLocalized(subRecord.subArea.name, locale) : ''
        const locKey = `${sceneId}:${resolvedRegionId ?? 0}:${marker.subAreaId ?? 0}`

        const seenSlugs = new Set<string>()
        for (const enemy of marker.enemies) {
          if (!enemy.kiboSlug || seenSlugs.has(enemy.kiboSlug)) continue
          seenSlugs.add(enemy.kiboSlug)

          let kiboLocs = grouped.get(enemy.kiboSlug)
          if (!kiboLocs) {
            kiboLocs = new Map()
            grouped.set(enemy.kiboSlug, kiboLocs)
          }
          const existing = kiboLocs.get(locKey)
          if (existing) {
            existing.count += 1
          } else {
            kiboLocs.set(locKey, {
              sceneId,
              regionId: resolvedRegionId,
              areaName,
              regionName,
              subAreaName,
              count: 1,
            })
          }
        }
      }
    }

    for (const [slug, locMap] of grouped) {
      const list: KiboHabitatLocation[] = []
      for (const [key, item] of locMap) {
        const label = buildLocationPath(item.areaName, item.regionName, item.subAreaName)
        if (!label) continue
        list.push({
          key,
          label,
          route: `explore/${buildExploreAreaSlug(item.sceneId, item.regionId)}`,
          count: item.count,
        })
      }
      list.sort((a, b) => a.label.localeCompare(b.label, locale))
      if (list.length > 0) {
        poiByKiboSlug.set(slug, list)
      }
    }

    return { mapByScene, subAreaByName, poiByKiboSlug }
  }, [exploreIndex, locale])

  // Detect the most frequent generic codex fallback sentence for the active locale
  // (e.g. "暂未发现该奇波，去探索一下吧") so specific directional hints still appear.
  const genericHint = useMemo(() => {
    const counts = new Map<string, number>()
    for (const entry of entries) {
      const text = resolveLocalizedText(entry.howToGet, locale)?.trim()
      if (!text) continue
      counts.set(text, (counts.get(text) ?? 0) + 1)
    }
    let topText: string | undefined
    let topCount = 0
    for (const [text, count] of counts) {
      if (count > topCount) {
        topText = text
        topCount = count
      }
    }
    return topCount >= 20 ? topText : undefined
  }, [entries, locale])

  const resolveHabitatsForEntry = (entry: KiboEntry): KiboHabitatLocation[] => {
    const merged = new Map<string, KiboHabitatLocation>()

    // 1. Reverse-lookup locations from actual explore map POI spawns (full Area · Region · SubArea).
    const poiLocations = habitatIndex?.poiByKiboSlug.get(entry.slug) ?? []
    for (const loc of poiLocations) {
      merged.set(loc.label, loc)
    }

    // 2. Include kibo.json habitats, enriched with Area · Region · SubArea when matched.
    for (const spot of entry.habitats ?? []) {
      const spotName = cleanLocalized(spot.name, locale)
      if (!spotName) continue

      const matchedSub = habitatIndex?.subAreaByName.get(spotName)
      if (matchedSub) {
        const areaName = cleanLocalized(matchedSub.map.name, locale)
        const regionName = matchedSub.region
          ? cleanLocalized(matchedSub.region.name, locale)
          : ''
        const subAreaName = cleanLocalized(matchedSub.subArea.name, locale)
        const label = buildLocationPath(areaName, regionName, subAreaName)
        if (label && !merged.has(label)) {
          merged.set(label, {
            key: `hab:${spot.id}`,
            label,
            route: `explore/${buildExploreAreaSlug(
              matchedSub.map.sceneId,
              matchedSub.region?.areaId,
            )}`,
          })
        }
        continue
      }

      const cityMeta = spot.cityId !== undefined ? habitatIndex?.mapByScene.get(spot.cityId) : undefined
      const areaName = cityMeta ? cleanLocalized(cityMeta.name, locale) : ''
      const label = buildLocationPath(areaName, '', spotName)
      if (label && !merged.has(label)) {
        merged.set(label, {
          key: `hab:${spot.id}`,
          label,
          route: cityMeta ? `explore/${buildExploreAreaSlug(cityMeta.sceneId)}` : undefined,
        })
      }
    }

    return [...merged.values()].sort((a, b) => a.label.localeCompare(b.label, locale))
  }

  return (
    <DataTable>
      <thead>
        <tr>
          <th style={{ minWidth: 200 }}>{t.filters.kiboColEntity}</th>
          <th style={{ minWidth: 260 }}>{t.filters.kiboColHabitats}</th>
          <th style={{ minWidth: 180 }}>{t.filters.kiboColEggs}</th>
          <th style={{ minWidth: 150 }}>{t.filters.kiboColEvolution}</th>
          <th style={{ minWidth: 220 }}>{t.filters.kiboColOtherSources}</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => {
          const title = resolveLocalizedText(entry.name, locale) ?? entry.id
          const to = localePath(`kibo/${entry.slug}`)
          const codexCode =
            entry.codexNumber !== undefined
              ? `#${String(entry.codexNumber).padStart(3, '0')}${entry.codexSuffix ?? ''}`
              : undefined

          const visibleHabitats = resolveHabitatsForEntry(entry)
          const eggIds = entry.eggIds ?? []
          const evoFromId = entry.evolution?.fromId
          const evoLevelNeed = entry.evolution?.levelNeed
          const bondCharacters = entry.obtainedFromCharacters ?? []
          const shopSources = KIBO_SHOP_SOURCES_BY_ID.get(entry.id) ?? []

          const hasStructuredSources =
            visibleHabitats.length > 0 ||
            eggIds.length > 0 ||
            Boolean(evoFromId) ||
            bondCharacters.length > 0 ||
            shopSources.length > 0

          const rawHint = resolveLocalizedText(entry.howToGet, locale)?.trim()
          const showHint = Boolean(rawHint) && (!hasStructuredSources || rawHint !== genericHint)

          return (
            <tr key={entry.id}>
              <td>
                <Link to={to} className="row-nowrap" style={{ gap: 12, textDecoration: 'none', color: 'inherit' }}>
                  {entry.iconUrl && <RarityThumb entry={entry} size={44} />}
                  <div className="stack-sm" style={{ gap: 2, minWidth: 0 }}>
                    <strong className="t-title-sm truncate">{title}</strong>
                    {codexCode && (
                      <span className="mono num muted t-label-sm">{codexCode}</span>
                    )}
                  </div>
                </Link>
              </td>

              <td>
                {visibleHabitats.length > 0 ? (
                  <div className="row" style={{ gap: 6 }}>
                    {visibleHabitats.map((loc) => (
                      <EntityLink
                        key={loc.key}
                        kind="map"
                        id={loc.key}
                        label={loc.label}
                        route={loc.route}
                        link={Boolean(loc.route)}
                        suffix={loc.count !== undefined && loc.count > 1 ? `×${loc.count}` : undefined}
                      />
                    ))}
                  </div>
                ) : (
                  <span className="muted">—</span>
                )}
              </td>

              <td>
                {eggIds.length > 0 ? (
                  <div className="row" style={{ gap: 6 }}>
                    {eggIds.map((eggId) => {
                      const egg = EGG_BY_ID.get(eggId)
                      const totalWeight = egg
                        ? egg.hatchPool.reduce((sum, item) => sum + item.weight, 0)
                        : 0
                      const poolItem = egg?.hatchPool.find((item) => item.kiboId === entry.id)
                      const pct =
                        poolItem && totalWeight > 0
                          ? Number(((poolItem.weight / totalWeight) * 100).toFixed(2))
                          : undefined
                      return (
                        <EntityLink
                          key={eggId}
                          kind="kiboEgg"
                          id={eggId}
                          suffix={pct !== undefined ? <span className="mono num">{pct}%</span> : undefined}
                        />
                      )
                    })}
                  </div>
                ) : (
                  <span className="muted">—</span>
                )}
              </td>

              <td>
                {evoFromId ? (
                  KIBO_BY_ID.has(evoFromId) ? (
                    <EntityLink
                      kind="kibo"
                      id={evoFromId}
                      suffix={evoLevelNeed !== undefined ? `Lv.${evoLevelNeed}` : undefined}
                    />
                  ) : (
                    <span className="muted mono num t-body-sm">{evoFromId}</span>
                  )
                ) : (
                  <span className="muted">—</span>
                )}
              </td>

              <td>
                {bondCharacters.length > 0 || shopSources.length > 0 || showHint ? (
                  <div className="stack-sm" style={{ gap: 6 }}>
                    {bondCharacters.length > 0 && (
                      <div className="row" style={{ gap: 6 }}>
                        {bondCharacters.map((link) => {
                          const unlockText = resolveLocalizedText(link.unlockDesc, locale)
                          return (
                            <EntityLink
                              key={link.characterId}
                              kind="character"
                              id={link.characterId}
                              fallbackLabel={resolveLocalizedText(link.characterName, locale) ?? undefined}
                              suffix={unlockText ? `· ${unlockText}` : undefined}
                              link={CHARACTER_BY_ID.has(link.characterId)}
                            />
                          )
                        })}
                      </div>
                    )}

                    {shopSources.length > 0 && (
                      <div className="row" style={{ gap: 6 }}>
                        {shopSources.map((shop) => {
                          const groupLabel = resolveLocalizedText(shop.groupName, locale) ?? t.filters.kiboSourceShop
                          const shopLabel = resolveLocalizedText(shop.shopName, locale)
                          const unlockText = resolveLocalizedText(shop.unlockDesc, locale)
                          const fullLabel = shopLabel ? `${groupLabel} · ${shopLabel}` : groupLabel
                          return (
                            <Link
                              key={`${shop.route}:${shop.goodsId}`}
                              to={localePath(shop.route)}
                              className="md-pill accent"
                              title={unlockText ?? undefined}
                            >
                              <Store size={14} aria-hidden="true" style={{ flexShrink: 0, opacity: 0.85 }} />
                              <span>{fullLabel}</span>
                              {unlockText && (
                                <span className="t-body-sm" style={{ opacity: 0.8 }}>
                                  · {unlockText}
                                </span>
                              )}
                            </Link>
                          )
                        })}
                      </div>
                    )}

                    {showHint && rawHint && (
                      <span className="muted t-body-sm">{rawHint}</span>
                    )}
                  </div>
                ) : (
                  <span className="muted">—</span>
                )}
              </td>
            </tr>
          )
        })}
      </tbody>
    </DataTable>
  )
}
