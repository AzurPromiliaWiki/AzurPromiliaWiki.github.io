import { ArrowRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/wiki/PageHeader'
import { InteractiveCard, SectionCard } from '@/components/wiki/SectionCard'
import { WikiSection } from '@/components/wiki/WikiSection'
import { useI18n } from '@/contexts/I18nContext'
import {
  buildExploreAreaSlug,
  filterMarkersByRegion,
  loadExploreMapData,
  loadExploreMapsIndex,
} from '@/data/explore'
import { usePageSeo } from '@/hooks/usePageSeo'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { ExploreMapMeta, ExploreMarkerCategory } from '@/types/explore'

const KEY_COUNT_CATEGORIES: readonly ExploreMarkerCategory[] = [
  'boss',
  'elite',
  'kibo',
  'chest',
  'teleport',
  'building',
  'puzzle',
] as const

interface RegionCountsMap {
  [slug: string]: {
    total: number
    counts: Partial<Record<ExploreMarkerCategory, number>>
  }
}

export function ExploreHubPage() {
  const { locale, t, localePath } = useI18n()

  usePageSeo({
    title: t.modules.explore.title,
    description: t.modules.explore.description,
    path: 'explore',
  })

  const [mapsIndex, setMapsIndex] = useState<ExploreMapMeta[]>([])
  const [regionCounts, setRegionCounts] = useState<RegionCountsMap>({})
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    loadExploreMapsIndex()
      .then(async (list) => {
        if (cancelled) return
        setMapsIndex(list)
        setLoading(false)

        // Compute exact per-region marker counts in the background
        const nextCounts: RegionCountsMap = {}
        await Promise.all(
          list.map(async (mapMeta) => {
            const fullSlug = buildExploreAreaSlug(mapMeta.sceneId)
            if (mapMeta.regions.length === 0) {
              nextCounts[fullSlug] = {
                total: mapMeta.markerTotal,
                counts: mapMeta.counts,
              }
              return
            }
            try {
              const data = await loadExploreMapData(mapMeta.sceneId)
              const unregioned = filterMarkersByRegion(mapMeta, data.markers, null)
              const uc: Partial<Record<ExploreMarkerCategory, number>> = {}
              for (const m of unregioned) {
                uc[m.category] = (uc[m.category] ?? 0) + 1
              }
              nextCounts[fullSlug] = {
                total: unregioned.length,
                counts: uc,
              }
              for (const rg of mapMeta.regions) {
                const markers = filterMarkersByRegion(mapMeta, data.markers, rg.areaId)
                const c: Partial<Record<ExploreMarkerCategory, number>> = {}
                for (const m of markers) {
                  c[m.category] = (c[m.category] ?? 0) + 1
                }
                nextCounts[buildExploreAreaSlug(mapMeta.sceneId, rg.areaId)] = {
                  total: markers.length,
                  counts: c,
                }
              }
            } catch {
              // Keep base map counts if an individual map chunk fails to load
            }
          }),
        )
        if (!cancelled) setRegionCounts(nextCounts)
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
  }, [])

  return (
    <div className="stack-lg">
      <PageHeader
        breadcrumbs={[
          { label: t.nav.home, to: localePath('') },
          { label: t.modules.explore.title },
        ]}
        module="explore"
        category={t.modules.explore.category}
        title={t.modules.explore.title}
        description={t.modules.explore.description}
      />

      {error && (
        <SectionCard tone="subtle">
          <p className="t-body-md">{error}</p>
        </SectionCard>
      )}

      {loading ? (
        <SectionCard>
          <p className="muted t-body-md">{t.explore.loading}</p>
        </SectionCard>
      ) : (
        mapsIndex.map((mapMeta) => {
          const mapName = resolveLocalizedText(mapMeta.name, locale) ?? String(mapMeta.sceneId)
          const fullSlug = buildExploreAreaSlug(mapMeta.sceneId)
          const hasRegions = mapMeta.regions.length > 0

          return (
            <WikiSection
              key={mapMeta.sceneId}
              level="major"
              title={mapName}
              description={formatMessage(t.explore.mapSummaryDesc, {
                markers: mapMeta.markerTotal,
                collectibles: mapMeta.collectibleTotal,
                areas: mapMeta.regions.length,
              })}
            >
              <div className="grid-2">
                {/* Full Map Card */}
                <InteractiveCard to={localePath(`explore/${fullSlug}`)}>
                  <div className="row-between" style={{ gap: 12 }}>
                    <div className="row-nowrap" style={{ gap: 12, minWidth: 0, flex: 1 }}>
                      {mapMeta.iconUrl && (
                        <img
                          src={mapMeta.iconUrl}
                          alt={mapName}
                          style={{ width: 48, height: 48, objectFit: 'contain', flexShrink: 0 }}
                        />
                      )}
                      <div className="stack" style={{ gap: 2, minWidth: 0 }}>
                        <span className="primary-text t-label-md">
                          {hasRegions ? t.explore.fullMapBadge : t.explore.standaloneAreaBadge}
                        </span>
                        <h3 className="t-title-md">{mapName}</h3>
                      </div>
                    </div>
                    <ArrowRight size={18} className="muted" style={{ flexShrink: 0 }} />
                  </div>
                  {mapMeta.cityInfo?.domainDesc && (
                    <p className="muted t-body-sm">
                      {resolveLocalizedText(mapMeta.cityInfo.domainDesc, locale)}
                    </p>
                  )}
                  <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                    <span className="md-pill accent num">
                      {formatMessage(t.explore.poiTotalBadge, {
                        count: regionCounts[fullSlug]?.total ?? mapMeta.markerTotal,
                      })}
                    </span>
                    {mapMeta.exploreGroup && (
                      <span className="md-pill">
                        {resolveLocalizedText(mapMeta.exploreGroup.name, locale)}
                      </span>
                    )}
                    {mapMeta.objectives && mapMeta.objectives.length > 0 && (
                      <span className="md-pill num">
                        {formatMessage(t.explore.objectiveCountBadge, { count: mapMeta.objectives.length })}
                      </span>
                    )}
                    {mapMeta.difficulties && mapMeta.difficulties.length > 0 && (
                      <span className="md-pill num">
                        {formatMessage(t.explore.difficultyCountBadge, { count: mapMeta.difficulties.length })}
                      </span>
                    )}
                    {KEY_COUNT_CATEGORIES.map((cat) => {
                      const cnt = regionCounts[fullSlug]?.counts[cat]
                      if (!cnt) return null
                      return (
                        <span key={cat} className="md-pill num">
                          {t.explore.categories[cat]} {cnt}
                        </span>
                      )
                    })}
                    {!hasRegions && mapMeta.collectibleTotal > 0 && (
                      <span className="md-pill num">
                        {t.explore.collectiblesLayer} {mapMeta.collectibleTotal}
                      </span>
                    )}
                  </div>
                </InteractiveCard>

                {/* Sub-Region Cards */}
                {mapMeta.regions.map((rg) => {
                  const rgName = resolveLocalizedText(rg.name, locale) ?? String(rg.areaId)
                  const rgSlug = buildExploreAreaSlug(mapMeta.sceneId, rg.areaId)
                  const stats = regionCounts[rgSlug]
                  const childSubAreas = mapMeta.subAreas.filter((sa) => sa.mainAreaId === rg.areaId)

                  return (
                    <InteractiveCard key={rg.areaId} to={localePath(`explore/${rgSlug}`)}>
                      <div className="row-between" style={{ gap: 12 }}>
                        <div className="row-nowrap" style={{ gap: 12, minWidth: 0, flex: 1 }}>
                          {rg.iconUrl && (
                            <img
                              src={rg.iconUrl}
                              alt={rgName}
                              style={{ width: 44, height: 44, objectFit: 'contain', flexShrink: 0 }}
                            />
                          )}
                          <div className="stack" style={{ gap: 2, minWidth: 0 }}>
                            <span className="primary-text t-label-md">{mapName}</span>
                            <h3 className="t-title-md">{`${mapName} - ${rgName}`}</h3>
                          </div>
                        </div>
                        <ArrowRight size={18} className="muted" style={{ flexShrink: 0 }} />
                      </div>

                      {childSubAreas.length > 0 && (
                        <p className="muted t-body-sm">
                          {childSubAreas
                            .map((sa) => resolveLocalizedText(sa.name, locale))
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      )}

                      {stats && (
                        <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                          <span className="md-pill accent num">
                            {formatMessage(t.explore.poiTotalBadge, { count: stats.total })}
                          </span>
                          {KEY_COUNT_CATEGORIES.map((cat) => {
                            const cnt = stats.counts[cat]
                            if (!cnt) return null
                            return (
                              <span key={cat} className="md-pill num">
                                {t.explore.categories[cat]} {cnt}
                              </span>
                            )
                          })}
                        </div>
                      )}
                    </InteractiveCard>
                  )
                })}
              </div>
            </WikiSection>
          )
        })
      )}
    </div>
  )
}
