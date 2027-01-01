import { resolveAssetUrlsDeep } from '@/config/site'
import type { ExploreMapData, ExploreMapMeta, ExploreMarker } from '@/types/explore'

export async function loadExploreMapsIndex(): Promise<ExploreMapMeta[]> {
  const mod = await import('./generated/explore-maps.json')
  return resolveAssetUrlsDeep(mod.default as ExploreMapMeta[])
}

const mapDataCache = new Map<number, ExploreMapData>()

export async function loadExploreMapData(sceneId: number): Promise<ExploreMapData> {
  const cached = mapDataCache.get(sceneId)
  if (cached) return cached

  let mod: { default: unknown }
  switch (sceneId) {
    case 100:
      mod = await import('./generated/explore-map-100.json')
      break
    case 101:
      mod = await import('./generated/explore-map-101.json')
      break
    case 200:
      mod = await import('./generated/explore-map-200.json')
      break
    case 701:
      mod = await import('./generated/explore-map-701.json')
      break
    default:
      throw new Error(`Unknown explore map sceneId: ${sceneId}`)
  }

  const data = resolveAssetUrlsDeep(mod.default as ExploreMapData)
  mapDataCache.set(sceneId, data)
  return data
}

export interface ParsedExploreAreaSlug {
  sceneId: number
  regionAreaId: number | null
}

export function buildExploreAreaSlug(sceneId: number, regionAreaId?: number): string {
  return regionAreaId ? `${sceneId}-${regionAreaId}` : String(sceneId)
}

export function parseExploreAreaSlug(slug: string | undefined): ParsedExploreAreaSlug | null {
  if (!slug) return null
  const parts = slug.split('-')
  const sceneId = Number(parts[0])
  if (!Number.isFinite(sceneId) || sceneId <= 0) return null
  if (parts.length === 1) {
    return { sceneId, regionAreaId: null }
  }
  const regionAreaId = Number(parts[1])
  if (!Number.isFinite(regionAreaId) || regionAreaId <= 0) return null
  return { sceneId, regionAreaId }
}

export function pointInPolygon(x: number, z: number, poly: Array<[number, number]>): boolean {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i]
    const [xj, zj] = poly[j]
    const intersect = zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi + 1e-12) + xi
    if (intersect) inside = !inside
  }
  return inside
}

export function getRegionChildAreaIds(mapMeta: ExploreMapMeta, regionAreaId: number | null): Set<number> | null {
  if (regionAreaId === null) return null
  const ids = new Set<number>([regionAreaId])
  for (const sa of mapMeta.subAreas) {
    if (sa.mainAreaId === regionAreaId) ids.add(sa.areaId)
  }
  return ids
}

export function filterMarkersByRegion(
  mapMeta: ExploreMapMeta,
  markers: ExploreMarker[],
  regionAreaId: number | null,
): ExploreMarker[] {
  if (regionAreaId === null) {
    // On parent Area pages that have child regions, only show markers that do NOT belong to any region
    if (mapMeta.regions.length === 0) return markers
    const regionIds = new Set(mapMeta.regions.map((r) => r.areaId))
    return markers.filter((m) => m.regionId === undefined || !regionIds.has(m.regionId))
  }
  const allowedIds = getRegionChildAreaIds(mapMeta, regionAreaId)
  return markers.filter((m) => {
    if (m.regionId !== undefined) return m.regionId === regionAreaId
    return allowedIds ? allowedIds.has(m.areaId) : false
  })
}
