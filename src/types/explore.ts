import type { LocalizedText } from '@/i18n'

export type ExploreMarkerCategory =
  | 'boss'
  | 'elite'
  | 'kibo'
  | 'wild'
  | 'chest'
  | 'teleport'
  | 'building'
  | 'puzzle'
  | 'spirit'
  | 'umi'
  | 'star_melody'
  | 'challenge'
  | 'egg'
  | 'reading'
  | 'repair'
  | 'shop'

export const EXPLORE_MARKER_CATEGORIES: readonly ExploreMarkerCategory[] = [
  'boss',
  'elite',
  'kibo',
  'wild',
  'chest',
  'teleport',
  'building',
  'puzzle',
  'spirit',
  'umi',
  'star_melody',
  'challenge',
  'egg',
  'reading',
  'repair',
  'shop',
] as const

export interface ExploreRegionFacility {
  id: number
  name: LocalizedText
  type: number
  collectionType: number
  groupId: number
}

export interface ExploreRegion {
  areaId: number
  name: LocalizedText
  iconUrl?: string
  center: [number, number]
  vertices: Array<[number, number]>
  exp?: number
  facilities?: ExploreRegionFacility[]
}

export interface ExploreSubArea {
  areaId: number
  mainAreaId: number
  name: LocalizedText
  center: [number, number]
  vertices: Array<[number, number]>
}

export interface ExploreKiboSummaryItem {
  petId: number
  slug?: string
  name: LocalizedText
  iconUrl?: string
  count: number
  bossCount: number
  eliteCount: number
}

export interface ExploreCollectibleSummaryItem {
  spawnerId: number
  name: LocalizedText
  count: number
}

export interface ExploreRewardStack {
  itemId: string
  amount: number
  kind: 'item' | 'equipment'
}

export interface ExploreCityInfo {
  domainDesc?: LocalizedText
  mountAvailable: boolean
  timePassAvailable: number
  sceneRebornTime: number
  defaultTime: number
  bgm?: string
  amb?: string
}

export interface ExploreGroupInfo {
  id: number
  name: LocalizedText
  levelMax: number
  panelDesc?: LocalizedText
  scanDesc?: LocalizedText
}

export interface ExploreLevelReward {
  level: number
  levelUpExp: number
  rewards: ExploreRewardStack[]
  unlockText?: LocalizedText
}

export interface ExploreOculusReward {
  level: number
  requiredCount: number
  rewards: ExploreRewardStack[]
}

export interface ExploreDifficultyPet {
  petId: number
  slug?: string
  name?: LocalizedText
}

export interface ExploreDifficultyTier {
  level: number
  name: LocalizedText
  desc?: LocalizedText
  dnaPoolList?: string
  addPets: ExploreDifficultyPet[]
}

export interface ExploreObjective {
  id: number
  areaId: number
  exploreType: number
  typeName?: LocalizedText
  name: LocalizedText
  intro?: LocalizedText
  exploreExp: number
  count: number
  kiboId?: number
  kiboSlug?: string
}

export interface ExploreMapMeta {
  sceneId: number
  areaId: number
  name: LocalizedText
  iconUrl?: string
  coverUrl?: string
  sceneSize: [number, number]
  mapOffset: [number, number]
  mapRotation: number
  regions: ExploreRegion[]
  subAreas: ExploreSubArea[]
  counts: Record<ExploreMarkerCategory, number>
  collectibleTotal: number
  npcTotal: number
  markerTotal: number
  kiboSummary: ExploreKiboSummaryItem[]
  collectibleSummary: ExploreCollectibleSummaryItem[]
  cityInfo?: ExploreCityInfo
  exploreGroup?: ExploreGroupInfo
  exploreRewards?: ExploreLevelReward[]
  oculusRewards?: ExploreOculusReward[]
  oculusFinalRewards?: ExploreRewardStack[]
  difficulties?: ExploreDifficultyTier[]
  objectives?: ExploreObjective[]
}

export interface ExploreMarkerEnemy {
  enemyId: number
  name: LocalizedText
  enemyType: number
  petId?: number
  kiboSlug?: string
  elements?: number[]
}

export interface ExploreMarker {
  id: number
  category: ExploreMarkerCategory
  subType?: string
  x: number
  y: number
  z: number
  areaId: number
  regionId?: number
  subAreaId?: number
  spawnerId: number
  name: LocalizedText
  filterMarkId?: number
  enemies?: ExploreMarkerEnemy[]
  firstClearRewards?: ExploreRewardStack[]
  icon?: string
}

export interface ExploreCollectibleGroup {
  spawnerId: number
  name: LocalizedText
  points: Array<[number, number]>
}

export interface ExploreMapData {
  sceneId: number
  markers: ExploreMarker[]
  collectibles: ExploreCollectibleGroup[]
}
