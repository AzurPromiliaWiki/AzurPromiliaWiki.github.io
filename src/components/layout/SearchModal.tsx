import { Search, Sparkles, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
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
  if (!open) return null
  return <SearchModalDialog onClose={onClose} />
}

function SearchModalDialog({ onClose }: { onClose: () => void }) {
  const { locale, t, localePath } = useI18n()
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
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

  useEffect(() => {
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/45 px-4 pt-16 backdrop-blur-xs sm:pt-24"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.search.title}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200/90 bg-white/95 shadow-2xl shadow-slate-900/20 backdrop-blur-xl dark:border-slate-700/80 dark:bg-slate-900/95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Row */}
        <div className="flex items-center gap-3 border-b border-slate-200/80 px-5 py-4 dark:border-slate-800">
          <Search className="h-5 w-5 shrink-0 text-celestial-500" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.search.placeholder}
            className="w-full bg-transparent text-base text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={t.nav.closeMenu}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Category Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200/60 bg-slate-50/70 px-5 py-2.5 dark:border-slate-800/80 dark:bg-slate-950/40">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              activeCategory === 'all'
                ? 'bg-celestial-600 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {t.search.allCategories}
          </button>
          {WIKI_MODULES.map((mod) => (
            <button
              key={mod.key}
              type="button"
              onClick={() => setActiveCategory(mod.key)}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition ${
                activeCategory === mod.key
                  ? 'bg-celestial-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <ModuleIcon module={mod.key} className="h-3 w-3" />
              {t.modules[mod.key].title}
            </button>
          ))}
        </div>

        {/* Results / Empty State */}
        <div className="max-h-80 overflow-y-auto p-5">
          {allEntries.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-celestial-50 text-celestial-500 dark:bg-celestial-500/15 dark:text-celestial-300">
                <Sparkles className="h-6 w-6" />
              </div>
              <p className="max-w-md text-sm text-slate-500 dark:text-slate-400">
                {t.search.emptyPrompt}
              </p>
            </div>
          ) : results.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.search.noResults}
            </div>
          ) : (
            <ul className="space-y-1.5">
              {results.map((entry) => (
                <li key={`${entry.module}-${entry.id}`}>
                  <button
                    type="button"
                    onClick={() => {
                      navigate(localePath(`${entry.module}/${entry.slug}`))
                      onClose()
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition hover:bg-celestial-50/80 dark:hover:bg-slate-800/80"
                  >
                    <div className="flex items-center gap-3">
                      <ModuleIcon
                        module={entry.module}
                        className="h-4 w-4 text-celestial-500"
                      />
                      <div>
                        <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          {resolveLocalizedText(entry.name, locale)}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {resolveLocalizedText(entry.summary, locale)}
                        </div>
                      </div>
                    </div>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      {t.modules[entry.module].title}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Hint */}
        <div className="flex items-center justify-between border-t border-slate-200/70 bg-slate-50/60 px-5 py-2.5 text-xs text-slate-400 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-500">
          <span>{t.site.name}</span>
          <kbd className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[11px] text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
            {t.search.escHint}
          </kbd>
        </div>
      </div>
    </div>
  )
}
