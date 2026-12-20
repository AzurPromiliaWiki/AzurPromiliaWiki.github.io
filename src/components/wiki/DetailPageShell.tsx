import { ArrowLeft, ChevronRight, Layers } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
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
  ItemStack,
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
import { ElementBadge, RarityBadge, TagPill } from './WikiBadges'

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
      const stageLabel = stage.code ?? (stage.difficulty ? `Lv.${stage.recommendedLevel ?? stage.difficulty}` : '')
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
        if (stageLabel && !rec.stageCodes.includes(stageLabel)) {
          rec.stageCodes.push(stageLabel)
        }
      }
    }
  }
  const result = new Map<string, ReverseDropSource[]>()
  for (const [refId, byDungeon] of map.entries()) {
    result.set(refId, [...byDungeon.values()])
  }
  return result
})()

const GACHA_SOURCES_BY_TARGET: Map<string, GachaEntry[]> = (() => {
  const map = new Map<string, GachaEntry[]>()
  for (const gacha of GACHA_LIST) {
    for (const target of gacha.featuredTargets) {
      let list = map.get(target.id)
      if (!list) {
        list = []
        map.set(target.id, list)
      }
      if (!list.some((item) => item.id === gacha.id)) {
        list.push(gacha)
      }
    }
  }
  for (const list of map.values()) {
    list.sort(
      (a, b) => (a.order ?? 99) - (b.order ?? 99) || (a.gameId ?? 0) - (b.gameId ?? 0),
    )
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

function ItemStackList({ items }: { items: ItemStack[] }) {
  const { locale, localePath } = useI18n()
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((stack) => {
        const linked = ITEM_BY_ID.get(stack.itemId)
        const label = linked ? resolveLocalizedText(linked.name, locale) : stack.itemId
        const badge = (
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/90 bg-slate-50/90 px-2 py-0.5 text-xs text-slate-700 transition hover:border-celestial-300 hover:text-celestial-600 dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-celestial-500/50 dark:hover:text-celestial-300">
            {linked?.iconUrl && (
              <img
                src={linked.iconUrl}
                alt={label}
                loading="lazy"
                className="h-4 w-4 shrink-0 object-contain"
              />
            )}
            <span>{label}</span>
            <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              ×{stack.amount.toLocaleString()}
            </span>
          </span>
        )
        return linked ? (
          <Link key={`${stack.itemId}-${stack.amount}`} to={localePath(`items/${linked.slug}`)}>
            {badge}
          </Link>
        ) : (
          <span key={`${stack.itemId}-${stack.amount}`}>{badge}</span>
        )
      })}
    </div>
  )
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
    <div className="space-y-4">
      {entry.howToGet && (
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/40">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t.detail.howToGet}
          </div>
          <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-200">
            {resolveLocalizedText(entry.howToGet, locale)}
          </p>
        </div>
      )}

      {evo && (
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/40">
          <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            {evo.groupName && (
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">
                  {t.detail.evolutionFamily}
                </dt>
                <dd className="mt-0.5 font-medium text-slate-800 dark:text-slate-100">
                  {resolveLocalizedText(evo.groupName, locale)}
                </dd>
              </div>
            )}
            {evo.levelNeed !== undefined && (
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">
                  {t.detail.evolutionLevel}
                </dt>
                <dd className="mt-0.5 font-mono font-medium text-slate-800 dark:text-slate-100">
                  Lv.{evo.levelNeed}
                </dd>
              </div>
            )}
            {evo.fromId && (
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">
                  {t.detail.evolvesFrom}
                </dt>
                <dd className="mt-1">
                  {fromKibo ? (
                    <Link
                      to={localePath(`kibo/${fromKibo.slug}`)}
                      className="inline-flex items-center rounded-lg border border-celestial-200/80 bg-celestial-50/70 px-2.5 py-1 text-xs font-semibold text-celestial-700 transition hover:bg-celestial-100 dark:border-celestial-500/30 dark:bg-celestial-500/15 dark:text-celestial-300"
                    >
                      {resolveLocalizedText(fromKibo.name, locale)}
                    </Link>
                  ) : (
                    <span className="text-xs text-slate-600 dark:text-slate-300">{evo.fromId}</span>
                  )}
                </dd>
              </div>
            )}
            {nextKibos.length > 0 && (
              <div>
                <dt className="text-xs text-slate-500 dark:text-slate-400">
                  {t.detail.evolvesTo}
                </dt>
                <dd className="mt-1 flex flex-wrap gap-1.5">
                  {nextKibos.map(({ id, kibo }) =>
                    kibo ? (
                      <Link
                        key={id}
                        to={localePath(`kibo/${kibo.slug}`)}
                        className="inline-flex items-center rounded-lg border border-celestial-200/80 bg-celestial-50/70 px-2.5 py-1 text-xs font-semibold text-celestial-700 transition hover:bg-celestial-100 dark:border-celestial-500/30 dark:bg-celestial-500/15 dark:text-celestial-300"
                      >
                        {resolveLocalizedText(kibo.name, locale)}
                      </Link>
                    ) : (
                      <span key={id} className="text-xs text-slate-600 dark:text-slate-300">
                        {id}
                      </span>
                    ),
                  )}
                </dd>
              </div>
            )}
          </dl>
          {evo.items && evo.items.length > 0 && (
            <div className="mt-3 border-t border-slate-200/70 pt-3 dark:border-slate-800">
              <div className="mb-1.5 text-xs text-slate-500 dark:text-slate-400">
                {t.detail.evolutionItems}
              </div>
              <ItemStackList items={evo.items} />
            </div>
          )}
        </div>
      )}

      {(starsoulItem ||
        entry.innateDnaIds?.length ||
        entry.specialDnaIds?.length ||
        entry.recommendedDnaIds?.length) && (
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/40">
          <div className="mb-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t.detail.dnaSummary}
          </div>
          <dl className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
            {starsoulItem && (
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{t.detail.starsoulItem}</dt>
                <dd className="mt-1">
                  <Link
                    to={localePath(`items/${starsoulItem.slug}`)}
                    className="font-semibold text-celestial-600 hover:underline dark:text-celestial-300"
                  >
                    {resolveLocalizedText(starsoulItem.name, locale)}
                  </Link>
                </dd>
              </div>
            )}
            {entry.innateDnaIds && entry.innateDnaIds.length > 0 && (
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{t.detail.innateDna}</dt>
                <dd className="mt-1 font-semibold text-slate-800 dark:text-slate-100">
                  {formatMessage(t.detail.dnaCount, { count: entry.innateDnaIds.length })}
                </dd>
              </div>
            )}
            {entry.specialDnaIds && entry.specialDnaIds.length > 0 && (
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{t.detail.specialDna}</dt>
                <dd className="mt-1 font-semibold text-slate-800 dark:text-slate-100">
                  {formatMessage(t.detail.dnaCount, { count: entry.specialDnaIds.length })}
                </dd>
              </div>
            )}
            {entry.recommendedDnaIds && entry.recommendedDnaIds.length > 0 && (
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{t.detail.recommendedDna}</dt>
                <dd className="mt-1 font-semibold text-slate-800 dark:text-slate-100">
                  {formatMessage(t.detail.dnaCount, { count: entry.recommendedDnaIds.length })}
                </dd>
              </div>
            )}
          </dl>
        </div>
      )}
    </div>
  )
}

