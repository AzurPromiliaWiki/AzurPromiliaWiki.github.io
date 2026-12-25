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
export type KiboMoveTypeKey = 'land' | 'flying' | 'swimming'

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

export type HomesteadSizeKey = 'small' | 'medium' | 'large' | 'extraLarge'

export type HomesteadSubPageKey = 'production' | 'home-gathering' | 'world-gathering'

export type HomesteadBuildingTypeKey =
  | 'processing'
  | 'equipment'
  | 'cooking'
  | 'hatching'
  | 'homeGathering'
  | 'worldGathering'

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
  | 'avatarCosmetic'
  | 'characterSkin'
  | 'kiboSkin'
  | 'playercardDress'
  | 'vehicle'
  | 'dormDecor'
  | 'homeBuilding'
  | 'libraryReading'

export type ItemSourceTable =
  | 'common_item'
  | 'currency'
  | 'home_building'
  | 'playercard_dress'
  | 'library_series'
  | 'clothing_item'
  | 'pet_skin'
  | 'hero_clothing'
  | 'home_dorm_item'
  | 'vehicle'

export type DungeonCategoryKey =
  | 'basicMaterial'
  | 'bossChallenge'
  | 'equipmentDomain'
  | 'weeklyBoss'
  | 'mainCommission'
  | 'crisisCrusade'
  | 'abyss'
  | 'training'
  | 'repeatEvent'

export type DungeonSourceTable =
  | 'dungeon_material'
  | 'dungeon_weekly'
  | 'dungeon_entrust'
  | 'dungeon_crisiscrusade'
  | 'abbys_level'
  | 'train_task'
  | 'repeat_event_level'

export interface DungeonDrop {
  kind: 'item' | 'equipment'
  refId: string
  amount?: number
  minAmount?: number
  maxAmount?: number
  isMain?: boolean
}

export interface DungeonEnemyRef {
  enemyId: number
  name: LocalizedText
  count: number
  iconUrl?: string
}

export interface DungeonBuffInfo {
  id: number
  name: LocalizedText
  description?: LocalizedText
}

export interface DungeonTimeScore {
  seconds: number
  percent: number
}

export interface DungeonSubStage {
  dungeonId: number
  monsterLevel?: number
  recommendedElement?: ElementKey
  enemies?: DungeonEnemyRef[]
}

export interface DungeonScheduleWindow {
  id: number
  startTime: string
  endTime: string
  buff?: DungeonBuffInfo
}

export interface DungeonMilestoneReward {
  stars: number
  drops: DungeonDrop[]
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
  monsterLevel?: number
  recommendedElements?: ElementKey[]
  staminaCost?: ItemStack
  target?: LocalizedText
  description?: LocalizedText
  entrustNpc?: LocalizedText
  tags?: LocalizedText[]
  unlockText?: LocalizedText
  mountAvailable?: boolean
  contributionValue?: number
  timeScores?: DungeonTimeScore[]
  enemies?: DungeonEnemyRef[]
  subStages?: DungeonSubStage[]
  buffs?: DungeonBuffInfo[]
  challengeDescriptions?: LocalizedText[]
  drops: DungeonDrop[]
  firstClearDrops?: DungeonDrop[]
  extraDrops?: DungeonDrop[]
  extraDropLimit?: number
  starRewards?: DungeonDrop[][]
}

export interface ItemStack {
  itemId: string
  amount: number
}

/** Exact item quantity or [min, max] drop range. */
export type ItemCount = number | readonly [min: number, max: number]

/** Any Wiki entry with a rarity tier (item, equipment, soulessence, character, or egg). */
export type RarityEntry = ItemEntry | EquipmentEntry | SoulessenceEntry | CharacterEntry | EggEntry

/** Item (or equipment / soulessence / character) paired with an optional quantity. */
export interface ItemWithCount {
  item?: RarityEntry
  fallbackLabel?: string
  count?: ItemCount
}

export type WikiModuleKey =
  | 'characters'
  | 'kibo'
  | 'eggs'
  | 'soulessences'
  | 'equipment'
  | 'items'
  | 'dungeons'
  | 'gacha'
  | 'homestead'
  | 'shop'
  | 'events'
  | 'explore'
  | 'enemies'

export type WikiNavGroup = 'overview' | 'database'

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

