import { ArrowRight, Compass } from 'lucide-react'
import { Button, Tab, Tabs } from 'material/react'
import { useEffect, useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { DataTable } from '@/components/wiki/DataTable'
import { DetailHeader } from '@/components/wiki/DetailHeader'
import { EntityLink } from '@/components/wiki/EntityLink'
import { KeyValueGrid } from '@/components/wiki/KeyValueGrid'
import { InteractiveCard, SectionCard } from '@/components/wiki/SectionCard'
import { ShopGroupBrowser } from '@/components/wiki/ShopShared'
import { InlineEmpty, StatePanel } from '@/components/wiki/StatePanel'
import { SubPageNavChips, type SubPageNavChipItem } from '@/components/wiki/SubPageNavChips'
import { WikiSection } from '@/components/wiki/WikiSection'
import { useI18n } from '@/contexts/I18nContext'
import { SHOP_DATA } from '@/data'
import {
  buildExploreAreaSlug,
  filterMarkersByRegion,
  loadExploreMapData,
  loadExploreMapsIndex,
  parseExploreAreaSlug,
  pointInPolygon,
} from '@/data/explore'
import { EXPLORE_SHOP_GROUP_IDS_BY_SLUG } from '@/data/shopSections'
import { usePageSeo } from '@/hooks/usePageSeo'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import {
  EXPLORE_MARKER_CATEGORIES,
  type ExploreCollectibleGroup,
  type ExploreMapData,
  type ExploreMapMeta,
  type ExploreMarker,
  type ExploreMarkerCategory,
  type ExploreObjective,
  type ExploreRewardStack,
} from '@/types/explore'

type TopTabKey = 'info' | 'regions' | 'objectives' | 'pois' | 'stores'
type PoiCategoryKey = ExploreMarkerCategory | 'collectible'

const KEY_COUNT_CATEGORIES: readonly ExploreMarkerCategory[] = [
  'boss',
  'elite',
  'kibo',
  'chest',
  'teleport',
  'building',
  'puzzle',
] as const

interface CollectibleRow {
  spawnerId: number
  name: string
  count: number
  sampleCoords: string
}

export function ExploreAreaPage() {
  const { areaSlug, tab } = useParams<{ areaSlug: string; tab?: string }>()
  const { locale, t, localePath } = useI18n()
  const navigate = useNavigate()

  const parsed = useMemo(() => parseExploreAreaSlug(areaSlug), [areaSlug])

  const [mapsIndex, setMapsIndex] = useState<ExploreMapMeta[]>([])
  const [mapData, setMapData] = useState<ExploreMapData | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    if (!parsed) return
    loadExploreMapsIndex()
      .then(async (list) => {
        if (cancelled) return
        setMapsIndex(list)
        const target = list.find((m) => m.sceneId === parsed.sceneId)
        if (!target) {
          setLoading(false)
          return
        }
        const data = await loadExploreMapData(target.sceneId)
        if (!cancelled) {
          setMapData(data)
          setLoading(false)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(String(err))
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [parsed])

  const mapMeta = useMemo(
    () => (parsed ? mapsIndex.find((m) => m.sceneId === parsed.sceneId) ?? null : null),
    [mapsIndex, parsed],
  )

  const region = useMemo(() => {
    if (!mapMeta || !parsed || parsed.regionAreaId === null) return null
    return mapMeta.regions.find((r) => r.areaId === parsed.regionAreaId) ?? null
  }, [mapMeta, parsed])

  const mapName = mapMeta ? resolveLocalizedText(mapMeta.name, locale) ?? String(mapMeta.sceneId) : ''
  const regionName = region ? resolveLocalizedText(region.name, locale) ?? String(region.areaId) : null
  const pageTitle = regionName ? `${mapName} - ${regionName}` : mapName

  usePageSeo({
    title: pageTitle || t.modules.explore.title,
    description: t.modules.explore.description,
    path: `explore/${areaSlug ?? ''}`,
  })

  const areaNameMap = useMemo(() => {
    const map = new Map<number, string>()
    if (!mapMeta) return map
    const add = (id: number, text: ExploreMapMeta['name']) => {
      const val = resolveLocalizedText(text, locale)?.trim()
      if (val) map.set(id, val)
    }
    add(mapMeta.areaId, mapMeta.name)
    for (const rg of mapMeta.regions) add(rg.areaId, rg.name)
    for (const sa of mapMeta.subAreas) add(sa.areaId, sa.name)
    return map
  }, [locale, mapMeta])

  const scopedMarkers = useMemo(() => {
    if (!mapMeta || !mapData || !parsed) return []
    return filterMarkersByRegion(mapMeta, mapData.markers, parsed.regionAreaId)
  }, [mapData, mapMeta, parsed])

  const scopedObjectives = useMemo<ExploreObjective[]>(() => {
    if (!mapMeta?.objectives || !parsed) return []
    if (parsed.regionAreaId === null) {
      if (mapMeta.regions.length === 0) return mapMeta.objectives
      const regionIds = new Set(mapMeta.regions.map((r) => r.areaId))
      return mapMeta.objectives.filter((o) => !regionIds.has(o.areaId))
    }
    return mapMeta.objectives.filter((o) => o.areaId === parsed.regionAreaId)
  }, [mapMeta, parsed])

  const counts = useMemo(() => {
    const c: Record<ExploreMarkerCategory, number> = {
      boss: 0,
      elite: 0,
      kibo: 0,
      wild: 0,
      chest: 0,
      teleport: 0,
      building: 0,
      puzzle: 0,
      spirit: 0,
      umi: 0,
      star_melody: 0,
      challenge: 0,
      egg: 0,
      reading: 0,
      repair: 0,
      shop: 0,
    }
    for (const m of scopedMarkers) {
      c[m.category] += 1
    }
    return c
  }, [scopedMarkers])

  const scopedCollectibles = useMemo<CollectibleRow[]>(() => {
    if (!mapMeta || !mapData || !parsed) return []
    const regionPoly = region?.vertices ?? []
    const childPolys =
      parsed.regionAreaId === null
        ? mapMeta.regions.map((r) => r.vertices).filter((v) => v.length >= 3)
        : []
    const rows: CollectibleRow[] = []
    for (const grp of mapData.collectibles as ExploreCollectibleGroup[]) {
      const pts =
        parsed.regionAreaId !== null && regionPoly.length >= 3
          ? grp.points.filter(([x, z]) => pointInPolygon(x, z, regionPoly))
          : childPolys.length > 0
            ? grp.points.filter(([x, z]) => !childPolys.some((poly) => pointInPolygon(x, z, poly)))
            : grp.points
      if (pts.length === 0) continue
      const sample = pts
        .slice(0, 3)
        .map(([x, z]) => `(${Math.round(x)}, ${Math.round(z)})`)
        .join(' · ')
      rows.push({
        spawnerId: grp.spawnerId,
        name: resolveLocalizedText(grp.name, locale) ?? `#${grp.spawnerId}`,
        count: pts.length,
        sampleCoords: sample,
      })
    }
    return rows.sort((a, b) => b.count - a.count)
  }, [locale, mapData, mapMeta, parsed, region])

  const totalCollectiblePoints = useMemo(
    () => scopedCollectibles.reduce((sum, r) => sum + r.count, 0),
    [scopedCollectibles],
  )

  const hasInfoSection = useMemo(() => {
    // Area-level metadata (cityInfo, difficulties, exploreRewards, oculusRewards)
    // is shown only on the parent Area page, never duplicated on child Region pages.
    if (!mapMeta || region) return false
    return Boolean(
      mapMeta.cityInfo ||
        (mapMeta.difficulties && mapMeta.difficulties.length > 0) ||
        (mapMeta.exploreRewards && mapMeta.exploreRewards.length > 0) ||
        (mapMeta.oculusRewards && mapMeta.oculusRewards.length > 0),
    )
  }, [mapMeta, region])

  const poiCategories = useMemo<Array<{ key: PoiCategoryKey; label: string; count: number }>>(() => {
    const items: Array<{ key: PoiCategoryKey; label: string; count: number }> = []
    for (const cat of EXPLORE_MARKER_CATEGORIES) {
      if (counts[cat] > 0) {
        items.push({
          key: cat,
          label: t.explore.categories[cat],
          count: counts[cat],
        })
      }
    }
    if (scopedCollectibles.length > 0) {
      items.push({
        key: 'collectible',
        label: t.explore.collectiblesLayer,
        count: totalCollectiblePoints,
      })
    }
    return items
  }, [counts, scopedCollectibles.length, t, totalCollectiblePoints])

  const regionShopGroups = useMemo(() => {
    if (!areaSlug) return []
    const ids = EXPLORE_SHOP_GROUP_IDS_BY_SLUG[areaSlug]
    if (!ids || ids.length === 0) return []
    const idSet = new Set(ids)
    return [...SHOP_DATA.worldGroups, ...SHOP_DATA.exchangeGroups].filter((g) =>
      idSet.has(g.groupId),
    )
  }, [areaSlug])

  const hasRegionsTab = Boolean(mapMeta && !region && mapMeta.regions.length > 0)

  const topTabs = useMemo<Array<{ key: TopTabKey; label: string }>>(() => {
    const items: Array<{ key: TopTabKey; label: string }> = []
    if (hasInfoSection) {
      items.push({ key: 'info', label: t.explore.chipInfo })
    }
    if (hasRegionsTab && mapMeta) {
      items.push({
        key: 'regions',
        label: t.explore.tabRegions,
      })
    }
    if (scopedObjectives.length > 0) {
      items.push({ key: 'objectives', label: t.explore.chipObjectives })
    }
    if (poiCategories.length > 0) {
      items.push({ key: 'pois', label: t.explore.tabPois })
    }
    if (regionShopGroups.length > 0) {
      items.push({ key: 'stores', label: t.explore.tabStores })
    }
    return items
  }, [hasInfoSection, hasRegionsTab, mapMeta, poiCategories.length, regionShopGroups.length, scopedObjectives.length, t])

  const isPoiRoute = useMemo(
    () => Boolean(tab && (tab === 'pois' || poiCategories.some((c) => c.key === tab))),
    [poiCategories, tab],
  )

  const activeTopTab: TopTabKey | null = useMemo(() => {
    if (topTabs.length === 0) return null
    if (tab === 'info' && hasInfoSection) return 'info'
    if (tab === 'regions' && hasRegionsTab) return 'regions'
    if (tab === 'objectives' && scopedObjectives.length > 0) return 'objectives'
    if (tab === 'stores' && regionShopGroups.length > 0) return 'stores'
    if (isPoiRoute && poiCategories.length > 0) return 'pois'
    return topTabs[0].key
  }, [hasInfoSection, hasRegionsTab, isPoiRoute, poiCategories.length, regionShopGroups.length, scopedObjectives.length, tab, topTabs])

  const activePoiCategory: PoiCategoryKey | null = useMemo(() => {
    if (poiCategories.length === 0) return null
    if (tab && poiCategories.some((item) => item.key === tab)) {
      return tab as PoiCategoryKey
    }
    return poiCategories[0].key
  }, [poiCategories, tab])

  const handleTopTabChange = (nextTab: string) => {
    if (!areaSlug) return
    if (nextTab === 'pois') {
      const firstPoi = poiCategories[0]?.key
      navigate(localePath(firstPoi ? `explore/${areaSlug}/${firstPoi}` : `explore/${areaSlug}/pois`))
    } else {
      navigate(localePath(`explore/${areaSlug}/${nextTab}`))
    }
  }

  const navChipItems = useMemo<SubPageNavChipItem[]>(
    () =>
      poiCategories.map((item) => ({
        key: item.key,
        to: localePath(`explore/${areaSlug ?? ''}/${item.key}`),
        label: item.label,
        count: item.count,
      })),
    [areaSlug, localePath, poiCategories],
  )

  const regionCardItems = useMemo(() => {
    if (!hasRegionsTab || !mapMeta || !mapData) return []
    return mapMeta.regions.map((rg) => {
      const rgSlug = buildExploreAreaSlug(mapMeta.sceneId, rg.areaId)
      const rgName = resolveLocalizedText(rg.name, locale) ?? String(rg.areaId)
      const rgMarkers = filterMarkersByRegion(mapMeta, mapData.markers, rg.areaId)
      const rgCounts: Partial<Record<ExploreMarkerCategory, number>> = {}
      for (const m of rgMarkers) {
        rgCounts[m.category] = (rgCounts[m.category] ?? 0) + 1
      }
      const childSubAreas = mapMeta.subAreas
        .filter((sa) => sa.mainAreaId === rg.areaId)
        .map((sa) => resolveLocalizedText(sa.name, locale))
        .filter((name): name is string => Boolean(name))
      const objectiveCount = (mapMeta.objectives ?? []).filter((o) => o.areaId === rg.areaId).length
      let collectibleCount = 0
      if (rg.vertices.length >= 3) {
        for (const grp of mapData.collectibles as ExploreCollectibleGroup[]) {
          for (const [x, z] of grp.points) {
            if (pointInPolygon(x, z, rg.vertices)) collectibleCount += 1
          }
        }
      }
      return {
        areaId: rg.areaId,
        slug: rgSlug,
        name: rgName,
        iconUrl: rg.iconUrl,
        exp: rg.exp,
        totalMarkers: rgMarkers.length,
        counts: rgCounts,
        subAreaNames: childSubAreas,
        objectiveCount,
        collectibleCount,
      }
    })
  }, [hasRegionsTab, locale, mapData, mapMeta])

  const formatMarkerArea = (m: ExploreMarker): string => {
    const subName = m.subAreaId !== undefined ? areaNameMap.get(m.subAreaId) : undefined
    const regName = m.regionId !== undefined ? areaNameMap.get(m.regionId) : undefined
    if (regName && subName && subName !== regName) return `${regName} · ${subName}`
    return regName || subName || areaNameMap.get(m.areaId) || mapName
  }

  const getSubTypeLabel = (marker: ExploreMarker): string | null => {
    if (!marker.subType) return null
    const subTypes = t.explore.subTypes as Record<string, string>
    return subTypes[marker.subType] ?? marker.subType
  }

  const getMarkerDisplayName = (m: ExploreMarker): string => {
    const loc = resolveLocalizedText(m.name, locale)?.trim()
    if (loc) return loc
    return getSubTypeLabel(m) ?? t.explore.categories[m.category]
  }

  const activeCategoryMarkers = useMemo(() => {
    if (activeTopTab !== 'pois' || !activePoiCategory || activePoiCategory === 'collectible') {
      return []
    }
    return scopedMarkers
      .filter((m) => m.category === activePoiCategory)
      .sort((a, b) => a.areaId - b.areaId || a.id - b.id)
  }, [activePoiCategory, activeTopTab, scopedMarkers])

  const filteredObjectives = scopedObjectives
  const filteredCollectibles = scopedCollectibles

  if (!parsed || (!loading && (!mapMeta || (parsed.regionAreaId !== null && !region)))) {
    return (
      <StatePanel
        icon={<Compass size={26} />}
        title={t.explore.areaNotFound}
        description={t.explore.areaNotFoundDesc}
        action={
          <Button variant="filled" onClick={() => navigate(localePath('explore'))}>
            {t.modules.explore.title}
          </Button>
        }
      />
    )
  }

  const renderRewardList = (stacks: ExploreRewardStack[]) => {
    if (!stacks || stacks.length === 0) return <span className="muted">—</span>
    return (
      <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
        {stacks.map((r, i) => (
          <EntityLink key={`${r.itemId}-${i}`} kind={r.kind} id={r.itemId} count={r.amount} compact />
        ))}
      </div>
    )
  }

  const renderPoiTable = (rows: ExploreMarker[], showEnemies: boolean, showFirstDrops: boolean) => (
    <DataTable>
      <thead>
        <tr>
          <th>{t.explore.colName}</th>
          {showEnemies && <th>{t.explore.enemiesLabel}</th>}
          {showFirstDrops && <th>{t.explore.colFirstClearRewards}</th>}
          <th>{t.explore.areaLabel}</th>
          <th>{t.explore.coordinatesLabel}</th>
          <th>{t.explore.idsLabel}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((m) => {
          const subLabel = getSubTypeLabel(m)
          const displayName = getMarkerDisplayName(m)
          return (
            <tr key={m.id}>
              <td>
                <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                  <span className="t-body-md">{displayName}</span>
                  {subLabel && subLabel !== displayName && (
                    <span className="md-pill">{subLabel}</span>
                  )}
                </div>
              </td>
              {showEnemies && (
                <td>
                  {!m.enemies || m.enemies.length === 0 ? (
                    <span className="muted">—</span>
                  ) : (
                    <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                      {m.enemies.map((e, i) => {
                        const label = resolveLocalizedText(e.name, locale) ?? `#${e.enemyId}`
                        return e.kiboSlug ? (
                          <EntityLink
                            key={`${e.enemyId}-${i}`}
                            kind="kibo"
                            id={e.kiboSlug}
                            fallbackLabel={label}
                            compact
                          />
                        ) : (
                          <EntityLink
                            key={`${e.enemyId}-${i}`}
                            kind="enemy"
                            id={String(e.enemyId)}
                            fallbackLabel={label}
                            compact
                          />
                        )
                      })}
                    </div>
                  )}
                </td>
              )}
              {showFirstDrops && <td>{renderRewardList(m.firstClearRewards ?? [])}</td>}
              <td>
                <EntityLink
                  kind="map"
                  id={formatMarkerArea(m)}
                  route={
                    mapMeta
                      ? `explore/${buildExploreAreaSlug(mapMeta.sceneId, m.regionId)}`
                      : undefined
                  }
                  link={Boolean(mapMeta)}
                  compact
                />
              </td>
              <td className="num mono">
                ({m.x.toFixed(1)}, {m.y.toFixed(1)}, {m.z.toFixed(1)})
              </td>
              <td className="num mono muted">
                #{m.id} / {m.spawnerId}
              </td>
            </tr>
          )
        })}
      </tbody>
    </DataTable>
  )

  const breadcrumbs = region
    ? [
        { label: t.nav.home, to: localePath('') },
        { label: t.modules.explore.title, to: localePath('explore') },
        { label: mapName, to: localePath(`explore/${buildExploreAreaSlug(mapMeta!.sceneId)}`) },
        { label: regionName ?? '' },
      ]
    : [
        { label: t.nav.home, to: localePath('') },
        { label: t.modules.explore.title, to: localePath('explore') },
        { label: mapName },
      ]

  const expectedRouteSegment =
    activeTopTab === 'pois' ? activePoiCategory ?? 'pois' : activeTopTab

  if (!loading && mapMeta && mapData && expectedRouteSegment && tab !== expectedRouteSegment) {
    return <Navigate to={localePath(`explore/${areaSlug}/${expectedRouteSegment}`)} replace />
  }

  const showEnemyColumn =
    activePoiCategory === 'boss' || activePoiCategory === 'elite' || activePoiCategory === 'kibo'
  const showFirstDropsColumn = activePoiCategory === 'boss'

  return (
    <div className="stack-lg">
      <DetailHeader
        breadcrumbs={breadcrumbs}
        leading={
          region?.iconUrl || mapMeta?.iconUrl ? (
            <img
              src={region?.iconUrl ?? mapMeta?.iconUrl}
              alt={pageTitle}
              style={{ width: 64, height: 64, objectFit: 'contain', flexShrink: 0 }}
            />
          ) : (
            <span className="icon-box" style={{ width: 52, height: 52 }}>
              <Compass size={26} />
            </span>
          )
        }
        eyebrow={t.modules.explore.category}
        title={pageTitle}
        badges={
          <>
            <span className="md-pill accent num">
              {formatMessage(t.explore.poiTotalBadge, { count: scopedMarkers.length })}
            </span>
            {region?.exp && region.exp > 0 && (
              <span className="md-pill num">
                {formatMessage(t.explore.regionExpBadge, { exp: region.exp })}
              </span>
            )}
            {totalCollectiblePoints > 0 && (
              <span className="md-pill num">
                {t.explore.collectiblesLayer} {totalCollectiblePoints}
              </span>
            )}
          </>
        }
        tabs={
          topTabs.length > 0 ? (
            <Tabs
              value={activeTopTab ?? topTabs[0].key}
              onChange={(e) => {
                const target = e.target as HTMLElement & { value?: string }
                if (target.value) handleTopTabChange(target.value)
              }}
            >
              {topTabs.map((item) => (
                <Tab key={item.key} value={item.key}>
                  {item.label}
                </Tab>
              ))}
            </Tabs>
          ) : undefined
        }
      />

      {error && (
        <SectionCard tone="subtle">
          <p className="t-body-md">{error}</p>
        </SectionCard>
      )}

      {loading || !mapMeta || !mapData ? (
        <SectionCard>
          <p className="muted t-body-md">{t.explore.loading}</p>
        </SectionCard>
      ) : (
        <div className="stack" style={{ gap: 16 }} role="tabpanel">
          {activeTopTab === 'pois' && (
            <SubPageNavChips ariaLabel={t.explore.tabPois} items={navChipItems} />
          )}

          {!activeTopTab ? (
            <InlineEmpty message={t.explore.emptySearch} />
          ) : activeTopTab === 'info' ? (
            <div className="stack-lg">
              {mapMeta.coverUrl && (
                <div className="wiki-card-cover">
                  <img src={mapMeta.coverUrl} alt={mapName} />
                </div>
              )}
              {mapMeta.cityInfo && (
                <WikiSection title={t.explore.cityInfoTitle}>
                  {mapMeta.cityInfo.domainDesc && (
                    <p className="muted t-body-md pre-line">
                      {resolveLocalizedText(mapMeta.cityInfo.domainDesc, locale)}
                    </p>
                  )}
                  <KeyValueGrid
                    variant="rows"
                    columns={2}
                    items={[
                      {
                        label: t.explore.mountLabel,
                        value: mapMeta.cityInfo.mountAvailable ? t.explore.yes : t.explore.no,
                      },
                      {
                        label: t.explore.timePassLabel,
                        value: <span className="num">{mapMeta.cityInfo.timePassAvailable}</span>,
                      },
                      {
                        label: t.explore.rebornTimeLabel,
                        value: <span className="num">{mapMeta.cityInfo.sceneRebornTime}s</span>,
                      },
                      ...(mapMeta.cityInfo.bgm
                        ? [{ label: t.explore.bgmLabel, value: <span className="mono t-body-sm">{mapMeta.cityInfo.bgm}</span> }]
                        : []),
                      ...(mapMeta.cityInfo.amb
                        ? [{ label: t.explore.ambLabel, value: <span className="mono t-body-sm">{mapMeta.cityInfo.amb}</span> }]
                        : []),
                    ]}
                  />
                </WikiSection>
              )}

              {mapMeta.difficulties && mapMeta.difficulties.length > 0 && (
                <WikiSection title={t.explore.difficultiesTitle}>
                  <DataTable>
                    <thead>
                      <tr>
                        <th>{t.explore.colDifficultyLv}</th>
                        <th>{t.explore.colName}</th>
                        <th>{t.explore.colObjectiveDesc}</th>
                        <th>{t.explore.colAddPets}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mapMeta.difficulties.map((d) => (
                        <tr key={d.level}>
                          <td className="num">{d.level}</td>
                          <td>{resolveLocalizedText(d.name, locale) ?? `Lv.${d.level}`}</td>
                          <td>{resolveLocalizedText(d.desc, locale) ?? '—'}</td>
                          <td>
                            {d.addPets.length === 0 ? (
                              <span className="muted">—</span>
                            ) : (
                              <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                                {d.addPets.map((p) =>
                                  p.slug ? (
                                    <EntityLink key={p.petId} kind="kibo" id={p.slug} compact />
                                  ) : (
                                    <span key={p.petId} className="md-pill num">
                                      #{p.petId}
                                    </span>
                                  ),
                                )}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </DataTable>
                </WikiSection>
              )}

              {mapMeta.exploreRewards && mapMeta.exploreRewards.length > 0 && (
                <WikiSection
                  title={
                    mapMeta.exploreGroup
                      ? `${t.explore.exploreRewardsTitle} · ${resolveLocalizedText(mapMeta.exploreGroup.name, locale)}`
                      : t.explore.exploreRewardsTitle
                  }
                  description={
                    mapMeta.exploreGroup?.panelDesc
                      ? resolveLocalizedText(mapMeta.exploreGroup.panelDesc, locale) ?? undefined
                      : undefined
                  }
                >
                  <DataTable>
                    <thead>
                      <tr>
                        <th>{t.explore.colLevel}</th>
                        <th>{t.explore.colExp}</th>
                        <th>{t.explore.colRewards}</th>
                        <th>{t.explore.colUnlock}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mapMeta.exploreRewards.map((r) => (
                        <tr key={r.level}>
                          <td className="num">{r.level}</td>
                          <td className="num">{r.levelUpExp}</td>
                          <td>{renderRewardList(r.rewards)}</td>
                          <td>{resolveLocalizedText(r.unlockText, locale) ?? '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </DataTable>
                </WikiSection>
              )}

              {mapMeta.oculusRewards && mapMeta.oculusRewards.length > 0 && (
                <WikiSection title={t.explore.oculusRewardsTitle}>
                  {mapMeta.oculusFinalRewards && mapMeta.oculusFinalRewards.length > 0 && (
                    <SectionCard tone="subtle">
                      <div className="row" style={{ gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                        <span className="t-label-md">{t.explore.finalRewardLabel}</span>
                        {renderRewardList(mapMeta.oculusFinalRewards)}
                      </div>
                    </SectionCard>
                  )}
                  <DataTable>
                    <thead>
                      <tr>
                        <th>{t.explore.colLevel}</th>
                        <th>{t.explore.colRequiredCount}</th>
                        <th>{t.explore.colRewards}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mapMeta.oculusRewards.map((r) => (
                        <tr key={r.level}>
                          <td className="num">{r.level}</td>
                          <td className="num">{r.requiredCount}</td>
                          <td>{renderRewardList(r.rewards)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </DataTable>
                </WikiSection>
              )}
            </div>
          ) : activeTopTab === 'regions' ? (
            <div className="grid-2">
              {regionCardItems.map((rg) => (
                <InteractiveCard key={rg.areaId} to={localePath(`explore/${rg.slug}`)}>
                  <div className="row-between" style={{ gap: 12 }}>
                    <div className="row-nowrap" style={{ gap: 12, minWidth: 0, flex: 1 }}>
                      {rg.iconUrl && (
                        <img
                          src={rg.iconUrl}
                          alt={rg.name}
                          style={{ width: 44, height: 44, objectFit: 'contain', flexShrink: 0 }}
                        />
                      )}
                      <div className="stack" style={{ gap: 2, minWidth: 0 }}>
                        <span className="primary-text t-label-md">{mapName}</span>
                        <h3 className="t-title-md">{rg.name}</h3>
                      </div>
                    </div>
                    <ArrowRight size={18} className="muted" style={{ flexShrink: 0 }} />
                  </div>

                  {rg.subAreaNames.length > 0 && (
                    <p className="muted t-body-sm">{rg.subAreaNames.join(' · ')}</p>
                  )}

                  <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                    <span className="md-pill accent num">
                      {formatMessage(t.explore.poiTotalBadge, { count: rg.totalMarkers })}
                    </span>
                    {rg.exp !== undefined && rg.exp > 0 && (
                      <span className="md-pill num">
                        {formatMessage(t.explore.regionExpBadge, { exp: rg.exp })}
                      </span>
                    )}
                    {rg.objectiveCount > 0 && (
                      <span className="md-pill num">
                        {formatMessage(t.explore.objectiveCountBadge, { count: rg.objectiveCount })}
                      </span>
                    )}
                    {rg.collectibleCount > 0 && (
                      <span className="md-pill num">
                        {t.explore.collectiblesLayer} {rg.collectibleCount}
                      </span>
                    )}
                    {KEY_COUNT_CATEGORIES.map((cat) => {
                      const cnt = rg.counts[cat]
                      if (!cnt) return null
                      return (
                        <span key={cat} className="md-pill num">
                          {t.explore.categories[cat]} {cnt}
                        </span>
                      )
                    })}
                  </div>
                </InteractiveCard>
              ))}
            </div>
          ) : activeTopTab === 'objectives' ? (
            filteredObjectives.length === 0 ? (
              <InlineEmpty message={t.explore.emptySearch} />
            ) : (
              <DataTable>
                <thead>
                  <tr>
                    <th>{t.explore.colName}</th>
                    <th>{t.explore.colObjectiveType}</th>
                    <th>{t.explore.colLinkedKibo}</th>
                    <th>{t.explore.areaLabel}</th>
                    <th>{t.explore.colObjectiveDesc}</th>
                    <th>{t.explore.colObjectiveExp}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredObjectives.map((o) => {
                    const objAreaName = areaNameMap.get(o.areaId) || mapName
                    return (
                      <tr key={o.id}>
                        <td>{resolveLocalizedText(o.name, locale) ?? `#${o.id}`}</td>
                        <td>
                          {o.typeName ? (
                            resolveLocalizedText(o.typeName, locale)
                          ) : (
                            <span className="muted">—</span>
                          )}
                        </td>
                        <td>
                          {o.kiboSlug ? (
                            <EntityLink kind="kibo" id={o.kiboSlug} compact />
                          ) : o.kiboId ? (
                            <span className="muted num mono">#{o.kiboId}</span>
                          ) : (
                            <span className="muted">—</span>
                          )}
                        </td>
                        <td>
                          <EntityLink
                            kind="map"
                            id={objAreaName}
                            route={`explore/${buildExploreAreaSlug(mapMeta.sceneId, o.areaId === mapMeta.areaId ? undefined : o.areaId)}`}
                            compact
                          />
                        </td>
                        <td className="muted t-body-sm">
                          {resolveLocalizedText(o.intro, locale) ?? '—'}
                        </td>
                        <td className="num">{o.exploreExp}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </DataTable>
            )
          ) : activeTopTab === 'stores' ? (
            <ShopGroupBrowser groups={regionShopGroups} superscripts={SHOP_DATA.superscripts} />
          ) : activePoiCategory === 'collectible' ? (
            filteredCollectibles.length === 0 ? (
              <InlineEmpty message={t.explore.emptySearch} />
            ) : (
              <DataTable>
                <thead>
                  <tr>
                    <th>{t.explore.colName}</th>
                    <th>{t.explore.colCount}</th>
                    <th>{t.explore.colSampleCoords}</th>
                    <th>Spawner ID</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCollectibles.map((r) => (
                    <tr key={r.spawnerId}>
                      <td>{r.name}</td>
                      <td className="num">{r.count}</td>
                      <td className="num mono muted">{r.sampleCoords}</td>
                      <td className="num mono muted">#{r.spawnerId}</td>
                    </tr>
                  ))}
                </tbody>
              </DataTable>
            )
          ) : activeCategoryMarkers.length === 0 ? (
            <InlineEmpty message={t.explore.emptySearch} />
          ) : (
            renderPoiTable(activeCategoryMarkers, showEnemyColumn, showFirstDropsColumn)
          )}
        </div>
      )}
    </div>
  )
}