function KiboHomesteadSection({ entry }: { entry: KiboEntry }) {
  const { t } = useI18n()
  const hs = entry.homestead
  if (!hs) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">{t.detail.noExtraData}</p>
  }

  return (
    <div className="space-y-4">
      <dl className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 text-xs sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-950/40">
        {hs.size && (
          <div>
            <dt className="text-slate-500 dark:text-slate-400">{t.detail.homesteadSize}</dt>
            <dd className="mt-1 font-semibold text-slate-800 dark:text-slate-100">
              {t.homesteadSizes[hs.size]}
            </dd>
          </div>
        )}
        {hs.satiety !== undefined && (
          <div>
            <dt className="text-slate-500 dark:text-slate-400">{t.detail.satiety}</dt>
            <dd className="mt-1 font-mono font-semibold text-slate-800 dark:text-slate-100">
              {hs.satiety}
            </dd>
          </div>
        )}
        {hs.moveSpeed !== undefined && (
          <div>
            <dt className="text-slate-500 dark:text-slate-400">{t.detail.moveSpeed}</dt>
            <dd className="mt-1 font-mono font-semibold text-slate-800 dark:text-slate-100">
              {hs.moveSpeed}
            </dd>
          </div>
        )}
        {hs.farmExp !== undefined && (
          <div>
            <dt className="text-slate-500 dark:text-slate-400">{t.detail.farmExp}</dt>
            <dd className="mt-1 font-mono font-semibold text-slate-800 dark:text-slate-100">
              {hs.farmExp}
            </dd>
          </div>
        )}
      </dl>

      {hs.laborDetails && hs.laborDetails.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/90 text-slate-500 dark:bg-slate-900/80 dark:text-slate-400">
              <tr>
                <th className="px-4 py-2.5 font-semibold">{t.detail.homesteadRoles}</th>
                <th className="px-4 py-2.5 font-semibold">{t.detail.laborScore}</th>
                <th className="px-4 py-2.5 font-semibold">{t.detail.laborUpper}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
              {hs.laborDetails.map((detail) => (
                <tr key={detail.role} className="bg-white/60 dark:bg-slate-950/30">
                  <td className="px-4 py-2.5 font-medium text-slate-800 dark:text-slate-100">
                    <TagPill label={t.homesteadRoles[detail.role]} tone="accent" />
                  </td>
                  <td className="px-4 py-2.5 font-mono text-slate-700 dark:text-slate-200">
                    {detail.scoreRange[0]} – {detail.scoreRange[1]}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-slate-700 dark:text-slate-200">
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
    <div className="space-y-4">
      {entry.obtainWay && (
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/40">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t.detail.obtainWay}
          </div>
          <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-200">
            {resolveLocalizedText(entry.obtainWay, locale)}
          </p>
        </div>
      )}

      {levels.length > 0 ? (
        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/90 text-slate-500 dark:bg-slate-900/80 dark:text-slate-400">
              <tr>
                <th className="px-3.5 py-2.5 font-semibold">{t.detail.level}</th>
                <th className="px-3.5 py-2.5 font-semibold">{t.detail.substats}</th>
                <th className="px-3.5 py-2.5 font-semibold">{t.detail.smeltPoint}</th>
                <th className="px-3.5 py-2.5 font-semibold">{t.detail.cost}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
              {levels.map((lvl) => (
                <tr key={lvl.level} className="bg-white/60 dark:bg-slate-950/30">
                  <td className="px-3.5 py-2.5 font-mono font-semibold text-slate-800 dark:text-slate-100">
                    +{lvl.level}
                  </td>
                  <td className="px-3.5 py-2.5 font-mono text-slate-700 dark:text-slate-200">
                    {lvl.entries}
                  </td>
                  <td className="px-3.5 py-2.5 font-mono text-slate-700 dark:text-slate-200">
                    {lvl.smeltPoint}
                  </td>
                  <td className="px-3.5 py-2.5">
                    {lvl.cost && lvl.cost.length > 0 ? <ItemStackList items={lvl.cost} /> : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-slate-500 dark:text-slate-400">{t.detail.noExtraData}</p>
      )}
      <DropSourcesBlock refId={entry.id} />
    </div>
  )
}

function DungeonDropList({ drops }: { drops: DungeonDrop[] }) {
  const { locale, localePath } = useI18n()
  return (
    <div className="flex flex-wrap gap-1.5">
      {drops.map((drop) => {
        const linked =
          drop.kind === 'item' ? ITEM_BY_ID.get(drop.refId) : EQUIPMENT_BY_ID.get(drop.refId)
        const label = linked ? resolveLocalizedText(linked.name, locale) : drop.refId
        const countLabel =
          drop.minAmount !== undefined && drop.maxAmount !== undefined
            ? `×${drop.minAmount}–${drop.maxAmount}`
            : drop.amount !== undefined
              ? `×${drop.amount.toLocaleString()}`
              : undefined

        const badge = (
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-0.5 text-xs transition ${
              drop.isMain
                ? 'border-celestial-300/90 bg-celestial-50/90 font-medium text-celestial-800 hover:border-celestial-400 dark:border-celestial-500/40 dark:bg-celestial-500/15 dark:text-celestial-200'
                : 'border-slate-200/90 bg-slate-50/90 text-slate-700 hover:border-celestial-300 hover:text-celestial-600 dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-celestial-500/50 dark:hover:text-celestial-300'
            }`}
          >
            {linked?.iconUrl && (
              <img
                src={linked.iconUrl}
                alt={label}
                loading="lazy"
                className="h-4 w-4 shrink-0 object-contain"
              />
            )}
            <span>{label}</span>
            {countLabel && (
              <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {countLabel}
              </span>
            )}
          </span>
        )

        if (!linked) {
          return <span key={`${drop.kind}:${drop.refId}`}>{badge}</span>
        }
        const target =
          drop.kind === 'item'
            ? localePath(`items/${linked.slug}`)
            : localePath(`equipment/${linked.slug}`)
        return (
          <Link key={`${drop.kind}:${drop.refId}`} to={target}>
            {badge}
          </Link>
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
    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/40">
      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
        {t.detail.gachaSources}
      </div>
      <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
        {t.detail.gachaSourcesHint}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {sources.map((gacha) => {
          const typeLabel = resolveLocalizedText(gacha.typeName, locale)
          const bannerName = resolveLocalizedText(gacha.name, locale)
          const displayLabel =
            typeLabel && typeLabel !== bannerName ? `${typeLabel} · ${bannerName}` : bannerName
          return (
            <Link
              key={gacha.id}
              to={localePath(`gacha/${gacha.slug}`)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white/90 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-celestial-300 hover:text-celestial-600 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-celestial-500/50 dark:hover:text-celestial-300"
            >
              {gacha.iconUrl && (
                <img
                  src={gacha.iconUrl}
                  alt={bannerName}
                  loading="lazy"
                  className="h-5 w-5 shrink-0 rounded-md object-cover object-top"
                />
              )}
              <span>{displayLabel}</span>
              <TagPill label={t.detail.gachaUpBadge} tone="accent" />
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
    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/40">
      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
        {t.detail.dropSources}
      </div>
      <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
        {t.detail.dropSourcesHint}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {sources.map(({ dungeon, stageCodes }) => (
          <Link
            key={dungeon.id}
            to={localePath(`dungeons/${dungeon.slug}`)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white/90 px-3 py-1.5 text-xs transition hover:border-celestial-300 hover:text-celestial-600 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-celestial-500/50 dark:hover:text-celestial-300"
          >
            {dungeon.iconUrl && (
              <img
                src={dungeon.iconUrl}
                alt={resolveLocalizedText(dungeon.name, locale)}
                loading="lazy"
                className="h-5 w-5 shrink-0 rounded-md object-contain"
              />
            )}
            <span className="font-semibold">{resolveLocalizedText(dungeon.name, locale)}</span>
            <TagPill label={t.dungeonCategories[dungeon.category]} tone="accent" />
            {stageCodes.length > 0 && (
              <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
                {stageCodes.slice(0, 4).join(' / ')}
                {stageCodes.length > 4 ? ` +${stageCodes.length - 4}` : ''}
              </span>
            )}
          </Link>
        ))}
      </div>
    </div>
  )
}

function DungeonStagesSection({ entry }: { entry: DungeonEntry }) {
  const { locale, t } = useI18n()
  if (entry.stages.length === 0) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">{t.detail.noExtraData}</p>
  }

  return (
    <div className="space-y-3.5">
      {entry.stages.map((stage) => {
        const stageName = stage.name ? resolveLocalizedText(stage.name, locale) : undefined
        const targetText = stage.target ? resolveLocalizedText(stage.target, locale) : undefined
        const headerLabel = stage.code
          ? stageName
            ? `${stage.code} · ${stageName}`
            : `${resolveLocalizedText(entry.name, locale)} ${stage.code}`
          : stageName ?? stage.id

        return (
          <div
            key={stage.id}
            className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/40"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {headerLabel}
                </h3>
                {stage.isSurprise && <TagPill label={t.detail.surpriseStage} tone="accent" />}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                {stage.recommendedLevel !== undefined && (
                  <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                    Lv.{stage.recommendedLevel}
                  </span>
                )}
                {stage.staminaCost && <ItemStackList items={[stage.staminaCost]} />}
              </div>
            </div>

            {targetText && (
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                {t.detail.objective}: {targetText}
              </p>
            )}

            {stage.drops.length > 0 && (
              <div className="mt-3">
                <div className="mb-1.5 text-[11px] font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  {t.detail.clearDrops}
                </div>
                <DungeonDropList drops={stage.drops} />
              </div>
            )}

            {stage.starRewards && stage.starRewards.length > 0 && (
              <div className="mt-3 border-t border-slate-200/70 pt-2.5 dark:border-slate-800/80">
                <div className="mb-1.5 text-[11px] font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  {t.detail.firstClearStars}
                </div>
                <div className="flex flex-wrap gap-2">
                  {stage.starRewards.map((rewards, idx) => (
                    <div
                      key={`${stage.id}-star-${idx + 1}`}
                      className="flex flex-wrap items-center gap-1.5 rounded-xl bg-white/70 px-2.5 py-1 dark:bg-slate-900/60"
                    >
                      <span className="font-mono text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                        {idx + 1}★
                      </span>
                      <DungeonDropList drops={rewards} />
                    </div>
                  ))}
                </div>
              </div>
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
    return <p className="text-sm text-slate-500 dark:text-slate-400">{t.detail.noExtraData}</p>
  }

  return (
    <div className="space-y-4">
      {entry.specialDesc && (
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/40">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t.detail.specialDesc}
          </div>
          <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-slate-700 dark:text-slate-200">
            {resolveLocalizedText(entry.specialDesc, locale)}
          </p>
        </div>
      )}
      {entry.obtainWay && (
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/40">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t.detail.obtainWay}
          </div>
          <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-slate-700 dark:text-slate-200">
            {resolveLocalizedText(entry.obtainWay, locale)}
          </p>
        </div>
      )}
      <DropSourcesBlock refId={entry.id} />
    </div>
  )
}

interface DetailPageContentProps {
  module: WikiModuleKey
  entry: AnyWikiEntry
  tab?: string
}

function DetailPageContent({ module, entry, tab }: DetailPageContentProps) {
  const { locale, t, localePath } = useI18n()
  const moduleText = t.modules[module]
  const title = resolveLocalizedText(entry.name, locale)
  const summary = resolveLocalizedText(entry.summary, locale)

  const tabs: DetailTabSection[] = []
  const infoboxRows: InfoboxRow[] = []

  if (entry.gameId !== undefined) {
    infoboxRows.push({
      label: t.detail.gameId,
      value: <span className="font-mono text-xs">{entry.gameId}</span>,
    })
  }

  if (entry.module === 'characters') {
    if (entry.rarity !== undefined) {
      infoboxRows.push({ label: t.detail.rarity, value: <RarityBadge rarity={entry.rarity} /> })
    }
    if (entry.elements && entry.elements.length > 0) {
      infoboxRows.push({
        label: t.detail.elements,
        value: (
          <div className="flex flex-wrap gap-1">
            {entry.elements.map((el) => (
              <ElementBadge key={el} element={el} />
            ))}
          </div>
        ),
      })
    }
    if (entry.profession) {
      infoboxRows.push({
        label: t.detail.profession,
        value: <TagPill label={t.professions[entry.profession]} tone="accent" />,
      })
    }
    if (entry.weaponType) {
      infoboxRows.push({
        label: t.detail.weaponType,
        value: t.weaponTypes[entry.weaponType],
      })
    }
    if (entry.faction) {
      infoboxRows.push({
        label: t.detail.faction,
        value: resolveLocalizedText(entry.faction, locale),
      })
    }
    if (entry.swapType) {
      infoboxRows.push({
        label: t.detail.swapType,
        value: t.swapTypes[entry.swapType],
      })
    }
    if (entry.gender) {
      infoboxRows.push({
        label: t.detail.gender,
        value: t.genders[entry.gender],
      })
    }
    if (entry.profile?.race) {
      infoboxRows.push({
        label: t.detail.race,
        value: resolveLocalizedText(entry.profile.race, locale),
      })
    }
    if (entry.profile?.birthday) {
      infoboxRows.push({
        label: t.detail.birthday,
        value: resolveLocalizedText(entry.profile.birthday, locale),
      })
    }
    if (entry.companionKiboId) {
      const kibo = KIBO_BY_ID.get(entry.companionKiboId)
      infoboxRows.push({
        label: t.detail.companionKibo,
        value: kibo ? (
          <Link
            to={localePath(`kibo/${kibo.slug}`)}
            className="font-semibold text-celestial-600 hover:underline dark:text-celestial-300"
          >
            {resolveLocalizedText(kibo.name, locale)}
          </Link>
        ) : (
          entry.companionKiboId
        ),
      })
    }
    tabs.push({
      key: 'skills',
      label: t.detail.skillsTab,
      content: <CharacterSkillsTab entry={entry} />,
    })
    if (
      (entry.grades && entry.grades.length > 0) ||
      (entry.ascensions && entry.ascensions.length > 0) ||
      (entry.talentRanks && entry.talentRanks.length > 0)
    ) {
      tabs.push({
        key: 'progression',
        label: t.detail.resonanceAscensionTab,
        content: <CharacterProgressionTab entry={entry} />,
      })
    }
    if (
      (entry.recommendedEquipment && entry.recommendedEquipment.length > 0) ||
      (entry.recommendedSoulessences && entry.recommendedSoulessences.length > 0) ||
      (entry.recommendedKiboIds && entry.recommendedKiboIds.length > 0)
    ) {
      tabs.push({
        key: 'builds',
        label: t.detail.buildsTab,
        content: <CharacterBuildsTab entry={entry} />,
      })
    }
    if (
      entry.profile ||
      (entry.stories && entry.stories.length > 0) ||
      (entry.plots && entry.plots.length > 0) ||
      (entry.voiceLines && entry.voiceLines.length > 0) ||
      (entry.favorability && entry.favorability.length > 0)
    ) {
      tabs.push({
        key: 'profile-bond',
        label: t.detail.profileBondTab,
        content: <CharacterProfileBondTab entry={entry} />,
      })
    }
    if (entry.outfits && entry.outfits.length > 0) {
      tabs.push({
        key: 'outfits',
        label: t.detail.outfitsTab,
        content: <CharacterOutfitsTab entry={entry} />,
      })
    }
  } else if (entry.module === 'kibo') {
    if (entry.codexNumber !== undefined) {
      infoboxRows.push({
        label: t.detail.codexNumber,
        value: (
          <span className="font-mono font-semibold">
            #{String(entry.codexNumber).padStart(3, '0')}
            {entry.codexSuffix ?? ''}
          </span>
        ),
      })
    }
    if (entry.elements && entry.elements.length > 0) {
      infoboxRows.push({
        label: t.detail.elements,
        value: (
          <div className="flex flex-wrap gap-1">
            {entry.elements.map((el) => (
              <ElementBadge key={el} element={el} />
            ))}
          </div>
        ),
      })
    }
    if (entry.stage) {
      infoboxRows.push({
        label: t.detail.stage,
        value: <TagPill label={t.kiboStages[entry.stage]} tone="accent" />,
      })
    }
    if (entry.tier !== undefined) {
      infoboxRows.push({ label: t.detail.tier, value: `T${entry.tier}` })
    }
    if (entry.races && entry.races.length > 0) {
      infoboxRows.push({
        label: t.detail.races,
        value: (
          <div className="flex flex-wrap gap-1">
            {entry.races.map((race) => (
              <TagPill key={race} label={t.kiboRaces[race]} />
            ))}
          </div>
        ),
      })
    }
    if (entry.tags && entry.tags.length > 0) {
      infoboxRows.push({
        label: t.detail.tags,
        value: (
          <div className="flex flex-wrap gap-1">
            {entry.tags.map((tag) => (
              <TagPill key={tag} label={t.kiboTags[tag]} />
            ))}
          </div>
        ),
      })
    }
    if (entry.homesteadRoles && entry.homesteadRoles.length > 0) {
      infoboxRows.push({
        label: t.detail.homesteadRoles,
        value: (
          <div className="flex flex-wrap gap-1">
            {entry.homesteadRoles.map((role) => (
              <TagPill key={role} label={t.homesteadRoles[role]} tone="accent" />
            ))}
          </div>
        ),
      })
    }
    if (entry.catchable !== undefined) {
      infoboxRows.push({
        label: t.detail.catchable,
        value: entry.catchable ? t.detail.yes : t.detail.no,
      })
    }
    if (entry.isMutation !== undefined) {
      infoboxRows.push({
        label: t.detail.mutation,
        value: entry.isMutation ? t.detail.yes : t.detail.no,
      })
    }

    tabs.push({
      key: 'evolution',
      label: t.detail.evolutionTab,
      content: <KiboEvolutionSection entry={entry} />,
    })
    if (entry.homestead) {
      tabs.push({
        key: 'homestead',
        label: t.detail.homesteadTab,
        content: <KiboHomesteadSection entry={entry} />,
      })
    }
  } else if (entry.module === 'equipment') {
    if (entry.rarity !== undefined) {
      infoboxRows.push({ label: t.detail.rarity, value: <RarityBadge rarity={entry.rarity} /> })
    }
    if (entry.quality) {
      infoboxRows.push({
        label: t.detail.quality,
        value: t.equipmentQualities[entry.quality],
      })
    }
    if (entry.slot) {
      infoboxRows.push({
        label: t.detail.slot,
        value: <TagPill label={t.equipmentSlots[entry.slot]} tone="accent" />,
      })
    }
    if (entry.element) {
      infoboxRows.push({
        label: t.detail.elements,
        value: <ElementBadge element={entry.element} />,
      })
    }
    if (entry.setName) {
      infoboxRows.push({
        label: t.detail.set,
        value: resolveLocalizedText(entry.setName, locale),
      })
    }
    if (entry.maxLevel !== undefined) {
      infoboxRows.push({
        label: t.detail.maxLevel,
        value: <span className="font-mono">+{entry.maxLevel}</span>,
      })
    }
    if (entry.smeltPoint !== undefined) {
      infoboxRows.push({
        label: t.detail.smeltPoint,
        value: <span className="font-mono">{entry.smeltPoint}</span>,
      })
    }
    tabs.push({
      key: 'progression',
      label: t.detail.progressionTab,
      content: <EquipmentProgressionSection entry={entry} />,
    })
  } else if (entry.module === 'items') {
    if (entry.rarity !== undefined) {
      infoboxRows.push({ label: t.detail.rarity, value: <RarityBadge rarity={entry.rarity} /> })
    }
    if (entry.category) {
      infoboxRows.push({
        label: t.detail.category,
        value: <TagPill label={t.itemCategories[entry.category]} tone="accent" />,
      })
    }
    if (entry.sourceTable) {
      infoboxRows.push({
        label: t.detail.sourceTable,
        value: t.itemSourceTables[entry.sourceTable],
      })
    }
    if (entry.grade !== undefined) {
      infoboxRows.push({ label: t.detail.grade, value: entry.grade })
    }
    if (entry.stackNum !== undefined) {
      infoboxRows.push({
        label: t.detail.stackNum,
        value: <span className="font-mono">{entry.stackNum.toLocaleString()}</span>,
      })
    }
    if (entry.maxNum !== undefined) {
      infoboxRows.push({
        label: t.detail.maxNum,
        value: <span className="font-mono">{entry.maxNum.toLocaleString()}</span>,
      })
    }
    tabs.push({
      key: 'lore',
      label: t.detail.loreTab,
      content: <ItemLoreSection entry={entry} />,
    })
  } else if (entry.module === 'soulessences') {
    if (entry.rarity !== undefined) {
      infoboxRows.push({ label: t.detail.rarity, value: <RarityBadge rarity={entry.rarity} /> })
    }
    infoboxRows.push({
      label: t.detail.soulessenceProfessionRestriction,
      value: (
        <TagPill
          label={
            entry.profession
              ? t.professions[entry.profession]
              : t.detail.soulessenceProfessionAll
          }
          tone={entry.profession ? 'accent' : 'neutral'}
        />
      ),
    })
    const maxAscLevel = entry.ascensions?.[entry.ascensions.length - 1]?.levelLimit
    if (maxAscLevel !== undefined) {
      infoboxRows.push({
        label: t.detail.maxLevel,
        value: <span className="font-mono">Lv.{maxAscLevel}</span>,
      })
    }
    if (entry.obtainWay) {
      infoboxRows.push({
        label: t.detail.obtainWay,
        value: resolveLocalizedText(entry.obtainWay, locale),
      })
    }
    if (entry.fodderExp !== undefined) {
      infoboxRows.push({
        label: t.detail.soulessenceFodderExp,
        value: <span className="font-mono">{entry.fodderExp.toLocaleString()}</span>,
      })
    }
    if (entry.decomposed && entry.decomposed.length > 0) {
      infoboxRows.push({
        label: t.detail.soulessenceDecomposed,
        value: (
          <div className="flex justify-end">
            <ItemStackList items={entry.decomposed} />
          </div>
        ),
      })
    }
    if (entry.inHandbook !== undefined) {
      infoboxRows.push({
        label: t.detail.soulessenceHandbook,
        value: entry.inHandbook ? t.detail.yes : t.detail.no,
      })
    }
    tabs.push({
      key: 'skill',
      label: t.detail.soulessenceSkillTab,
      content: <SoulessenceSkillTab entry={entry} />,
    })
    tabs.push({
      key: 'stats',
      label: t.detail.soulessenceStatsTab,
      content: <SoulessenceStatsTab entry={entry} />,
    })
    if (entry.reading) {
      tabs.push({
        key: 'reading',
        label: t.detail.soulessenceReadingTab,
        content: <SoulessenceReadingTab entry={entry} />,
      })
    }
  } else if (entry.module === 'dungeons') {
    infoboxRows.push({
      label: t.detail.dungeonCategory,
      value: <TagPill label={t.dungeonCategories[entry.category]} tone="accent" />,
    })
    if (entry.minLevel !== undefined) {
      const levelText =
        entry.maxLevel !== undefined && entry.maxLevel !== entry.minLevel
          ? `Lv.${entry.minLevel}–${entry.maxLevel}`
          : `Lv.${entry.minLevel}`
      infoboxRows.push({
        label: t.detail.levelRange,
        value: <span className="font-mono">{levelText}</span>,
      })
    }
    if (entry.staminaCost) {
      infoboxRows.push({
        label: t.detail.staminaCost,
        value: (
          <div className="flex justify-end">
            <ItemStackList items={[entry.staminaCost]} />
          </div>
        ),
      })
    }
    infoboxRows.push({
      label: t.detail.stageCount,
      value: formatMessage(t.detail.stageCountUnit, { count: entry.stages.length }),
    })
    tabs.push({
      key: 'stages',
      label: t.detail.stagesTab,
      content: <DungeonStagesSection entry={entry} />,
    })
  } else if (entry.module === 'gacha') {
    infoboxRows.push({
      label: t.detail.gachaCategory,
      value: <TagPill label={t.gachaCategories[entry.category]} tone="accent" />,
    })
    if (entry.costItemId) {
      infoboxRows.push({
        label: t.detail.gachaCostItem,
        value: (
          <div className="flex justify-end">
            <ItemStackList items={[{ itemId: entry.costItemId, amount: 1 }]} />
          </div>
        ),
      })
    }
    if (entry.pullLimit !== undefined) {
      infoboxRows.push({
        label: t.detail.gachaPullLimit,
        value: formatMessage(t.detail.gachaPullLimitValue, { count: entry.pullLimit }),
      })
    }
    if (entry.onlyTenPull) {
      infoboxRows.push({
        label: t.detail.gachaOnlyTenPull,
        value: t.detail.yes,
      })
    }
    if (entry.tenPullDiscount !== undefined) {
      infoboxRows.push({
        label: t.detail.gachaTenPullDiscount,
        value: formatMessage(t.detail.gachaTenPullDiscountValue, {
          discount: entry.tenPullDiscount,
        }),
      })
    }
    if (entry.specialRule === 'FIRST_FREE') {
      infoboxRows.push({
        label: t.detail.gachaFirstFree,
        value: t.detail.yes,
      })
    }

    tabs.push({
      key: 'pool',
      label: t.detail.gachaPoolTab,
      content: <GachaPoolTab entry={entry} />,
    })

    const hasRewardsTab = Boolean(
      (entry.selfChooseTargets && entry.selfChooseTargets.length > 0) ||
        (entry.selfChooseUpTargets && entry.selfChooseUpTargets.length > 0) ||
        (entry.stepRewards && entry.stepRewards.length > 0) ||
        (entry.upRewards && entry.upRewards.length > 0),
    )
    if (hasRewardsTab) {
      tabs.push({
        key: 'rewards',
        label: t.detail.gachaRewardsTab,
        content: <GachaRewardsTab entry={entry} />,
      })
    }
  }

  const [portraitIdx, setPortraitIdx] = useState(0)
  const characterPortraits = entry.module === 'characters' ? (entry.portraits ?? []) : []
  const activePortraitUrl =
    characterPortraits[portraitIdx]?.iconUrl ?? entry.iconUrl
  const isCharacter = entry.module === 'characters'
  const isSoulessence = entry.module === 'soulessences'
  const isGacha = entry.module === 'gacha'

  const overviewContent = (
    <div className="space-y-6">
      {(isSoulessence || isGacha) && entry.coverUrl && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-950/90 shadow-xs dark:border-slate-800">
          <img
            src={entry.coverUrl}
            alt={title}
            className="max-h-[420px] w-full object-cover object-top"
          />
        </div>
      )}
      <div className="flex flex-col gap-6 md:flex-row md:items-start">
        {activePortraitUrl && (
          <div className="shrink-0">
            <div
              className={`mx-auto flex items-center justify-center overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-700/80 ${
                isCharacter || isSoulessence
                  ? 'aspect-square w-44 bg-gradient-to-br from-celestial-50 via-white to-astral-50 dark:from-slate-800 dark:via-slate-900 dark:to-celestial-950/60'
                  : 'h-32 w-32 bg-slate-100/80 p-3 dark:bg-slate-800/80'
              }`}
            >
              <img
                src={activePortraitUrl}
                alt={title}
                className={`h-full w-full ${
                  isCharacter
                    ? 'object-cover object-top'
                    : isSoulessence
                      ? 'object-cover'
                      : 'object-contain'
                }`}
              />
            </div>
            {characterPortraits.length > 1 && (
              <div className="mt-2.5 flex justify-center gap-1.5">
                {characterPortraits.map((portrait, idx) => (
                  <button
                    key={portrait.clothingId}
                    type="button"
                    onClick={() => setPortraitIdx(idx)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                      idx === portraitIdx
                        ? 'bg-celestial-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    #{idx + 1}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        <div className="min-w-0 flex-1 space-y-5">
          {summary && (
            <p className="text-sm leading-relaxed whitespace-pre-line text-slate-600 dark:text-slate-300">
              {summary}
            </p>
          )}
          {infoboxRows.length > 0 && (
            <div>
              <h2 className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                {t.detail.infoboxTitle}
              </h2>
              <dl className="mt-2.5 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                {infoboxRows.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-start justify-between gap-3 border-b border-slate-100 py-2.5 dark:border-slate-800/80"
                  >
                    <dt className="shrink-0 text-xs font-medium text-slate-500 dark:text-slate-400">
                      {row.label}
                    </dt>
                    <dd className="text-right text-xs font-medium text-slate-800 dark:text-slate-100">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {(isCharacter || isSoulessence) && <GachaSourcesBlock targetId={entry.id} />}

      {entry.module === 'gacha' && (
        <div className="border-t border-slate-200/80 pt-5 dark:border-slate-800">
          <GachaOverviewTab entry={entry} />
        </div>
      )}

      {'sections' in entry && entry.sections && entry.sections.length > 0 && (
        <div className="space-y-5 border-t border-slate-200/80 pt-5 dark:border-slate-800">
          {entry.sections.map((section) => (
            <section key={section.id}>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {resolveLocalizedText(section.heading, locale)}
              </h3>
              <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-slate-600 dark:text-slate-300">
                {resolveLocalizedText(section.body, locale)}
              </p>
            </section>
          ))}
        </div>
      )}
    </div>
  )

  const allTabs: DetailTabSection[] = [
    {
      key: 'overview',
      label: t.detail.overviewTab,
      content: overviewContent,
    },
    ...tabs,
  ]

  const currentTab = (tab ? allTabs.find((item) => item.key === tab) : undefined) ?? allTabs[0]

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400"
      >
        <Link
          to={localePath()}
          className="transition hover:text-celestial-600 dark:hover:text-celestial-300"
        >
          {t.nav.home}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
        <Link
          to={localePath(module)}
          className="transition hover:text-celestial-600 dark:hover:text-celestial-300"
        >
          {moduleText.title}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
        <span className="text-slate-800 dark:text-slate-200">{title}</span>
      </nav>

      {/* Header + Tabs Card */}
      <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/65">
        <div className="flex items-start gap-4">
          {entry.iconUrl ? (
            <div
              className={`flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-700/80 ${
                isCharacter || isSoulessence
                  ? 'bg-gradient-to-br from-celestial-50 via-white to-astral-50 dark:from-slate-800 dark:via-slate-900 dark:to-celestial-950/60'
                  : 'bg-slate-100/80 p-1.5 dark:bg-slate-800/80'
              }`}
            >
              <img
                src={entry.iconUrl}
                alt={title}
                className={`h-full w-full ${
                  isCharacter
                    ? 'object-cover object-top'
                    : isSoulessence
                      ? 'object-cover'
                      : 'object-contain'
                }`}
              />
            </div>
          ) : (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-celestial-50 text-celestial-600 dark:bg-celestial-500/15 dark:text-celestial-300">
              <ModuleIcon module={module} className="h-6 w-6" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-celestial-600 dark:text-celestial-400">
                {moduleText.category}
              </span>
              {'rarity' in entry && entry.rarity !== undefined && (
                <RarityBadge rarity={entry.rarity} />
              )}
              {'elements' in entry &&
                entry.elements?.map((el) => <ElementBadge key={el} element={el} />)}
            </div>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-50">{title}</h1>
          </div>
        </div>

        {/* Tab Bar with URL Slugs */}
        <nav
          aria-label="Entry sections"
          className="mt-5 flex flex-wrap gap-2 border-t border-slate-200/80 pt-4 dark:border-slate-800"
        >
          {allTabs.map((tabItem) => {
            const to =
              tabItem.key === 'overview'
                ? localePath(`${module}/${entry.slug}`)
                : localePath(`${module}/${entry.slug}/${tabItem.key}`)
            const isActive = currentTab.key === tabItem.key
            return (
              <Link
                key={tabItem.key}
                to={to}
                aria-current={isActive ? 'page' : undefined}
                className={`rounded-xl px-3.5 py-1.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-celestial-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                {tabItem.label}
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Active Tab Content */}
      <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/65">
        {currentTab.content}
      </div>
    </div>
  )
}

export function DetailPageShell({ module, entry, slug, tab }: DetailPageShellProps) {
  const { t, localePath } = useI18n()

  if (!entry) {
    return (
      <div className="rounded-3xl border border-slate-200/80 bg-white/80 px-6 py-16 text-center shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/65">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
          <Layers className="h-7 w-7" />
        </div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          {t.detail.notFoundTitle}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
          {t.detail.notFoundDescription}
          {slug ? ` (${slug})` : ''}
        </p>
        <div className="mt-6">
          <Link
            to={localePath(module)}
            className="inline-flex items-center gap-2 rounded-xl bg-celestial-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-celestial-700"
          >
            <ArrowLeft className="h-4 w-4" />
            {t.detail.backToList}
          </Link>
        </div>
      </div>
    )
  }

  return <DetailPageContent key={entry.id} module={module} entry={entry} tab={tab} />
}
