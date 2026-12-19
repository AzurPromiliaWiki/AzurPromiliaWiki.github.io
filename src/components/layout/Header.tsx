import { Menu, Search, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { LanguageSwitcher } from './LanguageSwitcher'
import { ThemeToggle } from './ThemeToggle'

interface HeaderProps {
  onOpenMobileMenu: () => void
  onOpenSearch: () => void
}

export function Header({ onOpenMobileMenu, onOpenSearch }: HeaderProps) {
  const { t, localePath } = useI18n()

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-slate-200/75 bg-white/80 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-950/75">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-3 px-4 lg:px-6">
        {/* Left: Mobile menu button + Brand */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label={t.nav.openMenu}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 text-slate-700 transition hover:border-celestial-300 hover:text-celestial-600 lg:hidden dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-200"
          >
            <Menu className="h-4 w-4" />
          </button>

          <Link to={localePath()} className="group flex items-center gap-2.5">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-celestial-500 to-celestial-700 text-white shadow-sm shadow-celestial-500/25 transition group-hover:scale-[1.03]">
              <Sparkles className="h-4.5 w-4.5 text-amber-200" />
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold tracking-tight text-slate-900 sm:text-base dark:text-slate-50">
                  {t.site.name}
                </span>
                <span className="hidden rounded-full border border-celestial-200 bg-celestial-50 px-2 py-0.5 text-[10px] font-semibold text-celestial-700 md:inline-block dark:border-celestial-500/30 dark:bg-celestial-500/15 dark:text-celestial-300">
                  {t.site.badge}
                </span>
              </div>
              <p className="hidden text-[11px] text-slate-500 sm:block dark:text-slate-400">
                {t.site.subtitle}
              </p>
            </div>
          </Link>
        </div>

        {/* Center/Right: Search trigger + Language + Theme */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={onOpenSearch}
            className="group flex h-9 items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/90 px-3 text-sm text-slate-500 transition hover:border-celestial-300 hover:bg-white hover:text-slate-700 sm:w-56 md:w-72 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-400 dark:hover:border-celestial-500/50 dark:hover:text-slate-200"
          >
            <Search className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-celestial-500" />
            <span className="hidden flex-1 truncate text-left sm:inline">
              {t.header.searchPlaceholder}
            </span>
            <kbd className="hidden rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-400 md:inline-block dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
              {t.header.searchShortcut}
            </kbd>
          </button>

          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
