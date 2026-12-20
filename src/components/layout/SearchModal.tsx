import {
  Box,
  Chip,
  Dialog,
  DialogContent,
  Divider,
  IconButton,
  InputAdornment,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { Search, Sparkles, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ModuleIcon } from '@/components/wiki/ModuleIcon'
import { useI18n } from '@/contexts/I18nContext'
import { getAllEntries, WIKI_MODULES } from '@/data'
import { resolveLocalizedText } from '@/i18n'
import type { WikiModuleKey } from '@/types/wiki'

interface SearchModalProps {
  open: boolean
  onClose: () => void
}

export function SearchModal({ open, onClose }: SearchModalProps) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" aria-label="Search">
      {open && <SearchModalDialogContent onClose={onClose} />}
    </Dialog>
  )
}

function SearchModalDialogContent({ onClose }: { onClose: () => void }) {
  const { locale, t, localePath } = useI18n()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<WikiModuleKey | 'all'>('all')

  const allEntries = useMemo(() => getAllEntries(), [])

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase()
    return allEntries.filter((entry) => {
      if (activeCategory !== 'all' && entry.module !== activeCategory) {
        return false
      }
      if (!trimmed) return true
      const name = resolveLocalizedText(entry.name, locale).toLowerCase()
      const summary = resolveLocalizedText(entry.summary, locale).toLowerCase()
      return name.includes(trimmed) || summary.includes(trimmed)
    })
  }, [activeCategory, allEntries, locale, query])

  return (
    <>
      <Box sx={{ p: 2, pb: 1.5 }}>
        <TextField
          autoFocus
          fullWidth
          size="small"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.search.placeholder}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={18} />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={onClose} aria-label={t.nav.closeMenu}>
                    <X size={16} />
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />

        <Stack direction="row" spacing={0.75} useFlexGap  sx={{ mt: 1.5 , flexWrap: 'wrap' }}>
          <Chip
            label={t.search.allCategories}
            size="small"
            color={activeCategory === 'all' ? 'primary' : 'default'}
            variant={activeCategory === 'all' ? 'filled' : 'outlined'}
            onClick={() => setActiveCategory('all')}
          />
          {WIKI_MODULES.map((mod) => (
            <Chip
              key={mod.key}
              size="small"
              icon={<ModuleIcon module={mod.key} size={14} />}
              label={t.modules[mod.key].title}
              color={activeCategory === mod.key ? 'primary' : 'default'}
              variant={activeCategory === mod.key ? 'filled' : 'outlined'}
              onClick={() => setActiveCategory(mod.key)}
            />
          ))}
        </Stack>
      </Box>

      <Divider />

      <DialogContent sx={{ p: 1, maxHeight: 360 }}>
        {allEntries.length === 0 ? (
          <Stack spacing={1.5} sx={{ py: 5, textAlign: 'center' , alignItems: 'center' }}>
            <Sparkles size={28} />
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 360 }}>
              {t.search.emptyPrompt}
            </Typography>
          </Stack>
        ) : results.length === 0 ? (
          <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 5 }}>
            {t.search.noResults}
          </Typography>
        ) : (
          <List dense disablePadding>
            {results.slice(0, 60).map((entry) => (
              <ListItemButton
                key={`${entry.module}-${entry.id}`}
                onClick={() => {
                  navigate(localePath(`${entry.module}/${entry.slug}`))
                  onClose()
                }}
              >
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <ModuleIcon module={entry.module} size={18} />
                </ListItemIcon>
                <ListItemText
                  primary={resolveLocalizedText(entry.name, locale)}
                  secondary={resolveLocalizedText(entry.summary, locale)}
                  slotProps={{
                    secondary: { noWrap: true },
                  }}
                />
                <Chip
                  label={t.modules[entry.module].title}
                  size="small"
                  variant="outlined"
                  sx={{ ml: 1 }}
                />
              </ListItemButton>
            ))}
          </List>
        )}
      </DialogContent>

      <Divider />

      <Stack
        direction="row"
        sx={{ px: 2, py: 1 , justifyContent: 'space-between', alignItems: 'center' }}
      >
        <Typography variant="caption" color="text.secondary">
          {t.site.name}
        </Typography>
        <Chip label={t.search.escHint} size="small" variant="outlined" />
      </Stack>
    </>
  )
}
