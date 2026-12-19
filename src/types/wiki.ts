import type { LocalizedText } from '@/i18n'

export type ElementKey =
  | 'none'
  | 'fire'
  | 'water'
  | 'wood'
  | 'wind'
  | 'thunder'
  | 'earth'
  | 'ice'
  | 'light'
  | 'dark'

export type ProfessionKey = 'burst' | 'break' | 'onslaught' | 'amplify' | 'support'

export type WeaponTypeKey =
  | 'oneHanded'
  | 'gauntlet'
  | 'katana'
  | 'dualBlades'
  | 'twoHanded'
  | 'polearm'
  | 'bow'
  | 'firearm'
  | 'catalyst'
  | 'staff'
  | 'scythe'
  | 'greataxe'
  | 'greathammer'
  | 'crossbow'
  | 'cannon'
  | 'whip'

export type CombatSwapType = 'entry' | 'exit'

export type CharacterGender = 'female' | 'male'

export type HomesteadRoleKey =
  | 'elemental'
  | 'farming'
  | 'crafting'
  | 'kindling'
  | 'watering'
  | 'mining'
  | 'forging'
  | 'caretaking'
  | 'logging'

export type KiboStageKey = 'juvenile' | 'growing' | 'mature' | 'overlimit'

export type KiboTagKey =
  | KiboStageKey
  | 'strong'
  | 'solitary'
  | 'energetic'
  | 'sturdy'
  | 'hunter'
  | 'flying'
  | 'swift'

export type KiboRaceKey =
  | 'ordinary'
  | 'heteromorph'
  | 'beast'
  | 'avian'
  | 'scaled'
  | 'metamorphic'
  | 'phantasm'
  | 'elemental'
  | 'spirit'
  | 'automaton'
  | 'flora'
  | 'special'

export type HomesteadSizeKey = 'small' | 'medium' | 'large'

export type EquipmentSlotKey = 'weapon' | 'top' | 'bottom' | 'headwear' | 'handwear'

export type EquipmentQualityKey = 'starter' | 'advanced' | 'fine' | 'epic' | 'legendary'

export type ItemCategoryKey =
  | 'food'
  | 'kiboFactorFruit'
  | 'kiboEchoMaterial'
  | 'material'
  | 'starGift'
  | 'seed'
  | 'edibleCrop'
  | 'bundle'
  | 'resonance'
  | 'souvenir'
  | 'craftwork'
  | 'herb'
  | 'quest'
  | 'bondGift'
  | 'kiboGrowthItem'
  | 'starSealCard'
  | 'wildFruit'
  | 'cookingIngredient'
  | 'collectible'
  | 'kiboPotentialFruit'
  | 'explorationTool'
  | 'junk'
  | 'primordialFlow'
  | 'flower'
  | 'characterExp'
  | 'kiboExpFruit'
  | 'kiboVeinFruit'
  | 'buildingTool'
  | 'sleepwear'
  | 'summonTicket'
  | 'currency'
  | 'exchangeItem'
  | 'ascensionMaterial'
  | 'randomSoulItem'
  | 'starRhythm'
  | 'textileCrop'
  | 'equipmentMaterial'
  | 'potion'
  | 'ticket'
  | 'potentialTrainingMaterial'
  | 'kiboFruit'
  | 'soulMaterial'
  | 'mysteryStarSealCard'

export type ItemSourceTable = 'common_item' | 'currency'

export type DungeonCategoryKey =
  | 'basicMaterial'
  | 'bossChallenge'
  | 'equipmentDomain'
  | 'weeklyBoss'
  | 'mainCommission'
  | 'crisisCrusade'

export type DungeonSourceTable =
  | 'dungeon_material'
  | 'dungeon_weekly'
  | 'dungeon_entrust'
  | 'dungeon_crisiscrusade'

export interface DungeonDrop {
  kind: 'item' | 'equipment'
  refId: string
  amount?: number
  minAmount?: number
  maxAmount?: number
  isMain?: boolean
}

export interface DungeonStage {
  id: string
  gameId?: number
  dungeonId?: number
  code?: string
  name?: LocalizedText
  difficulty?: number
  isSurprise?: boolean
  recommendedLevel?: number
  staminaCost?: ItemStack
  target?: LocalizedText
  drops: DungeonDrop[]
  starRewards?: DungeonDrop[][]
}

export interface ItemStack {
  itemId: string
  amount: number
}

