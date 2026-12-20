import { ArrowLeft, ChevronRight, Layers } from 'lucide-react'
import { Button, ButtonGroup, ButtonGroupItem, Divider, Tab, Tabs } from 'material/react'
import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { DUNGEONS_LIST, EQUIPMENT_LIST, GACHA_LIST, ITEMS_LIST, KIBO_LIST } from '@/data'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type {
  AnyWikiEntry,
  DungeonDrop,
  DungeonEntry,
  EquipmentEntry,
  GachaEntry,
  ItemCount,
  ItemEntry,
  WikiModuleKey,
} from '@/types/wiki'
import {
  CharacterBuildsTab,
  CharacterOutfitsTab,
  CharacterProfileBondTab,
  CharacterProgressionTab,
  CharacterSkillsTab,
} from './CharacterDetailSections'
import { GachaOverviewTab, GachaPoolTab, GachaRewardsTab } from './GachaDetailSections'
import {
  KiboAppearanceTab,
  KiboCodexTab,
  KiboDnaStarsoulTab,
  KiboEvolutionTab,
  KiboHomesteadTab,
  KiboSkillsTab,
} from './KiboDetailSections'
import { ModuleIcon } from './ModuleIcon'
import {
  SoulessenceReadingTab,
  SoulessenceSkillTab,
  SoulessenceStatsTab,
} from './SoulessenceDetailSections'
import { ElementBadge, ItemPill, ItemStackList, RarityPill, RarityThumb, StatIcon, TagPill } from './WikiBadges'

const KIBO_BY_ID = new Map(KIBO_LIST.map((item) => [item.id, item]))
const ITEM_BY_ID = new Map(ITEMS_LIST.map((item) => [item.id, item]))
const EQUIPMENT_BY_ID = new Map(EQUIPMENT_LIST.map((eq) => [eq.id, eq]))

interface ReverseDropSource {
  dungeon: DungeonEntry
  stageCodes: string[]
}

const DROP_SOURCES_BY_REF: Map<string, ReverseDropSource[]> = (() => {
  const map = new Map<string, Map<string, ReverseDropSource>>()
  for (const dungeon of DUNGEONS_LIST) {
    for (const stage of dungeon.stages) {
      const stageLabel =
        stage.code ?? (stage.difficulty ? `Lv.${stage.recommendedLevel ?? stage.difficulty}` : '')
      for (const drop of stage.drops) {
        if (drop.refId === 'currency-10') continue
        let byDungeon = map.get(drop.refId)
        if (!byDungeon) {
          byDungeon = new Map()
          map.set(drop.refId, byDungeon)
        }
        let rec = byDungeon.get(dungeon.id)
        if (!rec) {
          rec = { dungeon, stageCodes: [] }
          byDungeon.set(dungeon.id, rec)
        }
        if (stageLabel && !rec.stageCodes.includes(stageLabel)) rec.stageCodes.push(stageLabel)
      }
    }
  }
  const result = new Map<string, ReverseDropSource[]>()
  for (const [refId, byDungeon] of map.entries()) result.set(refId, [...byDungeon.values()])
  return result
})()

const GACHA_SOURCES_BY_TARGET: Map<string, GachaEntry[]> = (() => {
  const map = new Map<string, GachaEntry[]>()
  for (const gacha of GACHA_LIST) {
    for (const target of gacha.featuredTargets) {
      const list = map.get(target.id) ?? []
      if (!list.some((item) => item.id === gacha.id)) list.push(gacha)
      map.set(target.id, list)
    }
  }
  for (const list of map.values()) {
    list.sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || (a.gameId ?? 0) - (b.gameId ?? 0))
  }
  return map
})()

interface DetailPageShellProps {
  module: WikiModuleKey
  entry?: AnyWikiEntry
  slug?: string
  tab?: string
}

interface InfoboxRow {
  label: string
  value: ReactNode
}

interface DetailTabSection {
  key: string
  label: string
  content: ReactNode
}