export type KiboSkillRole = 'signature' | 'active' | 'passive' | 'break' | 'mount'

export type KiboDuelSkillRole = 'active' | 'ultimate' | 'passive'

export interface KiboSkillLevel {
  level: number
  petLevel?: number
  values?: string[]
}

export interface KiboSkill {
  id: string
  role: KiboSkillRole
  slot?: number
  name: LocalizedText
  element?: ElementKey
  iconUrl?: string
  description?: LocalizedText
  levels?: KiboSkillLevel[]
}

export interface KiboDuelTag {
  id: number
  key: string
  name: LocalizedText
  description?: LocalizedText
  iconUrl?: string
}

export interface KiboDuelSkill {
  id: string
  role: KiboDuelSkillRole
  slot?: number
  name: LocalizedText
  element?: ElementKey
  iconUrl?: string
  description?: LocalizedText
  values?: string[]
}

export interface KiboDuelInfo {
  kiboType?: number
  deployTimeMs?: number
  tags?: KiboDuelTag[]
  skills?: KiboDuelSkill[]
  baseStats?: CharacterStatBonus[]
}

export interface KiboRecommendedStat {
  id: number
  attrId: number
  name: LocalizedText
}

export interface KiboDnaEntry {
  id: number
  name: LocalizedText
  description?: LocalizedText
  rarity?: number
  isRarity?: boolean
  gradeScore?: number
  type?: number
  typeName?: LocalizedText
  typeIconUrl?: string
  talentDnaType?: number
  element?: ElementKey
  evoDnaId?: number
  fruitItemId?: string
}

export interface KiboStarsoulNode {
  id: number
  group: number
  node: number
  type: number
  unlockLevel: number
  costs?: ItemStack[]
  echoCost?: number
  statBonuses?: CharacterStatBonus[]
  skillGain?: number
  returnItems?: ItemStack[]
  returnEcho?: number
}

export interface KiboFarmProduct {
  dropId: number
  itemId: string
  dropTimeSec?: number
  rate?: number
  minAmount?: number
  maxAmount?: number
}

export interface KiboHomesteadTalentLevel {
  level: number
  description: LocalizedText
}

export interface KiboHomesteadTalent {
  groupId: number
  name: LocalizedText
  iconUrl?: string
  tagIconUrl?: string
  minLevel: number
  maxLevel: number
  levels: KiboHomesteadTalentLevel[]
}

export interface KiboLaborDetail {
  role: HomesteadRoleKey
  scoreRange: [number, number]
  upperRange?: [number, number]
  talents?: KiboHomesteadTalent[]
}

export interface KiboHomesteadInfo {
  size?: HomesteadSizeKey
  satiety?: number
  moveSpeed?: number
  waterSpeed?: number
  feedSpeed?: number
  farmExp?: number
  recommended?: boolean
  laborDetails?: KiboLaborDetail[]
  farmProducts?: KiboFarmProduct[]
}

export interface KiboEvolutionInfo {
  groupId?: number
  groupName?: LocalizedText
  fromId?: string
  nextIds?: string[]
  levelNeed?: number
  items?: ItemStack[]
}

export interface KiboHabitatSpot {
  id: number
  cityId?: number
  name: LocalizedText
}

export interface KiboEggProbEntry {
  tier: number
  weight: number
}

export interface EggHatchPoolEntry {
  kiboId: string
  weight: number
}

export interface EggEntry extends BaseWikiEntry {
  module: 'eggs'
  rarity?: number
  element?: ElementKey
  hatchSeconds?: number
  specialDesc?: LocalizedText
  probWeights?: KiboEggProbEntry[]
  exchange?: ItemStack[]
  satietyScore?: number
  hatchPool: EggHatchPoolEntry[]
}

export interface KiboCodexLevel {
  level: number
  name?: LocalizedText
  exp: number
  rewards?: ItemStack[]
  statBonuses?: CharacterStatBonus[]
}

export interface KiboCodexTask {
  id: number
  name: LocalizedText
  award: number
}

export interface KiboRefreshProb {
  quality: number
  weight: number
}

export interface KiboCodexResearch {
  levels?: KiboCodexLevel[]
  taskChains?: KiboCodexTask[][]
  reportTimes?: number
  reportRewards?: ItemStack[]
  dailyRefreshProb?: KiboRefreshProb[]
  onceRefreshProb?: KiboRefreshProb[]
}

