import type { ReactNode } from 'react'
import type { useI18n } from '@/contexts/I18nContext'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { AnyWikiEntry } from '@/types/wiki'
import { CharacterAscensionTab } from '@/components/wiki/character-detail/CharacterAscensionTab'
import { CharacterBuildsTab } from '@/components/wiki/character-detail/CharacterBuildsTab'
import { CharacterOutfitsTab } from '@/components/wiki/character-detail/CharacterOutfitsTab'
import { CharacterProfileBondTab } from '@/components/wiki/character-detail/CharacterProfileBondTab'
import { CharacterResonanceTab } from '@/components/wiki/character-detail/CharacterResonanceTab'
import { CharacterSkillsTab } from '@/components/wiki/character-detail/CharacterSkillsTab'
import { EggHatchTab } from '@/components/wiki/EggDetailSections'
import {
  EquipmentProgressionTab,
  EquipmentSourcesTab,
  HomesteadForgeMechanicsTab,
  HomesteadForgeRecipesTab,
} from '@/components/wiki/EquipmentDetailSections'
import { GachaPoolTab, GachaRewardsTab } from '@/components/wiki/GachaDetailSections'
import {
  HomesteadGatheringDropsTab,
  HomesteadRecipesTab,
  HomesteadWorkersTab,
} from '@/components/wiki/HomesteadDetailSections'
import { KiboAppearanceTab } from '@/components/wiki/kibo-detail/KiboAppearanceTab'
import { KiboCodexTab } from '@/components/wiki/kibo-detail/KiboCodexTab'
import { KiboDnaStarsoulTab } from '@/components/wiki/kibo-detail/KiboDnaStarsoulTab'
import { KiboEvolutionTab } from '@/components/wiki/kibo-detail/KiboEvolutionTab'
import { KiboHomesteadTab } from '@/components/wiki/kibo-detail/KiboHomesteadTab'
import { KiboSkillsTab } from '@/components/wiki/kibo-detail/KiboSkillsTab'
import {
  SoulessenceReadingTab,
  SoulessenceSkillTab,
  SoulessenceStatsTab,
} from '@/components/wiki/SoulessenceDetailSections'
import { EntityLink } from '@/components/wiki/EntityLink'
import { formatDuration } from '@/components/wiki/kibo-detail/shared'
import { ElementBadge, ItemStackList, RarityPill, StatIcon, TagPill } from '@/components/wiki/WikiBadges'
import { EQUIPMENT_SYSTEM } from '@/data'
import { KIBO_BY_ID } from '@/data/indexes'
import {
  DungeonStagesSection,
  hasItemLore,
  hasItemSources,
  hasItemUsages,
  ItemLoreSection,
  ItemSourcesSection,
  ItemUsagesSection,
} from './EntryDetailSections'
import { resolveSoulessenceObtainWayLink } from './obtainWayLinks'
import { FORGE_RECIPES_BY_EQUIPMENT, STAGE_DROP_SOURCES_BY_REF } from './reverseIndexes'

export interface InfoboxRow {
  label: string
  value: ReactNode
}

export interface DetailTabSection {
  key: string
  label: string
  content: ReactNode
}

type I18nCtx = Pick<ReturnType<typeof useI18n>, 'locale' | 't' | 'localePath'>

