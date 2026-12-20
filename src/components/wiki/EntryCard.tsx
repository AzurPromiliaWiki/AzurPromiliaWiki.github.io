import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { CHARACTERS, EQUIPMENT_LIST, ITEMS_LIST, SOULESSENCES_LIST } from '@/data'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { AnyWikiEntry } from '@/types/wiki'
import { ElementBadge, RarityBadge, TagPill } from './WikiBadges'

const ITEM_BY_ID = new Map(ITEMS_LIST.map((item) => [item.id, item]))
const EQUIPMENT_BY_ID = new Map(EQUIPMENT_LIST.map((eq) => [eq.id, eq]))
const CHARACTER_BY_ID = new Map(CHARACTERS.map((char) => [char.id, char]))
const SOULESSENCE_BY_ID = new Map(SOULESSENCES_LIST.map((se) => [se.id, se]))

interface EntryCardProps {
  entry: AnyWikiEntry
  viewMode: 'grid' | 'list'
}

export function EntryCard({ entry, viewMode }: EntryCardProps) {
  const { locale, t, localePath } = useI18n()
  const title = resolveLocalizedText(entry.name, locale)
  const summary = resolveLocalizedText(entry.summary, locale)
  const to = localePath(`${entry.module}/${entry.slug}`)
  const isCharacter = entry.module === 'characters'
  const isSoulessence = entry.module === 'soulessences'
  const isGacha = entry.module === 'gacha'

  const previewText = (() => {
    if (entry.module === 'soulessences' && entry.skill) {
      const desc = resolveLocalizedText(entry.skill.description, locale)
      if (desc) {
        const params = entry.skill.ranks[0]?.params ?? []
        return desc.replace(/\{(\d+)\}/g, (match, idxStr: string) => params[Number(idxStr)] ?? match)
      }
    }
    return summary
  })()

  const renderThumbnail = (sizeClass: string) => {
    if (!entry.iconUrl) return null
    return (
      <div
        className={`shrink-0 overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-700/80 ${
          isCharacter || isSoulessence || isGacha
            ? 'bg-gradient-to-br from-celestial-50 via-white to-astral-50 dark:from-slate-800 dark:via-slate-900 dark:to-celestial-950/60'
            : 'bg-slate-100/80 p-1.5 dark:bg-slate-800/80'
        } ${sizeClass}`}
      >
        <img
          src={entry.iconUrl}
          alt={title}
          loading="lazy"
          className={`h-full w-full ${
            isCharacter
              ? 'object-cover object-top'
              : isSoulessence || isGacha
                ? 'object-cover'
                : 'object-contain'
          }`}
        />
      </div>
    )
  }

  const renderBadges = () => {
    if (entry.module === 'characters') {
      return (
        <div className="flex flex-wrap items-center gap-1.5">
          {entry.rarity !== undefined && <RarityBadge rarity={entry.rarity} />}
          {entry.elements?.map((el) => <ElementBadge key={el} element={el} />)}
          {entry.profession && <TagPill label={t.professions[entry.profession]} tone="accent" />}
          {entry.weaponType && <TagPill label={t.weaponTypes[entry.weaponType]} />}
          {entry.faction && <TagPill label={resolveLocalizedText(entry.faction, locale)} />}
        </div>
      )
    }

    if (entry.module === 'kibo') {
      return (
        <div className="flex flex-wrap items-center gap-1.5">
          {entry.codexNumber !== undefined && (
            <span className="font-mono text-[11px] font-semibold text-slate-400 dark:text-slate-500">
              #{String(entry.codexNumber).padStart(3, '0')}
              {entry.codexSuffix ?? ''}
            </span>
          )}
          {entry.elements?.map((el) => <ElementBadge key={el} element={el} />)}
          {entry.stage && <TagPill label={t.kiboStages[entry.stage]} tone="accent" />}
          {entry.tier !== undefined && <TagPill label={`T${entry.tier}`} />}
          {entry.homesteadRoles?.slice(0, 2).map((role) => (
            <TagPill key={role} label={t.homesteadRoles[role]} />
          ))}
        </div>
      )
    }

    if (entry.module === 'soulessences') {
      const maxStatPoint = entry.stats?.[entry.stats.length - 1]
      const uniqueSubstat = maxStatPoint?.bonuses.find(
        (b) => b.attrId !== 1 && b.attrId !== 3 && b.attrId !== 5,
      )
      return (
        <div className="flex flex-wrap items-center gap-1.5">
          {entry.rarity !== undefined && <RarityBadge rarity={entry.rarity} />}
          <TagPill
            label={
              entry.profession
                ? t.professions[entry.profession]
                : t.detail.soulessenceProfessionAll
            }
            tone={entry.profession ? 'accent' : 'neutral'}
          />
          {uniqueSubstat && (
            <TagPill
              label={`${resolveLocalizedText(uniqueSubstat.name, locale)} ${
                uniqueSubstat.isRatio
                  ? `${Number((uniqueSubstat.value / 100).toFixed(2))}%`
                  : uniqueSubstat.value.toLocaleString()
              }`}
            />
          )}
        </div>
      )
    }

    if (entry.module === 'equipment') {
      return (
        <div className="flex flex-wrap items-center gap-1.5">
          {entry.rarity !== undefined && <RarityBadge rarity={entry.rarity} />}
          {entry.slot && <TagPill label={t.equipmentSlots[entry.slot]} tone="accent" />}
          {entry.quality && <TagPill label={t.equipmentQualities[entry.quality]} />}
          {entry.setName && <TagPill label={resolveLocalizedText(entry.setName, locale)} />}
        </div>
      )
    }

    if (entry.module === 'items') {
      return (
        <div className="flex flex-wrap items-center gap-1.5">
          {entry.rarity !== undefined && <RarityBadge rarity={entry.rarity} />}
          {entry.category && <TagPill label={t.itemCategories[entry.category]} tone="accent" />}
          {entry.sourceTable === 'currency' && (
            <TagPill label={t.itemSourceTables.currency} />
          )}
        </div>
      )
    }

    if (entry.module === 'dungeons') {
      const levelText =
        entry.minLevel !== undefined
          ? entry.maxLevel !== undefined && entry.maxLevel !== entry.minLevel
            ? `Lv.${entry.minLevel}–${entry.maxLevel}`
            : `Lv.${entry.minLevel}`
          : undefined
      return (
        <div className="flex flex-wrap items-center gap-1.5">
          <TagPill label={t.dungeonCategories[entry.category]} tone="accent" />
          {levelText && <TagPill label={levelText} />}
          <TagPill
            label={formatMessage(t.detail.stageCountUnit, { count: entry.stages.length })}
          />
        </div>
      )
    }

    if (entry.module === 'gacha') {
      const mainPity = entry.guarantees.find((g) => g.count >= 30)?.count
      return (
        <div className="flex flex-wrap items-center gap-1.5">
          <TagPill label={t.gachaCategories[entry.category]} tone="accent" />
          {mainPity !== undefined && (
            <TagPill label={formatMessage(t.detail.gachaPityCount, { count: mainPity })} />
          )}
          {entry.pullLimit !== undefined && (
            <TagPill
              label={formatMessage(t.detail.gachaPullLimitValue, { count: entry.pullLimit })}
            />
          )}
        </div>
      )
    }

    return null
  }

  const renderDungeonDropPreview = () => {
    if (entry.module !== 'dungeons' || !entry.featuredDrops || entry.featuredDrops.length === 0) {
      if (entry.module === 'gacha') {
      const mainPity = entry.guarantees.find((g) => g.count >= 30)?.count
      return (
        <div className="flex flex-wrap items-center gap-1.5">
          <TagPill label={t.gachaCategories[entry.category]} tone="accent" />
          {mainPity !== undefined && (
            <TagPill label={formatMessage(t.detail.gachaPityCount, { count: mainPity })} />
          )}
          {entry.pullLimit !== undefined && (
            <TagPill
              label={formatMessage(t.detail.gachaPullLimitValue, { count: entry.pullLimit })}
            />
          )}
        </div>
      )
    }

    return null
    }
    const maxShown = viewMode === 'list' ? 4 : 3
    const shown = entry.featuredDrops.slice(0, maxShown)
    const extra = entry.featuredDrops.length - shown.length
    return (
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        {shown.map((drop) => {
          const linked =
            drop.kind === 'item' ? ITEM_BY_ID.get(drop.refId) : EQUIPMENT_BY_ID.get(drop.refId)
          const label = linked ? resolveLocalizedText(linked.name, locale) : drop.refId
          return (
            <span
              key={`${drop.kind}:${drop.refId}`}
              className="inline-flex max-w-[160px] items-center gap-1 rounded-lg border border-slate-200/80 bg-slate-50/90 px-2 py-0.5 text-[11px] text-slate-600 dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-300"
            >
              {linked?.iconUrl && (
                <img
                  src={linked.iconUrl}
                  alt={label}
                  loading="lazy"
                  className="h-3.5 w-3.5 shrink-0 object-contain"
                />
              )}
              <span className="truncate">{label}</span>
            </span>
          )
        })}
        {extra > 0 && (
          <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
            +{extra}
          </span>
        )}
      </div>
    )
  }

  const renderGachaFeaturedPreview = () => {
    if (entry.module !== 'gacha' || entry.featuredTargets.length === 0) {
      return null
    }
    const maxShown = viewMode === 'list' ? 4 : 3
    const shown = entry.featuredTargets.slice(0, maxShown)
    const extra = entry.featuredTargets.length - shown.length
    return (
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        {shown.map((target) => {
          const linked =
            target.kind === 'character'
              ? CHARACTER_BY_ID.get(target.id)
              : SOULESSENCE_BY_ID.get(target.id)
          const label = linked ? resolveLocalizedText(linked.name, locale) : target.id
          return (
            <span
              key={target.id}
              className="inline-flex max-w-[160px] items-center gap-1 rounded-lg border border-slate-200/80 bg-slate-50/90 px-2 py-0.5 text-[11px] text-slate-600 dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-300"
            >
              {linked?.iconUrl && (
                <img
                  src={linked.iconUrl}
                  alt={label}
                  loading="lazy"
                  className="h-3.5 w-3.5 shrink-0 rounded-sm object-cover object-top"
                />
              )}
              <span className="truncate">
                ★{target.rarity} {label}
              </span>
            </span>
          )
        })}
        {extra > 0 && (
          <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
            +{extra}
          </span>
        )}
      </div>
    )
  }

  if (viewMode === 'list') {
    return (
      <Link
        to={to}
        className="flex items-center gap-3.5 px-5 py-3.5 transition hover:bg-celestial-50/50 dark:hover:bg-slate-800/60"
      >
        {renderThumbnail('h-11 w-11')}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {title}
            </span>
            {renderBadges()}
          </div>
          {previewText && (
            <p className="mt-1 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
              {previewText}
            </p>
          )}
          {renderDungeonDropPreview()}
          {renderGachaFeaturedPreview()}
        </div>
      </Link>
    )
  }

  return (
    <Link
      to={to}
      className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-2xs transition duration-200 hover:-translate-y-0.5 hover:border-celestial-300 hover:shadow-md hover:shadow-celestial-500/5 dark:border-slate-800/80 dark:bg-slate-900/65 dark:hover:border-celestial-500/50"
    >
      <div>
        <div className="flex items-start gap-3.5">
          {renderThumbnail(isCharacter ? 'h-16 w-16' : isSoulessence ? 'h-14 w-14' : 'h-12 w-12')}
          <div className="min-w-0 flex-1">
            <div className="mb-2">{renderBadges()}</div>
            <h3 className="text-base font-bold text-slate-900 transition group-hover:text-celestial-600 dark:text-slate-100 dark:group-hover:text-celestial-300">
              {title}
            </h3>
          </div>
        </div>
        {previewText && (
          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {previewText}
          </p>
        )}
        {renderDungeonDropPreview()}
        {renderGachaFeaturedPreview()}
      </div>
    </Link>
  )
}