function EquipmentProgressionSection({ entry }: { entry: EquipmentEntry }) {
  const { locale, t } = useI18n()
  const levels = entry.upgradeLevels ?? []

  return (
    <div className="stack">
      {entry.obtainWay && (
        <div className="surface-sub stack-sm" style={{ gap: 4 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.obtainWay}</div>
          <p style={{ fontSize: 14 }}>{resolveLocalizedText(entry.obtainWay, locale)}</p>
        </div>
      )}

      {levels.length > 0 ? (
        <div className="table-wrap">
          <table className="md-table">
            <thead>
              <tr>
                <th>{t.detail.level}</th>
                <th>{t.detail.substats}</th>
                <th>{t.detail.smeltPoint}</th>
                <th>{t.detail.cost}</th>
              </tr>
            </thead>
            <tbody>
              {levels.map((lvl) => (
                <tr key={lvl.level}>
                  <td className="mono" style={{ fontWeight: 600 }}>+{lvl.level}</td>
                  <td className="mono">{lvl.entries}</td>
                  <td className="mono">{lvl.smeltPoint}</td>
                  <td>{lvl.cost && lvl.cost.length > 0 ? <ItemStackList items={lvl.cost} /> : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="muted">{t.detail.noExtraData}</p>
      )}
      <DropSourcesBlock refId={entry.id} />
    </div>
  )
}

function DungeonDropList({ drops }: { drops: DungeonDrop[] }) {
  return (
    <div className="row" style={{ gap: 6 }}>
      {drops.map((drop) => {
        const linked = drop.kind === 'item' ? ITEM_BY_ID.get(drop.refId) : EQUIPMENT_BY_ID.get(drop.refId)
        const count: ItemCount | undefined =
          drop.minAmount !== undefined && drop.maxAmount !== undefined
            ? [drop.minAmount, drop.maxAmount]
            : drop.amount
        return (
          <ItemPill
            key={`${drop.kind}:${drop.refId}`}
            item={linked}
            fallbackLabel={drop.refId}
            count={count}
            tone={drop.isMain ? 'accent' : 'neutral'}
          />
        )
      })}
    </div>
  )
}

function GachaSourcesBlock({ targetId }: { targetId: string }) {
  const { locale, t, localePath } = useI18n()
  const sources = GACHA_SOURCES_BY_TARGET.get(targetId)
  if (!sources || sources.length === 0) return null

  return (
    <div className="surface-sub stack-sm">
      <div>
        <div className="muted" style={{ fontSize: 12, lineHeight: '16px', fontWeight: 500 }}>{t.detail.gachaSources}</div>
        <div className="muted" style={{ fontSize: 12, lineHeight: '16px' }}>{t.detail.gachaSourcesHint}</div>
      </div>
      <div className="row">
        {sources.map((gacha) => {
          const typeLabel = resolveLocalizedText(gacha.typeName, locale)
          const bannerName = resolveLocalizedText(gacha.name, locale)
          const displayLabel = typeLabel && typeLabel !== bannerName ? `${typeLabel} · ${bannerName}` : bannerName
          return (
            <Link key={gacha.id} to={localePath(`gacha/${gacha.slug}`)} className="md-pill accent">
              {gacha.iconUrl && (
                <img src={gacha.iconUrl} alt={bannerName} loading="lazy" style={{ width: 18, height: 18, borderRadius: 4, objectFit: 'cover', objectPosition: 'top' }} />
              )}
              <span>{displayLabel} · {t.detail.gachaUpBadge}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

function DropSourcesBlock({ refId }: { refId: string }) {
  const { locale, t, localePath } = useI18n()
  const sources = DROP_SOURCES_BY_REF.get(refId)
  if (!sources || sources.length === 0) return null

  return (
    <div className="surface-sub stack-sm">
      <div>
        <div className="muted" style={{ fontSize: 12, lineHeight: '16px', fontWeight: 500 }}>{t.detail.dropSources}</div>
        <div className="muted" style={{ fontSize: 12, lineHeight: '16px' }}>{t.detail.dropSourcesHint}</div>
      </div>
      <div className="row">
        {sources.map(({ dungeon, stageCodes }) => {
          const name = resolveLocalizedText(dungeon.name, locale)
          const codes =
            stageCodes.length > 0
              ? ` (${stageCodes.slice(0, 4).join(' / ')}${stageCodes.length > 4 ? ` +${stageCodes.length - 4}` : ''})`
              : ''
          return (
            <Link key={dungeon.id} to={localePath(`dungeons/${dungeon.slug}`)} className="md-pill">
              {dungeon.iconUrl && <img src={dungeon.iconUrl} alt={name} loading="lazy" style={{ width: 18, height: 18, objectFit: 'contain' }} />}
              <strong>{name}</strong>
              <span className="muted">{t.dungeonCategories[dungeon.category]}{codes}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

function DungeonStagesSection({ entry }: { entry: DungeonEntry }) {
  const { locale, t } = useI18n()
  if (entry.stages.length === 0) return <p className="muted">{t.detail.noExtraData}</p>

  return (
    <div className="stack">
      {entry.stages.map((stage) => {
        const stageName = stage.name ? resolveLocalizedText(stage.name, locale) : undefined
        const targetText = stage.target ? resolveLocalizedText(stage.target, locale) : undefined
        const headerLabel = stage.code
          ? stageName
            ? `${stage.code} · ${stageName}`
            : `${resolveLocalizedText(entry.name, locale)} ${stage.code}`
          : (stageName ?? stage.id)

        return (
          <div key={stage.id} className="surface-sub stack-sm">
            <div className="row-between">
              <div className="row">
                <h3 style={{ fontSize: 14 }}>{headerLabel}</h3>
                {stage.isSurprise && <TagPill label={t.detail.surpriseStage} tone="accent" />}
              </div>
              <div className="row">
                {stage.recommendedLevel !== undefined && (
                  <span className="mono" style={{ fontSize: 12, fontWeight: 600 }}>Lv.{stage.recommendedLevel}</span>
                )}
                {stage.staminaCost && <ItemStackList items={[stage.staminaCost]} />}
              </div>
            </div>

            {targetText && <p className="muted" style={{ fontSize: 12 }}>{t.detail.objective}: {targetText}</p>}

            {stage.drops.length > 0 && (
              <div className="stack-sm" style={{ gap: 4 }}>
                <div className="nav-group-label" style={{ padding: 0 }}>{t.detail.clearDrops}</div>
                <DungeonDropList drops={stage.drops} />
              </div>
            )}

            {stage.starRewards && stage.starRewards.length > 0 && (
              <>
                <Divider />
                <div className="stack-sm" style={{ gap: 6 }}>
                  <div className="nav-group-label" style={{ padding: 0 }}>{t.detail.firstClearStars}</div>
                  <div className="row">
                    {stage.starRewards.map((rewards, idx) => (
                      <div key={`${stage.id}-star-${idx + 1}`} className="surface row" style={{ padding: '6px 10px' }}>
                        <span className="mono" style={{ fontSize: 12, fontWeight: 700, color: 'var(--mtrl-sys-color-warning)' }}>
                          {idx + 1}★
                        </span>
                        <DungeonDropList drops={rewards} />
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        )
      })}
    </div>
  )
}

function ItemLoreSection({ entry }: { entry: ItemEntry }) {
  const { locale, t } = useI18n()
  const hasDropSources = (DROP_SOURCES_BY_REF.get(entry.id)?.length ?? 0) > 0
  if (!entry.specialDesc && !entry.obtainWay && !hasDropSources) {
    return <p className="muted">{t.detail.noExtraData}</p>
  }

  return (
    <div className="stack">
      {entry.specialDesc && (
        <div className="surface-sub stack-sm" style={{ gap: 4 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.specialDesc}</div>
          <p className="pre-line" style={{ fontSize: 14 }}>{resolveLocalizedText(entry.specialDesc, locale)}</p>
        </div>
      )}
      {entry.obtainWay && (
        <div className="surface-sub stack-sm" style={{ gap: 4 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.obtainWay}</div>
          <p className="pre-line" style={{ fontSize: 14 }}>{resolveLocalizedText(entry.obtainWay, locale)}</p>
        </div>
      )}
      <DropSourcesBlock refId={entry.id} />
    </div>
  )
}

function DetailPageContent({ module, entry, tab }: { module: WikiModuleKey; entry: AnyWikiEntry; tab?: string }) {
  const { locale, t, localePath } = useI18n()
  const navigate = useNavigate()
  const moduleText = t.modules[module]
  const title = resolveLocalizedText(entry.name, locale)
  const summary = resolveLocalizedText(entry.summary, locale)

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
      const kibo = KIBO_BY_ID.get(entry.companionKiboId)
      infoboxRows.push({
        label: t.detail.companionKibo,
        value: kibo ? (
          <Link to={localePath(`kibo/${kibo.slug}`)} className="primary-text" style={{ fontWeight: 600 }}>
            {resolveLocalizedText(kibo.name, locale)}
          </Link>
        ) : (
          entry.companionKiboId
        ),
      })
    }
    tabs.push({ key: 'skills', label: t.detail.skillsTab, content: <CharacterSkillsTab entry={entry} /> })
    if (entry.grades?.length || entry.ascensions?.length || entry.talentRanks?.length) {
      tabs.push({ key: 'progression', label: t.detail.resonanceAscensionTab, content: <CharacterProgressionTab entry={entry} /> })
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
    if (entry.puzzleType !== undefined) {
      infoboxRows.push({
        label: t.detail.kiboPuzzleType,
        value: (
          <div className="row" style={{ justifyContent: 'flex-end', gap: 6 }}>
            {entry.puzzleIconUrl && (
              <img src={entry.puzzleIconUrl} alt="" loading="lazy" style={{ width: 18, height: 18, objectFit: 'contain' }} />
            )}
            <span className="mono">#{entry.puzzleType}</span>
          </div>
        ),
      })
    }
    if (entry.bodyType !== undefined) infoboxRows.push({ label: t.detail.kiboBodyType, value: <span className="mono">#{entry.bodyType}</span> })
    if (entry.battleTag !== undefined) infoboxRows.push({ label: t.detail.kiboBattleTag, value: <span className="mono">#{entry.battleTag}</span> })
    if (entry.moveTypes?.length) infoboxRows.push({ label: t.detail.kiboMoveTypes, value: <span className="mono">{entry.moveTypes.join(' / ')}</span> })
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
  } else if (entry.module === 'equipment') {
    if (entry.rarity !== undefined) infoboxRows.push({ label: t.detail.rarity, value: <RarityPill rarity={entry.rarity} /> })
    if (entry.quality) infoboxRows.push({ label: t.detail.quality, value: t.equipmentQualities[entry.quality] })
    if (entry.slot) infoboxRows.push({ label: t.detail.slot, value: <TagPill label={t.equipmentSlots[entry.slot]} tone="accent" /> })
    if (entry.element) infoboxRows.push({ label: t.detail.elements, value: <ElementBadge element={entry.element} /> })
    if (entry.setName) infoboxRows.push({ label: t.detail.set, value: resolveLocalizedText(entry.setName, locale) })
    if (entry.maxLevel !== undefined) infoboxRows.push({ label: t.detail.maxLevel, value: <span className="mono">+{entry.maxLevel}</span> })
    if (entry.smeltPoint !== undefined) infoboxRows.push({ label: t.detail.smeltPoint, value: <span className="mono">{entry.smeltPoint}</span> })
    tabs.push({ key: 'progression', label: t.detail.progressionTab, content: <EquipmentProgressionSection entry={entry} /> })
  } else if (entry.module === 'items') {
    if (entry.rarity !== undefined) infoboxRows.push({ label: t.detail.rarity, value: <RarityPill rarity={entry.rarity} /> })
    if (entry.category) infoboxRows.push({ label: t.detail.category, value: <TagPill label={t.itemCategories[entry.category]} tone="accent" /> })
    if (entry.sourceTable) infoboxRows.push({ label: t.detail.sourceTable, value: t.itemSourceTables[entry.sourceTable] })
    if (entry.grade !== undefined) infoboxRows.push({ label: t.detail.grade, value: entry.grade })
    if (entry.stackNum !== undefined) infoboxRows.push({ label: t.detail.stackNum, value: <span className="mono">{entry.stackNum.toLocaleString()}</span> })
    if (entry.maxNum !== undefined) infoboxRows.push({ label: t.detail.maxNum, value: <span className="mono">{entry.maxNum.toLocaleString()}</span> })
    tabs.push({ key: 'lore', label: t.detail.loreTab, content: <ItemLoreSection entry={entry} /> })
  } else if (entry.module === 'soulessences') {
    if (entry.rarity !== undefined) infoboxRows.push({ label: t.detail.rarity, value: <RarityPill rarity={entry.rarity} /> })
    infoboxRows.push({
      label: t.detail.soulessenceProfessionRestriction,
      value: <TagPill label={entry.profession ? t.professions[entry.profession] : t.detail.soulessenceProfessionAll} tone={entry.profession ? 'accent' : 'neutral'} />,
    })
    const maxAscLevel = entry.ascensions?.[entry.ascensions.length - 1]?.levelLimit
    if (maxAscLevel !== undefined) infoboxRows.push({ label: t.detail.maxLevel, value: <span className="mono">Lv.{maxAscLevel}</span> })
    if (entry.obtainWay) infoboxRows.push({ label: t.detail.obtainWay, value: resolveLocalizedText(entry.obtainWay, locale) })
    if (entry.fodderExp !== undefined) infoboxRows.push({ label: t.detail.soulessenceFodderExp, value: <span className="mono">{entry.fodderExp.toLocaleString()}</span> })
    if (entry.decomposed?.length) infoboxRows.push({ label: t.detail.soulessenceDecomposed, value: <ItemStackList items={entry.decomposed} /> })
    if (entry.inHandbook !== undefined) infoboxRows.push({ label: t.detail.soulessenceHandbook, value: entry.inHandbook ? t.detail.yes : t.detail.no })
    tabs.push({ key: 'skill', label: t.detail.soulessenceSkillTab, content: <SoulessenceSkillTab entry={entry} /> })
    tabs.push({ key: 'stats', label: t.detail.soulessenceStatsTab, content: <SoulessenceStatsTab entry={entry} /> })
    if (entry.reading) tabs.push({ key: 'reading', label: t.detail.soulessenceReadingTab, content: <SoulessenceReadingTab entry={entry} /> })
  } else if (entry.module === 'dungeons') {
    infoboxRows.push({ label: t.detail.dungeonCategory, value: <TagPill label={t.dungeonCategories[entry.category]} tone="accent" /> })
    if (entry.minLevel !== undefined) {
      const levelText = entry.maxLevel !== undefined && entry.maxLevel !== entry.minLevel ? `Lv.${entry.minLevel}–${entry.maxLevel}` : `Lv.${entry.minLevel}`
      infoboxRows.push({ label: t.detail.levelRange, value: <span className="mono">{levelText}</span> })
    }
    if (entry.staminaCost) infoboxRows.push({ label: t.detail.staminaCost, value: <ItemStackList items={[entry.staminaCost]} /> })
    infoboxRows.push({ label: t.detail.stageCount, value: formatMessage(t.detail.stageCountUnit, { count: entry.stages.length }) })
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
  }

  const [portraitIdx, setPortraitIdx] = useState(0)
  const characterPortraits = entry.module === 'characters' ? (entry.portraits ?? []) : []
  const kiboPortraits =
    entry.module === 'kibo' && entry.iconUrl && entry.variant?.shinyIconUrl
      ? [
          { key: 'normal', label: t.detail.kiboNormalForm, iconUrl: entry.iconUrl },
          { key: 'shiny', label: t.detail.kiboShinyForm, iconUrl: entry.variant.shinyIconUrl },
        ]
      : []
  const activePortraitUrl =
    characterPortraits[portraitIdx]?.iconUrl ??
    kiboPortraits[portraitIdx]?.iconUrl ??
    entry.iconUrl
  const isCharacter = entry.module === 'characters'
  const isSoulessence = entry.module === 'soulessences'
  const isGacha = entry.module === 'gacha'

  const overviewContent = (
    <div className="stack-lg">
      {(isSoulessence || isGacha) && entry.coverUrl && (
        <div className="thumb" style={{ borderRadius: 14, background: '#111' }}>
          <img src={entry.coverUrl} alt={title} style={{ maxHeight: 420, objectFit: 'cover', objectPosition: 'top' }} />
        </div>
      )}

      <div className="row" style={{ alignItems: 'flex-start', gap: 24 }}>
        {activePortraitUrl && (
          <div className="stack-sm" style={{ alignItems: 'center', flexShrink: 0 }}>
            <RarityThumb
              entry={entry}
              src={activePortraitUrl}
              size={isCharacter || isSoulessence ? 176 : 128}
              padding={isCharacter ? 0 : 12}
            />
            {characterPortraits.length > 1 && (
              <ButtonGroup
                variant="outlined"
                selection="single"
                required
                value={String(portraitIdx)}
                onChange={(e) => {
                  if (typeof e.detail.value === 'string') setPortraitIdx(Number(e.detail.value))
                }}
              >
                {characterPortraits.map((p, idx) => (
                  <ButtonGroupItem key={p.clothingId} value={String(idx)} label={`#${idx + 1}`} />
                ))}
              </ButtonGroup>
            )}
            {kiboPortraits.length > 1 && (
              <ButtonGroup
                variant="outlined"
                selection="single"
                required
                value={String(portraitIdx)}
                onChange={(e) => {
                  if (typeof e.detail.value === 'string') setPortraitIdx(Number(e.detail.value))
                }}
              >
                {kiboPortraits.map((p, idx) => (
                  <ButtonGroupItem key={p.key} value={String(idx)} label={p.label} />
                ))}
              </ButtonGroup>
            )}
          </div>
        )}

        <div className="stack" style={{ minWidth: 260, flex: 1 }}>
          {summary && <p className="muted pre-line" style={{ fontSize: 14, lineHeight: 1.7 }}>{summary}</p>}
          {infoboxRows.length > 0 && (
            <div>
              <div className="nav-group-label" style={{ padding: 0, marginBottom: 4 }}>{t.detail.infoboxTitle}</div>
              <dl className="grid-2" style={{ margin: 0, columnGap: 28, rowGap: 0 }}>
                {infoboxRows.map((row) => (
                  <div key={row.label} className="infobox-row">
                    <dt className="muted" style={{ flexShrink: 0 }}>{row.label}</dt>
                    <dd style={{ margin: 0, textAlign: 'right', fontWeight: 500 }}>{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {(isCharacter || isSoulessence) && <GachaSourcesBlock targetId={entry.id} />}

      {entry.module === 'gacha' && (
        <>
          <Divider />
          <GachaOverviewTab entry={entry} />
        </>
      )}
    </div>
  )

  const allTabs: DetailTabSection[] = [
    { key: 'overview', label: t.detail.overviewTab, content: overviewContent },
    ...tabs,
  ]
  const currentTab = (tab ? allTabs.find((item) => item.key === tab) : undefined) ?? allTabs[0]

  return (
    <div className="stack-lg">
      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <Link to={localePath()}>{t.nav.home}</Link>
        <ChevronRight size={14} />
        <Link to={localePath(module)}>{moduleText.title}</Link>
        <ChevronRight size={14} />
        <span>{title}</span>
      </nav>

      <div>
        <div className="row-nowrap" style={{ paddingBottom: 16, alignItems: 'flex-start', gap: 16 }}>
          {entry.iconUrl ? (
            <RarityThumb entry={entry} size={64} />
          ) : (
            <span className="icon-box" style={{ width: 48, height: 48 }}>
              <ModuleIcon module={module} size={24} />
            </span>
          )}
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="row" style={{ gap: 8 }}>
              <span className="primary-text" style={{ fontSize: 12, lineHeight: '16px', fontWeight: 500, letterSpacing: '0.5px' }}>{moduleText.category}</span>
              {'elements' in entry && entry.elements?.map((el) => <ElementBadge key={el} element={el} />)}
            </div>
            <h1 style={{ fontSize: 28, lineHeight: '36px', fontWeight: 400, marginTop: 4 }}>{title}</h1>
          </div>
        </div>

        <Divider />

        <Tabs
          scrollable
          aria-label="Entry sections"
          value={currentTab.key}
          onChange={(e) => {
            const key = e.detail.value
            if (!key) return
            navigate(key === 'overview' ? localePath(`${module}/${entry.slug}`) : localePath(`${module}/${entry.slug}/${key}`))
          }}
        >
          {allTabs.map((tabItem) => (
            <Tab key={tabItem.key} value={tabItem.key} label={tabItem.label} />
          ))}
        </Tabs>
        <Divider />
      </div>

      <div>{currentTab.content}</div>
    </div>
  )
}

export function DetailPageShell({ module, entry, slug, tab }: DetailPageShellProps) {
  const { t, localePath } = useI18n()
  const navigate = useNavigate()

  if (!entry) {
    return (
      <div className="stack" style={{ alignItems: 'center', textAlign: 'center', padding: '56px 16px' }}>
        <span className="icon-box" style={{ width: 56, height: 56 }}>
          <Layers size={28} />
        </span>
        <h1 style={{ fontSize: 22, lineHeight: '28px', fontWeight: 400 }}>{t.detail.notFoundTitle}</h1>
        <p className="muted" style={{ fontSize: 14, lineHeight: '20px', maxWidth: 440 }}>
          {t.detail.notFoundDescription}{slug ? ` (${slug})` : ''}
        </p>
        <Button variant="filled" onClick={() => navigate(localePath(module))}>
          <span className="row-nowrap" style={{ gap: 6 }}>
            <ArrowLeft size={16} />
            <span>{t.detail.backToList}</span>
          </span>
        </Button>
      </div>
    )
  }

  return <DetailPageContent key={entry.id} module={module} entry={entry} tab={tab} />
}