export type WikiModuleKey =
  | 'characters'
  | 'kibo'
  | 'equipment'
  | 'items'
  | 'dungeons'
  | 'world'
  | 'mechanics'
  | 'updates'

export type WikiNavGroup = 'overview' | 'database' | 'world'

export interface BaseWikiEntry {
  id: string
  gameId?: number
  slug: string
  module: WikiModuleKey
  name: LocalizedText
  summary: LocalizedText
  tags?: string[]
  iconUrl?: string
  coverUrl?: string
  updatedAt?: string
}

export interface CharacterSkill {
  id: string
  role: string
  slot?: number
  name: LocalizedText
  element?: ElementKey
  iconUrl?: string
  description?: LocalizedText
  cooldownMs?: number
  spCost?: number
  maxLevel?: number
}

export interface CharacterPortrait {
  clothingId: string
  iconUrl: string
}

export interface CharacterRecommendedEquipmentBuild {
  caseId: number
  name: LocalizedText
  recommendedLevel: number
  equipmentIds: string[]
}

export interface CharacterEntry extends BaseWikiEntry {
  module: 'characters'
  rarity?: number
  elements?: ElementKey[]
  profession?: ProfessionKey
  weaponType?: WeaponTypeKey
  factionId?: number
  faction?: LocalizedText
  swapType?: CombatSwapType
  gender?: CharacterGender
  companionKiboId?: string
  isCollectible?: boolean
  skills?: CharacterSkill[]
  portraits?: CharacterPortrait[]
  recommendedSoulessenceIds?: string[]
  recommendedEquipment?: CharacterRecommendedEquipmentBuild[]
}

export interface KiboLaborDetail {
  role: HomesteadRoleKey
  scoreRange: [number, number]
  upperRange?: [number, number]
}

export interface KiboHomesteadInfo {
  size?: HomesteadSizeKey
  satiety?: number
  moveSpeed?: number
  farmExp?: number
  recommended?: boolean
  laborDetails?: KiboLaborDetail[]
}

export interface KiboEvolutionInfo {
  groupId?: number
  groupName?: LocalizedText
  fromId?: string
  nextIds?: string[]
  levelNeed?: number
  items?: ItemStack[]
}

export interface KiboEntry extends BaseWikiEntry {
  module: 'kibo'
  codexNumber?: number
  codexSuffix?: string
  elements?: ElementKey[]
  tier?: number
  stage?: KiboStageKey
  races?: KiboRaceKey[]
  tags?: KiboTagKey[]
  catchable?: boolean
  isMutation?: boolean
  habitat?: LocalizedText
  howToGet?: LocalizedText
  homesteadRoles?: HomesteadRoleKey[]
  homestead?: KiboHomesteadInfo
  evolution?: KiboEvolutionInfo
  starsoulId?: number
  starsoulItemId?: string
  innateDnaIds?: number[]
  specialDnaIds?: number[]
  recommendedDnaIds?: number[]
}

export interface EquipmentUpgradeLevel {
  level: number
  entries: number
  smeltPoint: number
  cost?: ItemStack[]
}

export interface EquipmentEntry extends BaseWikiEntry {
  module: 'equipment'
  rarity?: number
  quality?: EquipmentQualityKey
  slot?: EquipmentSlotKey
  element?: ElementKey
  setId?: number
  setName?: LocalizedText
  maxLevel?: number
  headRank?: number
  smeltPoint?: number
  obtainWay?: LocalizedText
  upgradeLevels?: EquipmentUpgradeLevel[]
}

export interface ItemEntry extends BaseWikiEntry {
  module: 'items'
  sourceTable?: ItemSourceTable
  rarity?: number
  category?: ItemCategoryKey
  rawTypeId?: number
  grade?: number
  maxNum?: number
  stackNum?: number
  specialDesc?: LocalizedText
  obtainWay?: LocalizedText
}

export interface DungeonEntry extends BaseWikiEntry {
  module: 'dungeons'
  category: DungeonCategoryKey
  sourceTable: DungeonSourceTable
  staminaCost?: ItemStack
  minLevel?: number
  maxLevel?: number
  featuredDrops?: DungeonDrop[]
  stages: DungeonStage[]
}

export interface ArticleEntry extends BaseWikiEntry {
  module: 'world' | 'mechanics' | 'updates'
  sections?: Array<{
    id: string
    heading: LocalizedText
    body: LocalizedText
  }>
}

export type AnyWikiEntry =
  | CharacterEntry
  | KiboEntry
  | EquipmentEntry
  | ItemEntry
  | DungeonEntry
  | ArticleEntry
