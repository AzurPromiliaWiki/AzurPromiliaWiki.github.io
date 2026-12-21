import { Search, Sparkles } from 'lucide-react'
import { Button, IconButton } from 'material/react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { LanguageSwitcher } from './LanguageSwitcher'
import { ThemeToggle } from './ThemeToggle'

const SEARCH_SVG =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="fill:none"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>'

interface HeaderProps {
  onOpenMobileMenu: () => void
  onOpenSearch: () => void
}

export function Header({ onOpenMobileMenu, onOpenSearch }: HeaderProps) {
  const { t, localePath } = useI18n()

  return (
    <header className="app-header">
      <div className="app-header-left">
        <button
          type="button"
          className="icon-box mobile-only"
          style={{ width: 36, height: 36, border: 'none', cursor: 'pointer' }}
          aria-label={t.nav.openMenu}
          title={t.nav.openMenu}
          onClick={onOpenMobileMenu}
        >
          <Sparkles size={18} />
        </button>

        <Link
          to={localePath()}
          className="icon-box desktop-only"
          style={{ width: 36, height: 36 }}
          aria-label={t.nav.home}
        >
          <Sparkles size={18} />
        </Link>

        <Link to={localePath()} style={{ minWidth: 0 }}>
          <strong className="truncate" style={{ display: 'block', fontSize: 16, lineHeight: '24px', fontWeight: 500, letterSpacing: '0.15px' }}>
            {t.site.name}
          </strong>
          <div className="muted truncate hide-xs" style={{ fontSize: 12, lineHeight: '16px', letterSpacing: '0.4px' }}>
            {t.site.subtitle}
          </div>
        </Link>
      </div>

      <div className="app-header-right">
        <IconButton
          className="show-xs"
          icon={SEARCH_SVG}
          aria-label={t.header.searchButton}
          title={t.header.searchButton}
          onClick={onOpenSearch}
        />

        <Button
          className="hide-xs"
          variant="text"
          aria-label={`${t.header.searchButton} (${t.header.searchShortcut})`}
          title={`${t.header.searchButton} (${t.header.searchShortcut})`}
          onClick={onOpenSearch}
        >
          <span className="row-nowrap" style={{ gap: 6 }}>
            <Search size={18} />
            <span>{t.header.searchButton}</span>
          </span>
        </Button>

        <LanguageSwitcher />
        <ThemeToggle />
      </div>
    </header>
  )
}
