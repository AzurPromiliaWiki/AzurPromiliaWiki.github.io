import {
  Button,
  FormControl,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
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
    <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
      <Stack
        direction={{ xs: 'column', lg: 'row' }}
        spacing={2}
       sx={{ alignItems: { xs: 'stretch', lg: 'center' }, justifyContent: 'space-between' }}>
        <Stack direction="row" spacing={1.5} useFlexGap  sx={{ flex: 1 , flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField
            size="small"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={t.filters.searchInSection}
            sx={{ minWidth: 200, flex: { xs: '1 1 200px', sm: '0 1 260px' } }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={16} />
                  </InputAdornment>
                ),
              },
              htmlInput: {
                'aria-label': t.filters.searchInSection,
              },
            }}
          />

          {filters.map((filter) => (
            <FormControl key={filter.id} size="small" sx={{ minWidth: 130 }}>
              <InputLabel id={`filter-label-${filter.id}`}>{filter.label}</InputLabel>
              <Select
                labelId={`filter-label-${filter.id}`}
                value={filter.value}
                label={filter.label}
                onChange={(e) => filter.onChange(e.target.value)}
              >
                <MenuItem value="">{t.filters.filterAll}</MenuItem>
                {filter.options.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          ))}

          {hasActiveFilters && onResetFilters && (
            <Button
              variant="outlined"
              size="small"
              startIcon={<RotateCcw size={14} />}
              onClick={onResetFilters}
            >
              {t.filters.resetFilters}
            </Button>
          )}
        </Stack>

        <Stack
          direction="row"
          spacing={1.5}
         sx={{ alignItems: 'center', justifyContent: { xs: 'space-between', lg: 'flex-end' } }}>
          <Typography variant="body2" color="text.secondary" noWrap>
            {formatMessage(t.filters.totalItems, { count: totalCount })}
          </Typography>

          {supportsViewToggle && onViewModeChange && (
            <ToggleButtonGroup
              size="small"
              exclusive
              value={viewMode}
              onChange={(_, next: ViewMode | null) => {
                if (next) onViewModeChange(next)
              }}
              aria-label="View mode"
            >
              <ToggleButton value="grid" aria-label={t.filters.viewGrid} title={t.filters.viewGrid}>
                <LayoutGrid size={16} />
              </ToggleButton>
              <ToggleButton value="list" aria-label={t.filters.viewList} title={t.filters.viewList}>
                <List size={16} />
              </ToggleButton>
            </ToggleButtonGroup>
          )}
        </Stack>
      </Stack>
    </Paper>
  )
}
