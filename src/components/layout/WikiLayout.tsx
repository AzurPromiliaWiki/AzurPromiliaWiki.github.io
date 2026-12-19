import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { Header } from './Header'
import { SearchModal } from './SearchModal'
import { Sidebar } from './Sidebar'

export interface WikiLayoutOutletContext {
  openSearch: () => void
}

export function WikiLayout() {
  const { t } = useI18n()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <div className="celestial-backdrop flex min-h-screen flex-col">
      <Header
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <div className="mx-auto flex w-full max-w-[1440px] flex-1">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <Outlet context={{ openSearch: () => setSearchOpen(true) } satisfies WikiLayoutOutletContext} />
          </main>

          <footer className="border-t border-slate-200/70 bg-white/40 px-4 py-6 text-center text-xs text-slate-500 sm:px-6 lg:px-8 dark:border-slate-800/80 dark:bg-slate-950/30 dark:text-slate-400">
            <p>{t.site.footerNotice}</p>
            <p className="mt-1 text-slate-400 dark:text-slate-500">{t.site.footerRights}</p>
          </footer>
        </div>
      </div>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  )
}
