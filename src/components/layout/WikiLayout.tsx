import { useEffect, useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Outlet } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { Header } from './Header'
import { SearchModal } from './SearchModal'
import { Sidebar } from './Sidebar'

export interface WikiLayoutOutletContext {
  openSearch: () => void
}

export function WikiLayout() {
  const { locale, t } = useI18n()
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
    <div className="app-shell">
      <Header
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <div className="app-body">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="app-main-col">
          {locale === 'en' && (
            <div className="en-notice-banner" role="note">
              <AlertTriangle size={16} aria-hidden="true" style={{ flexShrink: 0 }} />
              <span>{t.site.enDataNotice}</span>
            </div>
          )}

          <main className="app-main">
            <Outlet
              context={{ openSearch: () => setSearchOpen(true) } satisfies WikiLayoutOutletContext}
            />
          </main>

          <footer className="app-footer">
            <p>{t.site.footerNotice}</p>
            <p style={{ marginTop: 4 }}>{t.site.footerRights}</p>
          </footer>
        </div>
      </div>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  )
}
