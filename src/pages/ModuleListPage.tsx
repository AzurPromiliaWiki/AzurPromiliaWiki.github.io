import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EmptyContentState } from '@/components/wiki/EmptyContentState'
import { FilterBar, type ViewMode } from '@/components/wiki/FilterBar'
import { PageHeader } from '@/components/wiki/PageHeader'
import { useI18n } from '@/contexts/I18nContext'
import { getModuleDefinition } from '@/data'
import { resolveLocalizedText } from '@/i18n'
import type { WikiModuleKey } from '@/types/wiki'

interface ModuleListPageProps {
  module: WikiModuleKey
}

export function ModuleListPage({ module }: ModuleListPageProps) {
  const { locale, t, localePath } = useI18n()
  const [query, setQuery] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')

  const definition = getModuleDefinition(module)
  const copy = t.modules[module]

  const filteredEntries = useMemo(() => {
    const trimmed = query.trim().toLowerCase()
    if (!trimmed) return definition.entries
    return definition.entries.filter((entry) => {
      const name = resolveLocalizedText(entry.name, locale).toLowerCase()
      const summary = resolveLocalizedText(entry.summary, locale).toLowerCase()
      return name.includes(trimmed) || summary.includes(trimmed)
    })
  }, [definition.entries, locale, query])

  return (
    <div>
      <PageHeader
        module={module}
        category={copy.category}
        title={copy.title}
        description={copy.description}
      />

      <FilterBar
        query={query}
        onQueryChange={setQuery}
        totalCount={filteredEntries.length}
        supportsViewToggle={definition.supportsViewToggle}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {filteredEntries.length === 0 ? (
        <EmptyContentState dataFile={definition.dataFile} />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredEntries.map((entry) => (
            <Link
              key={entry.id}
              to={localePath(`${module}/${entry.slug}`)}
              className="rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-2xs transition hover:border-celestial-300 dark:border-slate-800/80 dark:bg-slate-900/65 dark:hover:border-celestial-500/50"
            >
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {resolveLocalizedText(entry.name, locale)}
              </h3>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                {resolveLocalizedText(entry.summary, locale)}
              </p>
            </Link>
          ))}
        </div>
      ) : (
        <div className="divide-y divide-slate-200/80 overflow-hidden rounded-2xl border border-slate-200/80 bg-white/80 dark:divide-slate-800 dark:border-slate-800/80 dark:bg-slate-900/65">
          {filteredEntries.map((entry) => (
            <Link
              key={entry.id}
              to={localePath(`${module}/${entry.slug}`)}
              className="flex items-center justify-between gap-4 px-5 py-3.5 transition hover:bg-celestial-50/50 dark:hover:bg-slate-800/60"
            >
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {resolveLocalizedText(entry.name, locale)}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {resolveLocalizedText(entry.summary, locale)}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
