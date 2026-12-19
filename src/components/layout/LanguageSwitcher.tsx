import { Check, Globe } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useI18n } from '@/contexts/I18nContext'
import { LOCALE_META, SUPPORTED_LOCALES } from '@/i18n'

export function LanguageSwitcher() {
  const { locale, t, switchLocale } = useI18n()
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={t.header.languageLabel}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/80 px-3 text-sm font-medium text-slate-700 shadow-xs transition hover:border-celestial-300 hover:text-celestial-600 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-celestial-500/60 dark:hover:text-celestial-300"
      >
        <Globe className="h-4 w-4 text-celestial-500 dark:text-celestial-400" />
        <span className="hidden sm:inline">{LOCALE_META[locale].nativeLabel}</span>
        <span className="sm:hidden">{LOCALE_META[locale].shortLabel}</span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-40 origin-top-right rounded-2xl border border-slate-200/90 bg-white/95 p-1.5 shadow-lg shadow-slate-900/5 backdrop-blur-md dark:border-slate-700/80 dark:bg-slate-900/95 dark:shadow-black/40"
        >
          {SUPPORTED_LOCALES.map((code) => {
            const meta = LOCALE_META[code]
            const active = code === locale
            return (
              <button
                key={code}
                type="button"
                role="menuitem"
                onClick={() => {
                  switchLocale(code)
                  setOpen(false)
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition ${
                  active
                    ? 'bg-celestial-50 font-semibold text-celestial-700 dark:bg-celestial-500/15 dark:text-celestial-300'
                    : 'text-slate-700 hover:bg-slate-100/80 dark:text-slate-300 dark:hover:bg-slate-800/80'
                }`}
              >
                <span>{meta.nativeLabel}</span>
                {active && <Check className="h-4 w-4 text-celestial-500" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