export interface KiboCharacterRewardLink {
  characterId: string
  characterName: LocalizedText
  unlockDesc?: LocalizedText
}

export interface KiboSkin {
  id: string
  gameId: number
  name: LocalizedText
  description?: LocalizedText
  rarity?: number
  iconUrl?: string
  splashUrl?: string
}

export interface KiboVariantInfo {
  shinyName?: LocalizedText
  shinyIconUrl?: string
  shinyTalkIconUrl?: string
  shinyPixelIconUrl?: string
  shinyBoxCardIconUrl?: string
  starColorName?: LocalizedText
  isSpecial?: boolean
  specialWeight?: string
}

export interface KiboCatchInfo {
  hp?: number
  modulus?: number
  radianModulus?: number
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
  isBattle?: boolean
  isRename?: boolean
  isRelease?: boolean
  bodySize?: number
  bodyType?: number
  moveTypes?: KiboMoveTypeKey[]
  battleTag?: LocalizedText
  talkIconUrl?: string
  pixelIconUrl?: string
  duelCardIconUrl?: string
  boxCardIconUrl?: string
  variant?: KiboVariantInfo
  catchInfo?: KiboCatchInfo
  habitat?: LocalizedText
  habitats?: KiboHabitatSpot[]
  howToGet?: LocalizedText
  codexDrops?: string[]
  codexResearch?: KiboCodexResearch
  obtainedFromCharacters?: KiboCharacterRewardLink[]
  eggIds?: string[]
  skins?: KiboSkin[]
  growthStats?: CharacterStatBonus[]
  recommendedStats?: KiboRecommendedStat[]
  skills?: KiboSkill[]
  duel?: KiboDuelInfo
  homesteadRoles?: HomesteadRoleKey[]
  homestead?: KiboHomesteadInfo
  evolution?: KiboEvolutionInfo
  starsoulId?: number
  starsoulItemId?: string
  starsoulNodes?: KiboStarsoulNode[]
  innateDnas?: KiboDnaEntry[]
  specialDnas?: KiboDnaEntry[]
  recommendedDnas?: KiboDnaEntry[]
}

export interface KiboSystemReference {
  favorability: Array<{
    level: number
    exp: number
    inheritRatio: number
    heroBonuses?: CharacterStatBonus[]
    description: LocalizedText
  }>
  dnaLinks: Array<{
    id: number
    pattern: string
    name: LocalizedText
  }>
  levelCurve: Array<{
    level: number
    exp: number
  }>
  grades: Array<{
    grade: string
    minScore: number
    maxScore: number
    iconUrl?: string
  }>
  trainCosts: Array<{
    id: number
    recommendCost?: ItemStack[]
    notRecommendCost?: ItemStack[]
  }>
  eggSizes: Array<{
    id: number
    name: LocalizedText
    sizeRatio: number
  }>
  catchCards: Array<{
    type: number
    rarityOrder: number
    catchModulus: number
  }>
  starColors: Array<{
    id: number
    starcolorId: number
    colorRgb1?: string
    colorRgb2?: string
  }>
  charRewards: Array<{
    characterId: string
    characterName: LocalizedText
    kiboId?: string
    unlockDesc?: LocalizedText
  }>
}

export interface EquipmentUpgradeLevel {
  level: number
  entries: number
  smeltPoint: number
  cost?: ItemStack[]
  returnItems?: ItemStack[]
}

export interface EquipmentSetBonus {
  pieces: number
  skillId: number
  description: LocalizedText
}

export interface EquipmentMainStat {
  mainAttrId: number
  attrId: number
  attrType: number
  name: LocalizedText
  isRatio: boolean
  values: Array<{ level: number; value: number }>
}

export interface EquipmentSkillEntryUpgrade {
  star: number
  skillLv: number
}

export interface EquipmentSkillEntry {
  subAttrId: number
  skillEntryId: number
  upgrades: EquipmentSkillEntryUpgrade[]
}

export interface EquipmentSkillEntryLevel {
  level: number
  params: string[]
  description: LocalizedText
  statBonus?: CharacterStatBonus
}

export interface EquipmentSkillEntryDefinition {
  skillEntryId: number
  name: LocalizedText
  iconUrl?: string
  commonDesc?: LocalizedText
  levels: EquipmentSkillEntryLevel[]
}