export function buildDetailConfig(
  entry: AnyWikiEntry,
  { locale, t }: I18nCtx,
): { infoboxRows: InfoboxRow[]; tabs: DetailTabSection[] } {
  const tabs: DetailTabSection[] = []
  const infoboxRows: InfoboxRow[] = []

  if (entry.gameId !== undefined) {
    infoboxRows.push({ label: t.detail.gameId, value: <span className="mono">{entry.gameId}</span> })
  }

  if (entry.module === 'characters') {
    if (entry.rarity !== undefined) infoboxRows.push({ label: t.detail.rarity, value: <RarityPill rarity={entry.rarity} /> })
    if (entry.elements?.length) {
      infoboxRows.push({
        label: t.detail.elements,
        value: <div className="row" style={{ justifyContent: 'flex-end', gap: 4 }}>{entry.elements.map((el) => <ElementBadge key={el} element={el} />)}</div>,
      })
    }
    if (entry.profession) infoboxRows.push({ label: t.detail.profession, value: <TagPill label={t.professions[entry.profession]} tone="accent" /> })
    if (entry.weaponType) infoboxRows.push({ label: t.detail.weaponType, value: t.weaponTypes[entry.weaponType] })
    if (entry.faction) infoboxRows.push({ label: t.detail.faction, value: resolveLocalizedText(entry.faction, locale) })
    if (entry.swapType) infoboxRows.push({ label: t.detail.swapType, value: t.swapTypes[entry.swapType] })
    if (entry.gender) infoboxRows.push({ label: t.detail.gender, value: t.genders[entry.gender] })
    if (entry.profile?.race) infoboxRows.push({ label: t.detail.race, value: resolveLocalizedText(entry.profile.race, locale) })
    if (entry.profile?.birthday) infoboxRows.push({ label: t.detail.birthday, value: resolveLocalizedText(entry.profile.birthday, locale) })
    if (entry.companionKiboId) {
      infoboxRows.push({
        label: t.detail.companionKibo,
        value: KIBO_BY_ID.has(entry.companionKiboId) ? (
          <EntityLink kind="kibo" id={entry.companionKiboId} />
        ) : (
          entry.companionKiboId
        ),
      })
    }
    tabs.push({ key: 'skills', label: t.detail.skillsTab, content: <CharacterSkillsTab entry={entry} /> })
    if (entry.grades?.length) {
      tabs.push({ key: 'resonance', label: t.detail.resonanceTab, content: <CharacterResonanceTab entry={entry} /> })
    }
    if (entry.talentRanks?.length || entry.ascensions?.length) {
      tabs.push({ key: 'ascension', label: t.detail.ascensionTab, content: <CharacterAscensionTab entry={entry} /> })
    }
    if (entry.recommendedEquipment?.length || entry.recommendedSoulessences?.length || entry.recommendedKiboIds?.length) {
      tabs.push({ key: 'builds', label: t.detail.buildsTab, content: <CharacterBuildsTab entry={entry} /> })
    }
    if (entry.profile || entry.stories?.length || entry.plots?.length || entry.voiceLines?.length || entry.favorability?.length) {
      tabs.push({ key: 'profile-bond', label: t.detail.profileBondTab, content: <CharacterProfileBondTab entry={entry} /> })
    }
    if (entry.outfits?.length) {
      tabs.push({ key: 'outfits', label: t.detail.outfitsTab, content: <CharacterOutfitsTab entry={entry} /> })
    }
  } else if (entry.module === 'kibo') {
    if (entry.codexNumber !== undefined) {
      infoboxRows.push({
        label: t.detail.codexNumber,
        value: <span className="mono" style={{ fontWeight: 600 }}>#{String(entry.codexNumber).padStart(3, '0')}{entry.codexSuffix ?? ''}</span>,
      })
    }
    if (entry.elements?.length) {
      infoboxRows.push({
        label: t.detail.elements,
        value: <div className="row" style={{ justifyContent: 'flex-end', gap: 4 }}>{entry.elements.map((el) => <ElementBadge key={el} element={el} />)}</div>,
      })
    }
    if (entry.stage) infoboxRows.push({ label: t.detail.stage, value: <TagPill label={t.kiboStages[entry.stage]} tone="accent" /> })
    if (entry.tier !== undefined) infoboxRows.push({ label: t.detail.tier, value: `T${entry.tier}` })
    if (entry.races?.length) {
      infoboxRows.push({ label: t.detail.races, value: <div className="row" style={{ justifyContent: 'flex-end', gap: 4 }}>{entry.races.map((r) => <TagPill key={r} label={t.kiboRaces[r]} />)}</div> })
    }
    if (entry.tags?.length) {
      infoboxRows.push({ label: t.detail.tags, value: <div className="row" style={{ justifyContent: 'flex-end', gap: 4 }}>{entry.tags.map((tg) => <TagPill key={tg} label={t.kiboTags[tg]} />)}</div> })
    }
    if (entry.homesteadRoles?.length) {
      infoboxRows.push({ label: t.detail.homesteadRoles, value: <div className="row" style={{ justifyContent: 'flex-end', gap: 4 }}>{entry.homesteadRoles.map((r) => <TagPill key={r} label={t.homesteadRoles[r]} tone="accent" />)}</div> })
    }
    if (entry.catchable !== undefined) infoboxRows.push({ label: t.detail.catchable, value: entry.catchable ? t.detail.yes : t.detail.no })
    if (entry.isMutation !== undefined) infoboxRows.push({ label: t.detail.mutation, value: entry.isMutation ? t.detail.yes : t.detail.no })
    if (entry.bodySize !== undefined) infoboxRows.push({ label: t.detail.kiboBodySize, value: <span className="mono">{entry.bodySize.toLocaleString()}</span> })
    if (entry.recommendedStats?.length) {
      infoboxRows.push({
        label: t.detail.kiboRecommendedStats,
        value: <div className="row" style={{ justifyContent: 'flex-end', gap: 4 }}>{entry.recommendedStats.map((rs) => <TagPill key={rs.id} label={resolveLocalizedText(rs.name, locale)} tone="accent" />)}</div>,
      })
    }
    if (entry.growthStats?.length) {
      infoboxRows.push({
        label: t.detail.kiboGrowthStats,
        value: (
          <div className="row" style={{ justifyContent: 'flex-end', gap: 4 }}>
            {entry.growthStats.map((gs) => (
              <span key={gs.attrId} className="md-pill" style={{ fontSize: 12, lineHeight: '16px' }}>
                <StatIcon attrId={gs.attrId} size={13} />
                <span>{resolveLocalizedText(gs.name, locale)}</span>
                <span className="mono">{gs.value.toLocaleString()}</span>
              </span>
            ))}
          </div>
        ),
      })
    }
    if (entry.variant?.shinyName) {
      infoboxRows.push({ label: t.detail.kiboShinyName, value: resolveLocalizedText(entry.variant.shinyName, locale) })
    }
    if (entry.variant?.starColorName) {
      infoboxRows.push({ label: t.detail.kiboStarColorName, value: resolveLocalizedText(entry.variant.starColorName, locale) })
    }
    if (entry.duel?.tags?.length) {
      infoboxRows.push({
        label: t.detail.kiboDuelTags,
        value: <div className="row" style={{ justifyContent: 'flex-end', gap: 4 }}>{entry.duel.tags.map((tg) => <TagPill key={tg.id} label={resolveLocalizedText(tg.name, locale)} />)}</div>,
      })
    }
    if (entry.bodyType !== undefined) infoboxRows.push({ label: t.detail.kiboBodyType, value: <span className="mono">#{entry.bodyType}</span> })
    if (entry.battleTag) {
      infoboxRows.push({
        label: t.detail.kiboBattleTag,
        value: <TagPill label={resolveLocalizedText(entry.battleTag, locale)} />,
      })
    }
    if (entry.moveTypes?.length) {
      infoboxRows.push({
        label: t.detail.kiboMoveTypes,
        value: <div className="row" style={{ justifyContent: 'flex-end', gap: 4 }}>{entry.moveTypes.map((m) => <TagPill key={m} label={t.kiboMoveTypes[m]} />)}</div>,
      })
    }
    if (entry.isBattle !== undefined || entry.isRename !== undefined || entry.isRelease !== undefined) {
      infoboxRows.push({
        label: t.detail.kiboFlags,
        value: (
          <div className="row" style={{ justifyContent: 'flex-end', gap: 4 }}>
            {entry.isBattle && <TagPill label={t.detail.kiboBattleFlag} />}
            {entry.isRename && <TagPill label={t.detail.kiboRenameFlag} />}
            {entry.isRelease && <TagPill label={t.detail.kiboReleaseFlag} />}
            {entry.variant?.isSpecial && <TagPill label={t.detail.kiboSpecialForm} tone="accent" />}
          </div>
        ),
      })
    }
    if (entry.skills?.length || entry.duel?.skills?.length) {
      tabs.push({ key: 'skills', label: t.detail.skillsTab, content: <KiboSkillsTab entry={entry} /> })
    }
    if (entry.innateDnas?.length || entry.specialDnas?.length || entry.recommendedDnas?.length || entry.starsoulNodes?.length) {
      tabs.push({ key: 'dna-starsoul', label: t.detail.kiboDnaStarsoulTab, content: <KiboDnaStarsoulTab entry={entry} /> })
    }
    if (entry.codexResearch) {
      tabs.push({ key: 'codex', label: t.detail.kiboCodexTab, content: <KiboCodexTab entry={entry} /> })
    }
    tabs.push({ key: 'evolution', label: t.detail.evolutionTab, content: <KiboEvolutionTab entry={entry} /> })
    if (entry.homestead) tabs.push({ key: 'homestead', label: t.detail.homesteadTab, content: <KiboHomesteadTab entry={entry} /> })
    if (entry.skins?.length || entry.variant?.shinyIconUrl || entry.talkIconUrl || entry.pixelIconUrl || entry.duelCardIconUrl || entry.boxCardIconUrl) {
      tabs.push({ key: 'appearance', label: t.detail.kiboAppearanceTab, content: <KiboAppearanceTab entry={entry} /> })
    }
  } else if (entry.module === 'eggs') {
    if (entry.rarity !== undefined) infoboxRows.push({ label: t.detail.rarity, value: <RarityPill rarity={entry.rarity} /> })
    if (entry.element) infoboxRows.push({ label: t.detail.elements, value: <ElementBadge element={entry.element} /> })
    if (entry.hatchSeconds !== undefined) {
      infoboxRows.push({ label: t.detail.kiboHatchTime, value: <span className="mono">{formatDuration(entry.hatchSeconds, t)}</span> })
    }
    if (entry.satietyScore !== undefined) {
      infoboxRows.push({ label: t.detail.eggSatietyScore, value: <span className="mono">{entry.satietyScore}</span> })
    }
    if (entry.exchange?.length) {
      infoboxRows.push({ label: t.detail.eggExchangeReward, value: <ItemStackList items={entry.exchange} /> })
    }
    tabs.push({ key: 'hatch', label: t.detail.eggHatchTab, content: <EggHatchTab entry={entry} /> })
  } else if (entry.module === 'equipment') {
    if (entry.rarity !== undefined) infoboxRows.push({ label: t.detail.rarity, value: <RarityPill rarity={entry.rarity} /> })
    if (entry.quality) infoboxRows.push({ label: t.detail.quality, value: t.equipmentQualities[entry.quality] })
    if (entry.slot) infoboxRows.push({ label: t.detail.slot, value: <TagPill label={t.equipmentSlots[entry.slot]} tone="accent" /> })
    if (entry.element) infoboxRows.push({ label: t.detail.elements, value: <ElementBadge element={entry.element} /> })
    if (entry.setName) infoboxRows.push({ label: t.detail.set, value: resolveLocalizedText(entry.setName, locale) })
    if (entry.maxLevel !== undefined) infoboxRows.push({ label: t.detail.maxLevel, value: <span className="mono">+{entry.maxLevel}</span> })
    if (entry.smeltPoint !== undefined) infoboxRows.push({ label: t.detail.smeltPoint, value: <span className="mono">{entry.smeltPoint}</span> })
    tabs.push({ key: 'progression', label: t.detail.equipmentUpgradeTab, content: <EquipmentProgressionTab entry={entry} /> })
    if (
      (STAGE_DROP_SOURCES_BY_REF.get(entry.id)?.length ?? 0) > 0 ||
      (FORGE_RECIPES_BY_EQUIPMENT.get(entry.id)?.length ?? 0) > 0
    ) {
      tabs.push({ key: 'sources', label: t.detail.equipmentSourcesTab, content: <EquipmentSourcesTab entry={entry} /> })
    }
  } else if (entry.module === 'items') {
    if (entry.rarity !== undefined) infoboxRows.push({ label: t.detail.rarity, value: <RarityPill rarity={entry.rarity} /> })
    if (entry.category) infoboxRows.push({ label: t.detail.category, value: <TagPill label={t.itemCategories[entry.category]} tone="accent" /> })
    if (entry.typeName) infoboxRows.push({ label: t.detail.itemSubType, value: resolveLocalizedText(entry.typeName, locale) })
    if (entry.bagTypeName) infoboxRows.push({ label: t.detail.itemBagType, value: resolveLocalizedText(entry.bagTypeName, locale) })
    if (entry.useTypeName) infoboxRows.push({ label: t.detail.itemUseAction, value: resolveLocalizedText(entry.useTypeName, locale) })
    if (entry.sourceTable) infoboxRows.push({ label: t.detail.sourceTable, value: t.itemSourceTables[entry.sourceTable] })
    if (entry.grade !== undefined) infoboxRows.push({ label: t.detail.grade, value: entry.grade })
    if (entry.stackNum !== undefined) infoboxRows.push({ label: t.detail.stackNum, value: <span className="mono">{entry.stackNum.toLocaleString()}</span> })
    if (entry.maxNum !== undefined) infoboxRows.push({ label: t.detail.maxNum, value: <span className="mono">{entry.maxNum.toLocaleString()}</span> })
    if (entry.holdLimit !== undefined) infoboxRows.push({ label: t.detail.itemHoldLimit, value: <span className="mono">{entry.holdLimit.toLocaleString()}</span> })
    if (entry.isQuickBar) infoboxRows.push({ label: t.detail.itemQuickBar, value: t.detail.yes })
    if (hasItemSources(entry)) {
      tabs.push({ key: 'sources', label: t.detail.obtainWay, content: <ItemSourcesSection entry={entry} /> })
    }
    if (hasItemUsages(entry)) {
      tabs.push({ key: 'usages', label: t.detail.itemUsageTab, content: <ItemUsagesSection entry={entry} /> })
    }
    if (hasItemLore(entry)) {
      tabs.push({ key: 'lore', label: t.detail.itemLoreTab, content: <ItemLoreSection entry={entry} /> })
    }
  } else if (entry.module === 'soulessences') {
    if (entry.rarity !== undefined) infoboxRows.push({ label: t.detail.rarity, value: <RarityPill rarity={entry.rarity} /> })
    infoboxRows.push({
      label: t.detail.soulessenceProfessionRestriction,
      value: <TagPill label={entry.profession ? t.professions[entry.profession] : t.detail.soulessenceProfessionAll} tone={entry.profession ? 'accent' : 'neutral'} />,
    })
    const maxAscLevel = entry.ascensions?.[entry.ascensions.length - 1]?.levelLimit
    if (maxAscLevel !== undefined) infoboxRows.push({ label: t.detail.maxLevel, value: <span className="mono">Lv.{maxAscLevel}</span> })
    if (entry.obtainWay) {
      const link = resolveSoulessenceObtainWayLink(entry.obtainWay, locale)
      infoboxRows.push({
        label: t.detail.obtainWay,
        value: link ? (
          <EntityLink kind={link.kind} id={link.id} label={link.label} suffix={link.suffix} />
        ) : (
          resolveLocalizedText(entry.obtainWay, locale)
        ),
      })
    }
    if (entry.fodderExp !== undefined) infoboxRows.push({ label: t.detail.soulessenceFodderExp, value: <span className="mono">{entry.fodderExp.toLocaleString()}</span> })
    if (entry.decomposed?.length) infoboxRows.push({ label: t.detail.soulessenceDecomposed, value: <ItemStackList items={entry.decomposed} /> })
    if (entry.inHandbook !== undefined) infoboxRows.push({ label: t.detail.soulessenceHandbook, value: entry.inHandbook ? t.detail.yes : t.detail.no })
    tabs.push({ key: 'skill', label: t.detail.soulessenceSkillTab, content: <SoulessenceSkillTab entry={entry} /> })
    tabs.push({ key: 'stats', label: t.detail.soulessenceStatsTab, content: <SoulessenceStatsTab entry={entry} /> })
    if (entry.reading) tabs.push({ key: 'reading', label: t.detail.soulessenceReadingTab, content: <SoulessenceReadingTab entry={entry} /> })
  } else if (entry.module === 'dungeons') {
    infoboxRows.push({ label: t.detail.dungeonCategory, value: <TagPill label={t.dungeonCategories[entry.category]} tone="accent" /> })
    if (entry.groupName) infoboxRows.push({ label: t.detail.dungeonGroup, value: resolveLocalizedText(entry.groupName, locale) })
    if (entry.recommendedElements?.length) {
      infoboxRows.push({
        label: t.detail.recommendedElements,
        value: <div className="row" style={{ justifyContent: 'flex-end', gap: 4 }}>{entry.recommendedElements.map((el) => <ElementBadge key={el} element={el} />)}</div>,
      })
    }
    if (entry.minLevel !== undefined) {
      const levelText = entry.maxLevel !== undefined && entry.maxLevel !== entry.minLevel ? `Lv.${entry.minLevel}–${entry.maxLevel}` : `Lv.${entry.minLevel}`
      infoboxRows.push({ label: t.detail.levelRange, value: <span className="mono">{levelText}</span> })
    }
    if (entry.staminaCost) infoboxRows.push({ label: t.detail.staminaCost, value: <ItemStackList items={[entry.staminaCost]} /> })
    if (entry.schedules?.length) {
      const sc = entry.schedules[0]
      infoboxRows.push({ label: t.detail.scheduleWindow, value: <span className="mono" style={{ fontSize: 12 }}>{sc.startTime} ~ {sc.endTime}</span> })
    }
    if (entry.stages.length > 1) infoboxRows.push({ label: t.detail.stageCount, value: formatMessage(t.detail.stageCountUnit, { count: entry.stages.length }) })
    tabs.push({ key: 'stages', label: t.detail.stagesTab, content: <DungeonStagesSection entry={entry} /> })
  } else if (entry.module === 'gacha') {
    infoboxRows.push({ label: t.detail.gachaCategory, value: <TagPill label={t.gachaCategories[entry.category]} tone="accent" /> })
    if (entry.costItemId) infoboxRows.push({ label: t.detail.gachaCostItem, value: <ItemStackList items={[{ itemId: entry.costItemId, amount: 1 }]} /> })
    if (entry.pullLimit !== undefined) infoboxRows.push({ label: t.detail.gachaPullLimit, value: formatMessage(t.detail.gachaPullLimitValue, { count: entry.pullLimit }) })
    if (entry.onlyTenPull) infoboxRows.push({ label: t.detail.gachaOnlyTenPull, value: t.detail.yes })
    if (entry.tenPullDiscount !== undefined) infoboxRows.push({ label: t.detail.gachaTenPullDiscount, value: formatMessage(t.detail.gachaTenPullDiscountValue, { discount: entry.tenPullDiscount }) })
    if (entry.specialRule === 'FIRST_FREE') infoboxRows.push({ label: t.detail.gachaFirstFree, value: t.detail.yes })
    tabs.push({ key: 'pool', label: t.detail.gachaPoolTab, content: <GachaPoolTab entry={entry} /> })
    if (entry.selfChooseTargets?.length || entry.selfChooseUpTargets?.length || entry.stepRewards?.length || entry.upRewards?.length) {
      tabs.push({ key: 'rewards', label: t.detail.gachaRewardsTab, content: <GachaRewardsTab entry={entry} /> })
    }
  } else if (entry.module === 'homestead') {
    infoboxRows.push({
      label: t.detail.homesteadBuildingType,
      value: <TagPill label={t.homesteadBuildingTypes[entry.buildingType]} tone="accent" />,
    })
    const gatheringLocation = resolveLocalizedText(entry.gatheringLocation, locale)
    if (gatheringLocation) {
      infoboxRows.push({
        label: t.detail.homesteadGatheringLocation,
        value: (
          <EntityLink
            kind="map"
            id={gatheringLocation}
            compact
          />
        ),
      })
    }
    const gatheringSiteType = resolveLocalizedText(entry.gatheringSiteType, locale)
    if (gatheringSiteType) {
      infoboxRows.push({
        label: t.detail.homesteadGatheringSiteType,
        value: <TagPill label={gatheringSiteType} />,
      })
    }
    if (entry.targetBuildingIds?.length) {
      infoboxRows.push({
        label: t.detail.homesteadTargetBuilding,
        value: (
          <div className="row" style={{ justifyContent: 'flex-end', gap: 4 }}>
            {entry.targetBuildingIds.map((tid) => (
              <EntityLink key={tid} kind="homestead" id={tid} compact />
            ))}
          </div>
        ),
      })
    }
    if (entry.tierLabel) {
      infoboxRows.push({
        label: t.detail.homesteadTier,
        value: (
          <TagPill
            label={t.detail[entry.tierLabel === 'advanced' ? 'homesteadTierAdvanced' : 'homesteadTierBasic']}
          />
        ),
      })
    }
    if (entry.tierCounterpartId) {
      infoboxRows.push({
        label:
          entry.tierLabel === 'basic'
            ? t.detail.homesteadUpgradesTo
            : t.detail.homesteadUpgradesFrom,
        value: <EntityLink kind="homestead" id={entry.tierCounterpartId} />,
      })
    }
    if (entry.queueNum > 0) {
      infoboxRows.push({
        label: t.detail.homesteadQueueNum,
        value: <span className="mono">{entry.queueNum}</span>,
      })
    }
    if (entry.laborRoles.length > 0) {
      infoboxRows.push({
        label: t.detail.homesteadRoles,
        value: (
          <div className="row" style={{ justifyContent: 'flex-end', gap: 4 }}>
            {entry.laborRoles.map((role) => (
              <span key={role} className="md-pill accent">
                {entry.laborRoleIcons?.[role] && (
                  <img
                    src={entry.laborRoleIcons[role]}
                    alt=""
                    loading="lazy"
                    style={{ width: 13, height: 13, objectFit: 'contain' }}
                  />
                )}
                <span>{t.homesteadRoles[role]}</span>
              </span>
            ))}
          </div>
        ),
      })
    }
    if (entry.petSizes.length > 0) {
      infoboxRows.push({
        label: t.detail.homesteadSupportedSizes,
        value: (
          <div className="row" style={{ justifyContent: 'flex-end', gap: 4 }}>
            {entry.petSizes.map((sz) => (
              <TagPill key={sz} label={t.homesteadSizes[sz]} />
            ))}
          </div>
        ),
      })
    }
    if (entry.buildExp !== undefined) {
      infoboxRows.push({
        label: t.detail.homesteadBuildExp,
        value: <span className="mono">{entry.buildExp.toLocaleString()}</span>,
      })
    }
    const forgeRecipeCount = EQUIPMENT_SYSTEM.forgeRecipes.filter((r) => r.buildingId === entry.id).length
    if (entry.recipes.length > 0) {
      infoboxRows.push({
        label: t.detail.homesteadRecipeTotal,
        value: <span className="mono">{entry.recipes.length}</span>,
      })
      tabs.push({
        key: 'recipes',
        label: t.detail.homesteadRecipesTab,
        content: <HomesteadRecipesTab entry={entry} />,
      })
    } else if (forgeRecipeCount > 0) {
      infoboxRows.push({
        label: t.detail.homesteadRecipeTotal,
        value: <span className="mono">{forgeRecipeCount}</span>,
      })
      tabs.push({
        key: 'recipes',
        label: t.detail.homesteadRecipesTab,
        content: <HomesteadForgeRecipesTab buildingId={entry.id} />,
      })
    }
    if (forgeRecipeCount > 0) {
      tabs.push({
        key: 'mechanics',
        label: t.detail.equipmentForgeMechanics,
        content: <HomesteadForgeMechanicsTab />,
      })
    }
    if (entry.gatheringDrops?.length) {
      infoboxRows.push({
        label: t.detail.homesteadGatheringDropTotal,
        value: <span className="mono">{entry.gatheringDrops.length}</span>,
      })
      tabs.push({
        key: 'drops',
        label: t.detail.homesteadGatheringDropsTab,
        content: <HomesteadGatheringDropsTab entry={entry} />,
      })
    }
    if (entry.linkedWorldBuildingIds?.length) {
      infoboxRows.push({
        label: t.detail.homesteadLinkedWorldBuildings,
        value: <span className="mono">{entry.linkedWorldBuildingIds.length}</span>,
      })
    }
    if (entry.laborRoles.length > 0 && entry.buildingType !== 'worldGathering') {
      tabs.push({
        key: 'workers',
        label: t.detail.homesteadWorkersTab,
        content: <HomesteadWorkersTab entry={entry} />,
      })
    }
  }

  return { infoboxRows, tabs }
}
