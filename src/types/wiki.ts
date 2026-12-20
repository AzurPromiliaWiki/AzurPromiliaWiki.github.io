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

/** Exact item quantity or [min, max] drop range. */
export type ItemCount = number | readonly [min: number, max: number]

/** Any Wiki entry with a rarity tier (item, equipment, soulessence, or character). */
export type RarityEntry = ItemEntry | EquipmentEntry | SoulessenceEntry | CharacterEntry

/** Item (or equipment / soulessence / character) paired with an optional quantity. */
export interface ItemWithCount {
  item?: RarityEntry
  fallbackLabel?: string
  count?: ItemCount
}

export type WikiModuleKey =
  | 'characters'
  | 'kibo'
  | 'soulessences'
  | 'equipment'
  | 'items'
  | 'dungeons'
  | 'gacha'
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

export interface CharacterStatBonus {
  attrId: number
  attrKey: string
  name: LocalizedText
  value: number
  isRatio?: boolean
}

export interface CharacterSkillLevel {
  level: number
  values?: string[]
  goldCost?: number
  items?: ItemStack[]
  heroLevel?: number
  heroRank?: number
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
  levels?: CharacterSkillLevel[]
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

export interface CharacterSoulessenceRecommendation {
  id: string
  name: LocalizedText
  rarity?: number
  isPrimary?: boolean
  iconUrl?: string
}

export interface CharacterGrade {
  grade: number
  title: LocalizedText
  description: LocalizedText
  quoteTitle?: LocalizedText
  quoteBody?: LocalizedText
  quoteTag?: LocalizedText
  statBonuses?: CharacterStatBonus[]
}

export interface CharacterAscension {
  rank: number
  levelLimit: number
  coinCost?: number
  items?: ItemStack[]
  statBonuses?: CharacterStatBonus[]
  unlockedSkillId?: string
}

export interface CharacterTalentNode {
  runeId: number
  runeItemId: string
  coinCost?: number
  particleCosts?: ItemStack[]
  statBonuses?: CharacterStatBonus[]
  skillSlot?: number
  skillLevelBonus?: number
}

export interface CharacterTalentRank {
  rank: number
  levelLimit: number
  nodes: CharacterTalentNode[]
  breakthroughCosts?: ItemStack[]
  statBonuses?: CharacterStatBonus[]
}

export interface CharacterProfile {
  birthday?: LocalizedText
  race?: LocalizedText
  introduction?: LocalizedText
  cv?: {
    zh?: string
    ja?: string
    en?: string
    kr?: string
  }
}

export interface CharacterStory {
  id: string
  title: LocalizedText
  text: LocalizedText
  unlockCondition?: LocalizedText
}

export interface CharacterPlotChapter {
  id: string
  order: number
  code?: string
  title: LocalizedText
  text: LocalizedText
  unlockCondition?: LocalizedText
}

export interface CharacterVoiceLine {
  id: string
  title: LocalizedText
  text: LocalizedText
  unlockCondition?: LocalizedText
}

export interface CharacterFavorabilityLevel {
  level: number
  info?: LocalizedText
  statBonuses?: CharacterStatBonus[]
  rewards?: ItemStack[]
}

export interface CharacterOutfit {
  clothingId: string
  order: number
  name?: LocalizedText
  description?: LocalizedText
  rarity?: number
  iconUrl?: string
  splashUrl?: string
  gachaQuote?: LocalizedText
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
  recommendedKiboIds?: string[]
  isCollectible?: boolean
  splashUrl?: string
  skills?: CharacterSkill[]
  portraits?: CharacterPortrait[]
  outfits?: CharacterOutfit[]
  grades?: CharacterGrade[]
  ascensions?: CharacterAscension[]
  talentRanks?: CharacterTalentRank[]
  profile?: CharacterProfile
  stories?: CharacterStory[]
  plots?: CharacterPlotChapter[]
  voiceLines?: CharacterVoiceLine[]
  favorability?: CharacterFavorabilityLevel[]
  favoriteGiftIds?: string[]
  recommendedSoulessences?: CharacterSoulessenceRecommendation[]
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

export interface SoulessenceSkillRank {
  grade: number
  params: string[]
}

export interface SoulessenceSkill {
  id: number
  name: LocalizedText
  iconUrl?: string
  description: LocalizedText
  ranks: SoulessenceSkillRank[]
}

export interface SoulessenceStatPoint {
  level: number
  bonuses: CharacterStatBonus[]
}

export interface SoulessenceAscension {
  rank: number
  levelLimit: number
  coinCost?: number
  requiredLevel?: number
}

export interface SoulessenceReading {
  seriesId: number
  title?: LocalizedText
  intro?: LocalizedText
  text: LocalizedText
}

export interface SoulessenceEntry extends BaseWikiEntry {
  module: 'soulessences'
  rarity?: number
  profession?: ProfessionKey
  inHandbook?: boolean
  fodderExp?: number
  decomposed?: ItemStack[]
  obtainWay?: LocalizedText
  skill?: SoulessenceSkill
  stats?: SoulessenceStatPoint[]
  ascensions?: SoulessenceAscension[]
  reading?: SoulessenceReading
}

export type GachaCategoryKey =
  | 'limitedCharacter'
  | 'limitedSoulessence'
  | 'beginner'
  | 'standardCharacter'
  | 'standardSoulessence'

export interface GachaPoolTarget {
  kind: 'character' | 'soulessence'
  id: string
  gameId: number
  rarity: 3 | 4 | 5
  isUp?: boolean
}

export interface GachaGuaranteeRule {
  id: number
  count: number
  isRepeatable: boolean
  isInheritable: boolean
  poolTypes: string[]
  baseProbability?: number
  description?: LocalizedText
}

export interface GachaProbabilities {
  probListId: number
  ssr: number
  sr: number
  r: number
  upSsrCharacterRatio?: number
  upSsrSoulessenceRatio?: number
  nonUpSsrCharacterRatio?: number
  nonUpSsrSoulessenceRatio?: number
  upSrCharacterRatio?: number
  upSrSoulessenceRatio?: number
  nonUpSrCharacterRatio?: number
  nonUpSrSoulessenceRatio?: number
}

export interface GachaMilestoneReward {
  stage: number
  count: number
  isKeyStage?: boolean
  rewards: ItemStack[]
}

export interface GachaEntry extends BaseWikiEntry {
  module: 'gacha'
  category: GachaCategoryKey
  gachaTypeId: number
  typeName: LocalizedText
  order?: number
  costItemId?: string
  pullLimit?: number
  onlyTenPull?: boolean
  tenPullDiscount?: number
  specialRule?: string
  timelimitId?: number
  selfChooseThreshold?: number
  selfChooseLoop?: number
  selfChooseTargets?: GachaPoolTarget[]
  selfChooseUpEntry?: boolean
  selfChooseUpTargets?: GachaPoolTarget[]
  probabilities?: GachaProbabilities
  guarantees: GachaGuaranteeRule[]
  featuredTargets: GachaPoolTarget[]
  poolTargets: GachaPoolTarget[]
  stepRewards?: GachaMilestoneReward[]
  upRewards?: GachaMilestoneReward[]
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
  | SoulessenceEntry
  | EquipmentEntry
  | ItemEntry
  | DungeonEntry
  | GachaEntry
  | ArticleEntry
