import { LayoutGrid, List, RotateCcw, Search } from 'lucide-react'
import { useI18n } from '@/contexts/I18nContext'
import { formatMessage } from '@/i18n'

export type ViewMode = 'grid' | 'list'

export interface FilterOption {
  value: string
  label: string
}

export interface FilterControl {
  id: string
  label: string
  value: string
  options: FilterOption[]
  onChange: (value: string) => void
}

interface FilterBarProps {
  query: string
  onQueryChange: (value: string) => void
  totalCount: number
  filters?: FilterControl[]
  hasActiveFilters?: boolean
  onResetFilters?: () => void
  supportsViewToggle?: boolean
  viewMode?: ViewMode
  onViewModeChange?: (mode: ViewMode) => void
}

export function FilterBar({
  query,
  onQueryChange,
  totalCount,
  filters = [],
  hasActiveFilters = false,
  onResetFilters,
  supportsViewToggle = false,
  viewMode = 'grid',
  onViewModeChange,
}: FilterBarProps) {
  const { t } = useI18n()

  return (
    <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white/75 p-3.5 shadow-2xs backdrop-blur-sm lg:flex-row lg:items-center lg:justify-between dark:border-slate-800/80 dark:bg-slate-900/60">
      <div className="flex flex-1 flex-wrap items-center gap-2.5">
        {/* Local search input */}
        <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={t.filters.searchInSection}
            aria-label={t.filters.searchInSection}
            className="h-9 w-full rounded-xl border border-slate-200/90 bg-slate-50/80 pr-3 pl-9 text-sm text-slate-800 outline-none transition focus:border-celestial-400 focus:bg-white dark:border-slate-700/80 dark:bg-slate-950/60 dark:text-slate-100 dark:focus:border-celestial-500"
          />
        </div>

        {/* Dynamic dropdown filters */}
        {filters.map((filter) => (
          <select
            key={filter.id}
            value={filter.value}
            onChange={(e) => filter.onChange(e.target.value)}
            aria-label={filter.label}
            className="h-9 rounded-xl border border-slate-200/90 bg-slate-50/80 px-3 text-xs font-medium text-slate-700 outline-none transition focus:border-celestial-400 focus:bg-white dark:border-slate-700/80 dark:bg-slate-950/60 dark:text-slate-200 dark:focus:border-celestial-500"
          >
            <option value="">
              {filter.label}: {t.filters.filterAll}
            </option>
            {filter.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        ))}

        {hasActiveFilters && onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 text-xs font-medium text-slate-600 transition hover:border-celestial-300 hover:text-celestial-600 dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:border-celestial-500/50 dark:hover:text-celestial-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t.filters.resetFilters}</span>
          </button>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 lg:justify-end">
        <span className="text-xs font-medium whitespace-nowrap text-slate-500 dark:text-slate-400">
          {formatMessage(t.filters.totalItems, { count: totalCount })}
        </span>

        {supportsViewToggle && onViewModeChange && (
          <div className="inline-flex rounded-xl border border-slate-200/80 bg-slate-100/70 p-0.5 dark:border-slate-700/80 dark:bg-slate-950/70">
            <button
              type="button"
              onClick={() => onViewModeChange('grid')}
              aria-label={t.filters.viewGrid}
              title={t.filters.viewGrid}
              className={`inline-flex h-7 w-8 items-center justify-center rounded-lg transition ${
                viewMode === 'grid'
                  ? 'bg-white text-celestial-600 shadow-2xs dark:bg-slate-800 dark:text-celestial-300'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('list')}
              aria-label={t.filters.viewList}
              title={t.filters.viewList}
              className={`inline-flex h-7 w-8 items-center justify-center rounded-lg transition ${
                viewMode === 'list'
                  ? 'bg-white text-celestial-600 shadow-2xs dark:bg-slate-800 dark:text-celestial-300'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
