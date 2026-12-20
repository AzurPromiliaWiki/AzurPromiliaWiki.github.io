import { RotateCcw } from 'lucide-react'
import { Button, Select, SelectOption, TextField } from 'material/react'
import { useI18n } from '@/contexts/I18nContext'
import { formatMessage } from '@/i18n'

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
}

export function FilterBar({
  query,
  onQueryChange,
  totalCount,
  filters = [],
  hasActiveFilters = false,
  onResetFilters,
}: FilterBarProps) {
  const { t } = useI18n()

  return (
    <div className="row-between" style={{ marginBottom: 16 }}>
      <div className="row" style={{ flex: 1, gap: 10 }}>
        <TextField
          variant="outlined"
          density="compact"
          placeholder={t.filters.searchInSection}
          aria-label={t.filters.searchInSection}
          value={query}
          onInput={(e) => onQueryChange(e.detail.value)}
          style={{ minWidth: 200, flex: '0 1 260px' }}
        />

        {filters.map((filter) => (
          <Select
            key={filter.id}
            variant="outlined"
            density="compact"
            label={filter.label}
            value={filter.value}
            onChange={(e) => filter.onChange(e.detail.value ?? '')}
            style={{ minWidth: 140 }}
          >
            <SelectOption value="" label={t.filters.filterAll} />
            {filter.options.map((opt) => (
              <SelectOption key={opt.value} value={opt.value} label={opt.label} />
            ))}
          </Select>
        ))}

        {hasActiveFilters && onResetFilters && (
          <Button variant="outlined" size="xs" onClick={onResetFilters}>
            <span className="row-nowrap" style={{ gap: 6 }}>
              <RotateCcw size={14} />
              <span>{t.filters.resetFilters}</span>
            </span>
          </Button>
        )}
      </div>

      <span className="muted" style={{ fontSize: 13, whiteSpace: 'nowrap' }}>
        {formatMessage(t.filters.totalItems, { count: totalCount })}
      </span>
    </div>
  )
}
