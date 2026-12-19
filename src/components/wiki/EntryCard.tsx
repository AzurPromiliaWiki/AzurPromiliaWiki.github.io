import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { resolveLocalizedText } from '@/i18n'
import type { AnyWikiEntry } from '@/types/wiki'
import { ElementBadge, RarityBadge, TagPill } from './WikiBadges'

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

  const renderThumbnail = (sizeClass: string) => {
    if (!entry.iconUrl) return null
    return (
      <div
        className={`shrink-0 overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-700/80 ${
          isCharacter
            ? 'bg-gradient-to-br from-celestial-50 via-white to-astral-50 dark:from-slate-800 dark:via-slate-900 dark:to-celestial-950/60'
            : 'bg-slate-100/80 p-1.5 dark:bg-slate-800/80'
        } ${sizeClass}`}
      >
        <img
          src={entry.iconUrl}
          alt={title}
          loading="lazy"
          className={`h-full w-full ${isCharacter ? 'object-cover object-top' : 'object-contain'}`}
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

    return null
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
          {summary && (
            <p className="mt-1 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
              {summary}
            </p>
          )}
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
          {renderThumbnail(isCharacter ? 'h-16 w-16' : 'h-12 w-12')}
          <div className="min-w-0 flex-1">
            <div className="mb-2">{renderBadges()}</div>
            <h3 className="text-base font-bold text-slate-900 transition group-hover:text-celestial-600 dark:text-slate-100 dark:group-hover:text-celestial-300">
              {title}
            </h3>
          </div>
        </div>
        {summary && (
          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {summary}
          </p>
        )}
      </div>
    </Link>
  )
}
