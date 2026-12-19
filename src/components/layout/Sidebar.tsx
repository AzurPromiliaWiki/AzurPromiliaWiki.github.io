import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { ModuleIcon } from '@/components/wiki/ModuleIcon'
import { useI18n } from '@/contexts/I18nContext'
import { WIKI_MODULES } from '@/data'

interface SidebarProps {
  collapsed: boolean
  onToggleCollapse: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const { t, localePath } = useI18n()

  const databaseModules = WIKI_MODULES.filter((m) => m.group === 'database')
  const worldModules = WIKI_MODULES.filter((m) => m.group === 'world')

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-celestial-50 text-celestial-700 shadow-2xs ring-1 ring-celestial-200/70 dark:bg-celestial-500/15 dark:text-celestial-300 dark:ring-celestial-500/25'
        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-slate-50'
    }`

  const renderNavContent = (isCompact: boolean, onNavigate?: () => void) => (
    <nav className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-4">
      {/* Overview */}
      <div>
        {!isCompact && (
          <div className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500">
            {t.nav.groups.overview}
          </div>
        )}
        <NavLink
          to={localePath()}
          end
          onClick={onNavigate}
          title={isCompact ? t.nav.home : undefined}
          className={navLinkClass}
        >
          <ModuleIcon module="home" className="h-4.5 w-4.5 shrink-0" />
          {!isCompact && <span className="truncate">{t.nav.home}</span>}
        </NavLink>
      </div>

      {/* Database */}
      <div>
        {!isCompact && (
          <div className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500">
            {t.nav.groups.database}
          </div>
        )}
        <div className="space-y-1">
          {databaseModules.map((mod) => (
            <NavLink
              key={mod.key}
              to={localePath(mod.path)}
              onClick={onNavigate}
              title={isCompact ? t.nav[mod.key] : undefined}
              className={navLinkClass}
            >
              <ModuleIcon module={mod.key} className="h-4.5 w-4.5 shrink-0" />
              {!isCompact && (
                <>
                  <span className="flex-1 truncate">{t.nav[mod.key]}</span>
                  <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-400 dark:bg-slate-800/90 dark:text-slate-500">
                    {mod.entries.length}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </div>

      {/* World & Systems */}
      <div>
        {!isCompact && (
          <div className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500">
            {t.nav.groups.world}
          </div>
        )}
        <div className="space-y-1">
          {worldModules.map((mod) => (
            <NavLink
              key={mod.key}
              to={localePath(mod.path)}
              onClick={onNavigate}
              title={isCompact ? t.nav[mod.key] : undefined}
              className={navLinkClass}
            >
              <ModuleIcon module={mod.key} className="h-4.5 w-4.5 shrink-0" />
              {!isCompact && (
                <>
                  <span className="flex-1 truncate">{t.nav[mod.key]}</span>
                  <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-400 dark:bg-slate-800/90 dark:text-slate-500">
                    {mod.entries.length}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  )

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside
        className={`sticky top-16 hidden h-[calc(100vh-4rem)] shrink-0 flex-col border-r border-slate-200/70 bg-white/60 backdrop-blur-md transition-[width] duration-200 lg:flex dark:border-slate-800/80 dark:bg-slate-950/40 ${
          collapsed ? 'w-[68px]' : 'w-64'
        }`}
      >
        {renderNavContent(collapsed)}

        <div className="border-t border-slate-200/70 p-2.5 dark:border-slate-800/80">
          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? t.nav.expandSidebar : t.nav.collapseSidebar}
            className="flex w-full items-center justify-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4" />
                <span>{t.nav.collapseSidebar}</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex bg-slate-950/45 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        >
          <aside
            className="flex h-full w-72 max-w-[82vw] flex-col border-r border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-950"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex h-16 items-center justify-between border-b border-slate-200/80 px-4 dark:border-slate-800">
              <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {t.site.name}
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label={t.nav.closeMenu}
                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderNavContent(false, onCloseMobile)}
          </aside>
        </div>
      )}
    </>
  )
}