export interface EquipmentQualityTier {
  id: number
  name: LocalizedText
  /** Multiplier in basis points (e.g. 6000 = 60%, 10000 = 100%). */
  value: number
}

export interface EquipmentUpgradeRule {
  rarity: number
  grade: number
  count: number
  cost?: ItemStack[]
}

export interface EquipmentRarityScoreRange {
  rarity: number
  scoreMin: number
  scoreMax: number
}

export interface EquipmentScoreRule {
  minScore: number
  maxScore: number
  rarities: Array<{ rarity: number; probability: number; maxScore: number }>
}

export interface EquipmentPetRarityProduct {
  id: number
  minLaborScore: number
  maxLaborScore: number
  weights: Array<{ rarity: number; weight: number }>
}

export interface EquipmentForgeOutput {
  equipmentId: string
  weight: number
  qualityWeights?: Array<{ qualityId: number; weight: number }>
}

export interface EquipmentForgeRecipe {
  id: number
  name: LocalizedText
  difficulty: number
  buildingId: string
  dungeonStageId?: string
  unlockDungeonId?: number
  craftSeconds: number
  satietyScore?: number
  numberLimit?: number
  materials?: ItemStack[]
  materialSelect?: HomesteadMaterialOption
  locateCost?: ItemStack[]
  iconUrl?: string
  bgUrl?: string
  outputs: EquipmentForgeOutput[]
}

export interface EquipmentSystemReference {
  qualities: EquipmentQualityTier[]
  upgrades: EquipmentUpgradeRule[]
  rarityScores: EquipmentRarityScoreRange[]
  scoreRules: EquipmentScoreRule[]
  petRarityProducts: EquipmentPetRarityProduct[]
  forgeRecipes: EquipmentForgeRecipe[]
  skillEntryDefinitions: EquipmentSkillEntryDefinition[]
}

export interface EquipmentEntry extends BaseWikiEntry {
  module: 'equipment'
  rarity?: number
  quality?: EquipmentQualityKey
  slot?: EquipmentSlotKey
  element?: ElementKey
  setId?: number
  setName?: LocalizedText
  setBonuses?: EquipmentSetBonus[]
  maxLevel?: number
  headRank?: number
  smeltPoint?: number
  smeltReturn?: ItemStack[]
  obtainWay?: LocalizedText
  uiIconUrl?: string
  largeIconUrl?: string
  mainStats?: EquipmentMainStat[]
  skillEntries?: EquipmentSkillEntry[]
  upgradeLevels?: EquipmentUpgradeLevel[]
}

export interface ItemStarGiftComposeUnlock {
  dungeonId: string
  entrustId: number
  code?: string
  name?: LocalizedText
}

export interface ItemStarGiftCompose {
  materials: ItemStack[]
  unlock?: ItemStarGiftComposeUnlock
}

export interface ItemStarGiftInfo {
  runeId: number
  runeTypeKey?: 'ATTRGIFT' | 'SKILLGIFT'
  runeTypeName?: LocalizedText
  coinCost?: number
  particleCosts?: ItemStack[]
  equipCosts?: ItemStack[]
  statBonuses?: CharacterStatBonus[]
  skillSlot?: number
  skillLevelBonus?: number
  isDrop?: boolean
  compose?: ItemStarGiftCompose
}

export interface ItemEntry extends BaseWikiEntry {
  module: 'items'
  sourceTable?: ItemSourceTable
  rarity?: number
  category?: ItemCategoryKey
  rawTypeId?: number
  typeName?: LocalizedText
  bagTypeId?: number
  bagTypeName?: LocalizedText
  subTypeId?: number
  subId?: number
  grade?: number
  maxNum?: number
  holdLimit?: number
  stackNum?: number
  useTypeId?: number
  useTypeName?: LocalizedText
  effectType?: number
  isQuickBar?: boolean
  rouletteTab?: number
  rouletteType?: number
  giftBagRewards?: ItemStack[]
  starGift?: ItemStarGiftInfo
  specialDesc?: LocalizedText
  obtainWay?: LocalizedText
}

