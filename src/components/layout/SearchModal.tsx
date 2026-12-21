import { Sparkles } from 'lucide-react'
import { Chip, Chips, Dialog, Divider, TextField } from 'material/react'
import { type ComponentRef, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ModuleIcon } from '@/components/wiki/ModuleIcon'
import { usesColorRarity } from '@/components/wiki/rarity'
import { RarityThumb } from '@/components/wiki/WikiBadges'
import { useI18n } from '@/contexts/I18nContext'
import { getAllEntries, WIKI_MODULES } from '@/data'
import { resolveLocalizedText } from '@/i18n'
import type { WikiModuleKey } from '@/types/wiki'

interface SearchModalProps {
  open: boolean
  onClose: () => void
}

export function SearchModal({ open, onClose }: SearchModalProps) {
  const { t } = useI18n()

  return (
    <Dialog open={open} onClose={onClose} headline={t.search.title} closeButton size="lg">
      {open && <SearchModalContent onClose={onClose} />}
    </Dialog>
  )
}

function SearchModalContent({ onClose }: { onClose: () => void }) {
  const { locale, t, localePath } = useI18n()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<WikiModuleKey | 'all'>('all')
  const searchFieldRef = useRef<ComponentRef<typeof TextField>>(null)

  useEffect(() => {
    let secondFrame = 0
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        const input = searchFieldRef.current?.shadowRoot?.querySelector('input')
        input?.focus()
      })
    })
    return () => {
      cancelAnimationFrame(firstFrame)
      cancelAnimationFrame(secondFrame)
    }
  }, [])

  const allEntries = useMemo(() => getAllEntries(), [])

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase()
    return allEntries.filter((entry) => {
      if (activeCategory !== 'all' && entry.module !== activeCategory) return false
      if (!trimmed) return true
      const name = resolveLocalizedText(entry.name, locale).toLowerCase()
      const summary = resolveLocalizedText(entry.summary, locale).toLowerCase()
      return name.includes(trimmed) || summary.includes(trimmed)
    })
  }, [activeCategory, allEntries, locale, query])

  return (
    <div className="stack" style={{ width: '100%', minWidth: 0 }}>
      <TextField
        ref={searchFieldRef}
        variant="outlined"
        placeholder={t.search.placeholder}
        value={query}
        onInput={(e) => setQuery(e.detail.value)}
        style={{ width: '100%' }}
      />

      <Chips
        selection="single"
        selectionRequired
        value={activeCategory}
        onChange={(e) => {
          if (typeof e.detail.value === 'string') {
            setActiveCategory(e.detail.value as WikiModuleKey | 'all')
          }
        }}
      >
        <Chip variant="filter" value="all" label={t.search.allCategories} />
        {WIKI_MODULES.map((mod) => (
          <Chip key={mod.key} variant="filter" value={mod.key} label={t.modules[mod.key].title} />
        ))}
      </Chips>

      <Divider />

      <div style={{ maxHeight: 340, overflowY: 'auto' }}>
        {allEntries.length === 0 ? (
          <div className="stack-sm" style={{ alignItems: 'center', padding: '32px 0', textAlign: 'center' }}>
            <Sparkles size={24} />
            <p className="muted" style={{ fontSize: 14, lineHeight: '20px' }}>{t.search.emptyPrompt}</p>
          </div>
        ) : results.length === 0 ? (
          <p className="muted" style={{ padding: '32px 0', textAlign: 'center', fontSize: 14, lineHeight: '20px' }}>
            {t.search.noResults}
          </p>
        ) : (
          <div className="list-surface">
            {results.slice(0, 60).map((entry) => (
              <button
                key={`${entry.module}-${entry.id}`}
                type="button"
                className="list-row"
                style={{ width: '100%', background: 'none', borderLeft: 'none', borderRight: 'none', borderTop: 'none', cursor: 'pointer', textAlign: 'left' }}
                onClick={() => {
                  navigate(localePath(`${entry.module}/${entry.slug}`))
                  onClose()
                }}
              >
                {usesColorRarity(entry.module) && entry.iconUrl ? (
                  <RarityThumb entry={entry} size={28} padding={3} borderRadius={8} />
                ) : (
                  <ModuleIcon module={entry.module} size={18} style={{ flexShrink: 0 }} />
                )}
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="truncate" style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500, letterSpacing: '0.1px' }}>
                    {resolveLocalizedText(entry.name, locale)}
                  </div>
                  <div className="muted truncate" style={{ fontSize: 12, lineHeight: '16px', letterSpacing: '0.4px' }}>
                    {resolveLocalizedText(entry.summary, locale)}
                  </div>
                </div>
                <span className="md-pill">{t.modules[entry.module].title}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="row-between muted" style={{ fontSize: 12 }}>
        <span>{t.site.name}</span>
        <span className="md-pill mono">{t.search.escHint}</span>
      </div>
    </div>
  )
}
