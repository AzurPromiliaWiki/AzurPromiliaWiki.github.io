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
  ItemEntry,
  KiboEntry,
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
import { ModuleIcon } from './ModuleIcon'
import {
  SoulessenceReadingTab,
  SoulessenceSkillTab,
  SoulessenceStatsTab,
} from './SoulessenceDetailSections'
import { ElementBadge, ItemStackList, RarityBadge, TagPill } from './WikiBadges'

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

function KiboEvolutionSection({ entry }: { entry: KiboEntry }) {
  const { locale, t, localePath } = useI18n()
  const evo = entry.evolution
  const fromKibo = evo?.fromId ? KIBO_BY_ID.get(evo.fromId) : undefined
  const nextKibos = (evo?.nextIds ?? [])
    .map((id) => ({ id, kibo: KIBO_BY_ID.get(id) }))
    .filter((item) => item.id)
  const starsoulItem = entry.starsoulItemId ? ITEM_BY_ID.get(entry.starsoulItemId) : undefined

  return (
    <div className="stack">
      {entry.howToGet && (
        <div className="surface-sub stack-sm" style={{ gap: 4 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.howToGet}</div>
          <p style={{ fontSize: 14 }}>{resolveLocalizedText(entry.howToGet, locale)}</p>
        </div>
      )}

      {evo && (
        <div className="surface-sub stack">
          <div className="grid-2" style={{ fontSize: 13 }}>
            {evo.groupName && (
              <div>
                <div className="muted" style={{ fontSize: 12 }}>{t.detail.evolutionFamily}</div>
                <strong>{resolveLocalizedText(evo.groupName, locale)}</strong>
              </div>
            )}
            {evo.levelNeed !== undefined && (
              <div>
                <div className="muted" style={{ fontSize: 12 }}>{t.detail.evolutionLevel}</div>
                <strong className="mono">Lv.{evo.levelNeed}</strong>
              </div>
            )}
            {evo.fromId && (
              <div>
                <div className="muted" style={{ fontSize: 12, marginBottom: 4 }}>{t.detail.evolvesFrom}</div>
                {fromKibo ? (
                  <Link to={localePath(`kibo/${fromKibo.slug}`)} className="md-pill accent">
                    {resolveLocalizedText(fromKibo.name, locale)}
                  </Link>
                ) : (
                  <span className="muted">{evo.fromId}</span>
                )}
              </div>
            )}
            {nextKibos.length > 0 && (
              <div>
                <div className="muted" style={{ fontSize: 12, marginBottom: 4 }}>{t.detail.evolvesTo}</div>
                <div className="row" style={{ gap: 6 }}>
                  {nextKibos.map(({ id, kibo }) =>
                    kibo ? (
                      <Link key={id} to={localePath(`kibo/${kibo.slug}`)} className="md-pill accent">
                        {resolveLocalizedText(kibo.name, locale)}
                      </Link>
                    ) : (
                      <span key={id} className="muted">{id}</span>
                    ),
                  )}
                </div>
              </div>
            )}
          </div>
          {evo.items && evo.items.length > 0 && (
            <>
              <Divider />
              <div className="stack-sm" style={{ gap: 6 }}>
                <div className="muted" style={{ fontSize: 12 }}>{t.detail.evolutionItems}</div>
                <ItemStackList items={evo.items} />
              </div>
            </>
          )}
        </div>
      )}

      {(starsoulItem || entry.innateDnaIds?.length || entry.specialDnaIds?.length || entry.recommendedDnaIds?.length) && (
        <div className="surface-sub stack-sm">
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.dnaSummary}</div>
          <div className="grid-4" style={{ fontSize: 13 }}>
            {starsoulItem && (
              <div>
                <div className="muted" style={{ fontSize: 12 }}>{t.detail.starsoulItem}</div>
                <Link to={localePath(`items/${starsoulItem.slug}`)} className="primary-text" style={{ fontWeight: 600 }}>
                  {resolveLocalizedText(starsoulItem.name, locale)}
                </Link>
              </div>
            )}
            {entry.innateDnaIds && entry.innateDnaIds.length > 0 && (
              <div>
                <div className="muted" style={{ fontSize: 12 }}>{t.detail.innateDna}</div>
                <strong>{formatMessage(t.detail.dnaCount, { count: entry.innateDnaIds.length })}</strong>
              </div>
            )}
            {entry.specialDnaIds && entry.specialDnaIds.length > 0 && (
              <div>
                <div className="muted" style={{ fontSize: 12 }}>{t.detail.specialDna}</div>
                <strong>{formatMessage(t.detail.dnaCount, { count: entry.specialDnaIds.length })}</strong>
              </div>
            )}
            {entry.recommendedDnaIds && entry.recommendedDnaIds.length > 0 && (
              <div>
                <div className="muted" style={{ fontSize: 12 }}>{t.detail.recommendedDna}</div>
                <strong>{formatMessage(t.detail.dnaCount, { count: entry.recommendedDnaIds.length })}</strong>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function KiboHomesteadSection({ entry }: { entry: KiboEntry }) {
  const { t } = useI18n()
  const hs = entry.homestead
  if (!hs) return <p className="muted">{t.detail.noExtraData}</p>

  return (
    <div className="stack">
      <div className="surface-sub grid-4" style={{ fontSize: 13 }}>
        {hs.size && (
          <div>
            <div className="muted" style={{ fontSize: 12 }}>{t.detail.homesteadSize}</div>
            <strong>{t.homesteadSizes[hs.size]}</strong>
          </div>
        )}
        {hs.satiety !== undefined && (
          <div>
            <div className="muted" style={{ fontSize: 12 }}>{t.detail.satiety}</div>
            <strong className="mono">{hs.satiety}</strong>
          </div>
        )}
        {hs.moveSpeed !== undefined && (
          <div>
            <div className="muted" style={{ fontSize: 12 }}>{t.detail.moveSpeed}</div>
            <strong className="mono">{hs.moveSpeed}</strong>
          </div>
        )}
        {hs.farmExp !== undefined && (
          <div>
            <div className="muted" style={{ fontSize: 12 }}>{t.detail.farmExp}</div>
            <strong className="mono">{hs.farmExp}</strong>
          </div>
        )}
      </div>

      {hs.laborDetails && hs.laborDetails.length > 0 && (
        <div className="table-wrap">
          <table className="md-table">
            <thead>
              <tr>
                <th>{t.detail.homesteadRoles}</th>
                <th>{t.detail.laborScore}</th>
                <th>{t.detail.laborUpper}</th>
              </tr>
            </thead>
            <tbody>
              {hs.laborDetails.map((detail) => (
                <tr key={detail.role}>
                  <td><TagPill label={t.homesteadRoles[detail.role]} tone="accent" /></td>
                  <td className="mono">{detail.scoreRange[0]} – {detail.scoreRange[1]}</td>
                  <td className="mono">
                    {detail.upperRange ? `${detail.upperRange[0]} – ${detail.upperRange[1]}` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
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
  const { locale, localePath } = useI18n()
  return (
    <div className="row" style={{ gap: 6 }}>
      {drops.map((drop) => {
        const linked = drop.kind === 'item' ? ITEM_BY_ID.get(drop.refId) : EQUIPMENT_BY_ID.get(drop.refId)
        const label = linked ? resolveLocalizedText(linked.name, locale) : drop.refId
        const countLabel =
          drop.minAmount !== undefined && drop.maxAmount !== undefined
            ? `×${drop.minAmount}–${drop.maxAmount}`
            : drop.amount !== undefined
              ? `×${drop.amount.toLocaleString()}`
              : undefined
        const cls = `md-pill${drop.isMain ? ' accent' : ''}`
        const inner = (
          <>
            {linked?.iconUrl && <img src={linked.iconUrl} alt={label} loading="lazy" style={{ width: 16, height: 16, objectFit: 'contain' }} />}
            <span>{label}</span>
            {countLabel && <span className="mono" style={{ fontSize: 11, opacity: 0.8 }}>{countLabel}</span>}
          </>
        )
        if (!linked) return <span key={`${drop.kind}:${drop.refId}`} className={cls}>{inner}</span>
        const target = drop.kind === 'item' ? localePath(`items/${linked.slug}`) : localePath(`equipment/${linked.slug}`)
        return <Link key={`${drop.kind}:${drop.refId}`} to={target} className={cls}>{inner}</Link>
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
        <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.gachaSources}</div>
        <div className="muted" style={{ fontSize: 11 }}>{t.detail.gachaSourcesHint}</div>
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
        <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.dropSources}</div>
        <div className="muted" style={{ fontSize: 11 }}>{t.detail.dropSourcesHint}</div>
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
    if (entry.rarity !== undefined) infoboxRows.push({ label: t.detail.rarity, value: <RarityBadge rarity={entry.rarity} /> })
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
    tabs.push({ key: 'evolution', label: t.detail.evolutionTab, content: <KiboEvolutionSection entry={entry} /> })
    if (entry.homestead) tabs.push({ key: 'homestead', label: t.detail.homesteadTab, content: <KiboHomesteadSection entry={entry} /> })
  } else if (entry.module === 'equipment') {
    if (entry.rarity !== undefined) infoboxRows.push({ label: t.detail.rarity, value: <RarityBadge rarity={entry.rarity} /> })
    if (entry.quality) infoboxRows.push({ label: t.detail.quality, value: t.equipmentQualities[entry.quality] })
    if (entry.slot) infoboxRows.push({ label: t.detail.slot, value: <TagPill label={t.equipmentSlots[entry.slot]} tone="accent" /> })
    if (entry.element) infoboxRows.push({ label: t.detail.elements, value: <ElementBadge element={entry.element} /> })
    if (entry.setName) infoboxRows.push({ label: t.detail.set, value: resolveLocalizedText(entry.setName, locale) })
    if (entry.maxLevel !== undefined) infoboxRows.push({ label: t.detail.maxLevel, value: <span className="mono">+{entry.maxLevel}</span> })
    if (entry.smeltPoint !== undefined) infoboxRows.push({ label: t.detail.smeltPoint, value: <span className="mono">{entry.smeltPoint}</span> })
    tabs.push({ key: 'progression', label: t.detail.progressionTab, content: <EquipmentProgressionSection entry={entry} /> })
  } else if (entry.module === 'items') {
    if (entry.rarity !== undefined) infoboxRows.push({ label: t.detail.rarity, value: <RarityBadge rarity={entry.rarity} /> })
    if (entry.category) infoboxRows.push({ label: t.detail.category, value: <TagPill label={t.itemCategories[entry.category]} tone="accent" /> })
    if (entry.sourceTable) infoboxRows.push({ label: t.detail.sourceTable, value: t.itemSourceTables[entry.sourceTable] })
    if (entry.grade !== undefined) infoboxRows.push({ label: t.detail.grade, value: entry.grade })
    if (entry.stackNum !== undefined) infoboxRows.push({ label: t.detail.stackNum, value: <span className="mono">{entry.stackNum.toLocaleString()}</span> })
    if (entry.maxNum !== undefined) infoboxRows.push({ label: t.detail.maxNum, value: <span className="mono">{entry.maxNum.toLocaleString()}</span> })
    tabs.push({ key: 'lore', label: t.detail.loreTab, content: <ItemLoreSection entry={entry} /> })
  } else if (entry.module === 'soulessences') {
    if (entry.rarity !== undefined) infoboxRows.push({ label: t.detail.rarity, value: <RarityBadge rarity={entry.rarity} /> })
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
  const activePortraitUrl = characterPortraits[portraitIdx]?.iconUrl ?? entry.iconUrl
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
            <div
              className="thumb"
              style={{
                width: isCharacter || isSoulessence ? 176 : 128,
                height: isCharacter || isSoulessence ? 176 : 128,
                padding: isCharacter || isSoulessence ? 0 : 12,
              }}
            >
              <img
                src={activePortraitUrl}
                alt={title}
                style={{
                  objectFit: isCharacter || isSoulessence ? 'cover' : 'contain',
                  objectPosition: isCharacter ? 'top' : 'center',
                }}
              />
            </div>
            {characterPortraits.length > 1 && (
              <ButtonGroup
                variant="outlined"
                size="xs"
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

      {'sections' in entry && entry.sections && entry.sections.length > 0 && (
        <>
          <Divider />
          <div className="stack">
            {entry.sections.map((section) => (
              <section key={section.id} className="stack-sm">
                <h3 style={{ fontSize: 16 }}>{resolveLocalizedText(section.heading, locale)}</h3>
                <p className="muted pre-line" style={{ fontSize: 14, lineHeight: 1.7 }}>
                  {resolveLocalizedText(section.body, locale)}
                </p>
              </section>
            ))}
          </div>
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
            <div className="thumb" style={{ width: 64, height: 64, padding: isCharacter || isSoulessence ? 0 : 6 }}>
              <img
                src={entry.iconUrl}
                alt={title}
                style={{
                  objectFit: isCharacter || isSoulessence ? 'cover' : 'contain',
                  objectPosition: isCharacter ? 'top' : 'center',
                }}
              />
            </div>
          ) : (
            <span className="icon-box" style={{ width: 48, height: 48 }}>
              <ModuleIcon module={module} size={24} />
            </span>
          )}
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="row" style={{ gap: 8 }}>
              <span className="primary-text" style={{ fontSize: 12, fontWeight: 600 }}>{moduleText.category}</span>
              {'rarity' in entry && entry.rarity !== undefined && <RarityBadge rarity={entry.rarity} />}
              {'elements' in entry && entry.elements?.map((el) => <ElementBadge key={el} element={el} />)}
            </div>
            <h1 style={{ fontSize: 26, marginTop: 4 }}>{title}</h1>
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
        <h1 style={{ fontSize: 22 }}>{t.detail.notFoundTitle}</h1>
        <p className="muted" style={{ fontSize: 14, maxWidth: 440 }}>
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