export interface DungeonEntry extends BaseWikiEntry {
  module: 'dungeons'
  category: DungeonCategoryKey
  sourceTable: DungeonSourceTable
  groupName?: LocalizedText
  staminaCost?: ItemStack
  minLevel?: number
  maxLevel?: number
  recommendedElements?: ElementKey[]
  schedules?: DungeonScheduleWindow[]
  milestoneRewards?: DungeonMilestoneReward[]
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

export interface HomesteadUnlockCondition {
  conditionId: number
  kind: 'playerLevel' | 'homeLevel' | 'technology' | 'quest' | 'dungeonStage' | 'other'
  level?: number
  techNodeId?: number
  techName?: LocalizedText
  questId?: number
  questName?: LocalizedText
  dungeonId?: string
  dungeonStageId?: string
  dungeonName?: LocalizedText
  difficulty?: number
  stars?: number
  raw: string
}

export interface HomesteadBuildLimit {
  addNum: number
  totalCap: number
  unlockCondition?: HomesteadUnlockCondition
  unlockDesc?: LocalizedText
}

export interface HomesteadBuildingTab {
  id: number
  name: LocalizedText
}

export interface HomesteadBuildingCraftRecipe {
  productId: number
  stationIds: string[]
  materials: ItemStack[]
  craftSeconds: number
  satietyScore?: number
  unlockCondition?: HomesteadUnlockCondition
}

export interface HomesteadForgeOutputItem {
  equipmentId: string
  rate: number
}

export interface HomesteadRecipeOutput {
  kind: 'item' | 'homestead' | 'building' | 'mountSaddle' | 'equipmentPool'
  id: string
  amount: number
  name?: LocalizedText
  iconUrl?: string
  dungeonId?: string
  dungeonStageId?: string
  difficulty?: number
  pool?: HomesteadForgeOutputItem[]
}

export interface HomesteadMaterialOption {
  groupId: number
  options: ItemStack[]
}

export interface HomesteadProductionRecipe {
  id: number
  productIds?: number[]
  qualityCount?: number
  tabId?: number
  output: HomesteadRecipeOutput
  materials?: ItemStack[]
  materialSelects?: HomesteadMaterialOption[]
  locateCost?: ItemStack[]
  craftSeconds: number
  satietyScore?: number
  numberLimit?: number
  isNeedPet?: boolean
  unlockCondition?: HomesteadUnlockCondition
}

export interface HomesteadGatheringDrop {
  productCollectionId: number
  kind: 'item' | 'kiboEgg'
  id: string
  minAmount: number
  maxAmount: number
  dropTimeSeconds: number
  rate: number
  dropType?: number
  dropTypeName?: LocalizedText
  isUnlock?: boolean
}

export interface HomesteadWorldBuffEffect {
  id: number
  buffId: number
  description?: LocalizedText
  targetBuildingIds?: string[]
  drop?: HomesteadGatheringDrop
}

export interface HomesteadEntry extends BaseWikiEntry {
  module: 'homestead'
  subPage: HomesteadSubPageKey
  buildingType: HomesteadBuildingTypeKey
  groupId: number
  productionGroupId?: number
  level: number
  queueNum: number
  laborRoles: HomesteadRoleKey[]
  laborRoleIcons?: Partial<Record<HomesteadRoleKey, string>>
  petSizes: HomesteadSizeKey[]
  buildExp?: number
  prosperity?: number
  tierCounterpartId?: string
  tierLabel?: 'basic' | 'advanced'
  tabs?: HomesteadBuildingTab[]
  buildLimits?: HomesteadBuildLimit[]
  craftRecipe?: HomesteadBuildingCraftRecipe
  recipes: HomesteadProductionRecipe[]
  talents?: KiboHomesteadTalent[]
  gatheringLocation?: LocalizedText
  gatheringSiteType?: LocalizedText
  repairMaterials?: ItemStack[]
  gatheringDrops?: HomesteadGatheringDrop[]
  worldBuffs?: HomesteadWorldBuffEffect[]
  targetBuildingIds?: string[]
  linkedWorldBuildingIds?: string[]
}

export interface ShopItemRef {
  typeId: number
  id: number
  amount: number
  itemId?: string
  name?: LocalizedText
  rarity?: number
  iconUrl?: string
}

export interface ShopSuperscript {
  id: number
  label: LocalizedText
  secondLabel?: LocalizedText
  color?: string
}

export interface ShopGood {
  goodsId: number
  source: 'goods' | 'mall_goods' | 'mall_pay_goods'
  name: LocalizedText
  description?: LocalizedText
  rarity?: number
  order?: number
  iconUrl?: string
  items: ShopItemRef[]
  costs: ShopItemRef[]
  purchaseSdkId?: number
  sdkDiamondEquiv?: ShopItemRef[]
  costPurchaseDiamondNum?: number
  costDiamondOriginal?: number
  limitCount?: number
  limitText?: LocalizedText
  refreshType?: number
  refreshParam?: string
  specialTips?: string
  startTime?: string
  endTime?: string
  unlockDesc?: LocalizedText
  giftType?: number
  hostelTag?: LocalizedText
  hostelDesc?: LocalizedText
  heroId?: number
}

export interface ShopTab {
  shopId: number
  groupId: number
  name: LocalizedText
  order?: number
  moduleType?: number
  resourceBar: number[]
  refreshType?: number
  refreshParam?: string
  startTime?: string
  endTime?: string
  unlockDesc?: LocalizedText
  goods: ShopGood[]
}

export interface ShopGroupData {
  groupId: number
  name: LocalizedText
  order?: number
  isMall: boolean
  shopType?: number
  shops: ShopTab[]
}

export interface MonthlyCardData {
  id: number
  name: LocalizedText
  purchaseSdkId: number
  instantRewards: ShopItemRef[]
  dailyRewards: ShopItemRef[]
  durationDays: number
  maxStackDays: number
}

export interface RechargeTierData {
  purchaseSdkId: number
  name: LocalizedText
  diamondNum: number
  firstRechargeBonus: number
  rechargeBonus: number
  order: number
}

export interface LoginGiftpackDay {
  id: number
  groupId: number
  day: number
  rewards: ShopItemRef[]
}

export interface BattlePassRewardTier {
  level: number
  commonRewards: ShopItemRef[]
  advancedRewards: ShopItemRef[]
  isSpecial?: boolean
  isSoulessenceMark?: boolean
}

export interface BattlePassTask {
  id: number
  teamId: number
  type: 1 | 2 | 3
  description: LocalizedText
  param: number
  exp: number
}

export interface BattlePassSeason {
  id: number
  commonName: LocalizedText
  advancedName: LocalizedText
  luxuryName: LocalizedText
  luxuryDesc?: LocalizedText
  upgradeName?: LocalizedText
  startTime?: string
  endTime?: string
  advancedSdkId?: number
  luxurySdkId?: number
  upgradeSdkId?: number
  luxuryLevelReward?: number
  advancedRewards: ShopItemRef[]
  luxuryRewards: ShopItemRef[]
  importantRewards: ShopItemRef[]
  advancedRewardShow: ShopItemRef[]
  levelUpExp?: number
  shortTermLevelUpExp?: number
  weeklyExpLimit?: number
  buyLevelCost?: ShopItemRef[]
  tier1PriceConst?: number
  tier2PriceConst?: number
  selectableSoulessenceIds: number[]
  rewards: BattlePassRewardTier[]
  tasks: BattlePassTask[]
}

export interface ShopData {
  mallGroups: ShopGroupData[]
  exchangeGroups: ShopGroupData[]
  worldGroups: ShopGroupData[]
  monthlyCards: MonthlyCardData[]
  rechargeTiers: RechargeTierData[]
  loginGiftpacks: LoginGiftpackDay[]
  superscripts: ShopSuperscript[]
  battlePasses: BattlePassSeason[]
}

export type EventCategoryKey =
  | 'attendance'
  | 'cultivation'
  | 'challenge'
  | 'progression'
  | 'trial'
  | 'companion'
  | 'collection'
  | 'community'

export type EventRewardEntityModule =
  | 'items'
  | 'characters'
  | 'kibo'
  | 'eggs'
  | 'equipment'
  | 'soulessences'

export interface EventItemRef {
  typeId: number
  id: number
  amount: number
  itemId?: string
  entityModule?: EventRewardEntityModule
  name?: LocalizedText
  rarity?: number
  iconUrl?: string
}

export interface EventRewardTask {
  id: number
  groupId: number
  showType: number
  description: LocalizedText
  rewards: EventItemRef[]
  finishCondition?: string
  param?: number
}

export interface EventAttendanceDay {
  id: number
  eventId: number
  day: number
  special?: boolean
  description?: LocalizedText
  rewards: EventItemRef[]
}

export interface EventRepeatStage {
  id: number
  group: number
  type: number
  iconUrl?: string
  normalDungeonId: number
  normalName: LocalizedText
  normalDesc?: LocalizedText
  firstDrops: EventItemRef[]
  extraDrops: EventItemRef[]
  extraDropCount?: number
  isFreeChestNormal?: boolean
  isHardOpen?: boolean
  hardDungeonId?: number
  hardName?: LocalizedText
  hardDesc?: LocalizedText
  hardExtraDrops?: EventItemRef[]
  fightLimitNum?: number
  isRankOpen?: boolean
}

export interface EventCultivationTrial {
  trialId: number
  phase: number
  difficulty: number
  rankLevel: number
  name: LocalizedText
  dungeonId: number
  goals: number[]
  goalDescriptions: LocalizedText[]
  finalScores: number[]
}

export interface EventCultivationStarting {
  startingId: number
  name: LocalizedText
  difficulty: number
  description?: LocalizedText
  unlockDesc?: LocalizedText
  initialCharacterId?: number
  initialCharacterName?: LocalizedText
  bannerUrl?: string
}

export interface EventCultivationEnding {
  endingId: number
  name: LocalizedText
  description?: LocalizedText
  unlockDesc?: LocalizedText
  imageUrl?: string
}

export interface EventCultivationShopItem {
  id: number
  type: number
  goodsType: number
  name: LocalizedText
  description?: LocalizedText
  iconUrl?: string
  cost: number
}

export interface EventCultivationConfig {
  trainingDayNums: number[]
  actionCount: number
  expeditionCount: number
  defaultStamina: number
  maxStamina: number
  maxAttr: number
  maxArchiveCount: number
  defaultHeroId?: number
  trials: EventCultivationTrial[]
  startings: EventCultivationStarting[]
  endings: EventCultivationEnding[]
  shopItemCount: number
  shopItems: EventCultivationShopItem[]
}

export interface EventHeroTrialItem {
  heroId: number
  heroEntryId?: string
  heroName?: LocalizedText
  heroRarity?: number
  heroIconUrl?: string
  bannerUrl?: string
  trainTaskId?: number
}

export interface EventSubItemMilestone {
  id: number
  name: LocalizedText
  description?: LocalizedText
  unlockTime: number
  submitItems: EventItemRef[]
  rewards: EventItemRef[]
}

export interface EventKiboSurveyItem {
  id: number
  name: LocalizedText
  description?: LocalizedText
  unlockTime: number
  kiboIds: number[]
  rewardIds: number[]
}

export interface EventGuideCard {
  id: number
  name: LocalizedText
  description?: LocalizedText
  sort: number
  actId?: number
  bannerUrl?: string
  rewards: EventItemRef[]
}

export interface EventFollowChannel {
  id: number
  type: number
  name: LocalizedText
  iconUrl?: string
}

export interface EventEntry extends BaseWikiEntry {
  module: 'events'
  description?: LocalizedText
  eventType: number
  category: EventCategoryKey
  sort: number
  show: boolean
  isPermanent: boolean
  timelimit?: number
  fakeTime?: string
  loopType?: number
  loopInterval?: number
  loopTime?: number
  tabBgUrl?: string
  tabImgUrl?: string
  typeIconUrl?: string
  bannerUrl?: string
  ptShopId?: number
  ptCurrencyId?: number
  ptCurrencyItemId?: string
  ptCurrencyName?: LocalizedText
  ptCurrencyIconUrl?: string
  ptCurrencyMax?: number
  ptShopName?: LocalizedText
  taskName?: LocalizedText
  rewardShow: EventItemRef[]
  battlePassTaskIds: number[]
  tasks: EventRewardTask[]
  attendanceDays: EventAttendanceDay[]
  repeatStages: EventRepeatStage[]
  cultivation?: EventCultivationConfig
  heroTrials: EventHeroTrialItem[]
  subItemMilestones: EventSubItemMilestone[]
  kiboSurveys: EventKiboSurveyItem[]
  guideCards: EventGuideCard[]
  followChannels: EventFollowChannel[]
}

export type AnyWikiEntry =
  | CharacterEntry
  | KiboEntry
  | EggEntry
  | SoulessenceEntry
  | EquipmentEntry
  | ItemEntry
  | DungeonEntry
  | GachaEntry
  | HomesteadEntry
  | EventEntry
