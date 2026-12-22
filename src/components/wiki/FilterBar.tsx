import { RotateCcw } from 'lucide-react'
import { Button, Chip, Chips } from 'material/react'
import { useI18n } from '@/contexts/I18nContext'
import { formatMessage } from '@/i18n'

const ALL_FILTER_VALUE = '__all__'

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
  totalCount: number
  filters?: FilterControl[]
  hasActiveFilters?: boolean
  onResetFilters?: () => void
}

export function FilterBar({
  totalCount,
  filters = [],
  hasActiveFilters = false,
  onResetFilters,
}: FilterBarProps) {
  const { t } = useI18n()

  return (
    <div className="filter-bar" style={{ marginBottom: 16 }}>
      {filters.length > 0 && (
        <div className="filter-groups">
          {filters.map((filter) => (
            <div key={filter.id} className="filter-group">
              <span className="filter-label">{filter.label}</span>
              <Chips
                className="filter-chips"
                selection="single"
                selectionRequired
                aria-label={filter.label}
                value={filter.value || ALL_FILTER_VALUE}
                onChange={(e) => {
                  const next = e.detail.value
                  if (typeof next === 'string') {
                    filter.onChange(next === ALL_FILTER_VALUE ? '' : next)
                  }
                }}
              >
                <Chip variant="filter" value={ALL_FILTER_VALUE} label={t.filters.filterAll} />
                {filter.options.map((opt) => (
                  <Chip key={opt.value} variant="filter" value={opt.value} label={opt.label} />
                ))}
              </Chips>
            </div>
          ))}
        </div>
      )}

      <div className="row-between" style={{ gap: 10 }}>
        <span className="muted" style={{ fontSize: 14, lineHeight: '20px', whiteSpace: 'nowrap' }}>
          {formatMessage(t.filters.totalItems, { count: totalCount })}
        </span>

        {hasActiveFilters && onResetFilters && (
          <Button variant="outlined" onClick={onResetFilters}>
            <span className="row-nowrap" style={{ gap: 6 }}>
              <RotateCcw size={16} />
              <span>{t.filters.resetFilters}</span>
            </span>
          </Button>
        )}
      </div>
    </div>
  )
}
