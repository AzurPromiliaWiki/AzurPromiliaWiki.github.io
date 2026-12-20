import { PanelLeftClose } from 'lucide-react'
import { Button, Divider, IconButton, NavigationDrawer, NavigationDrawerItem } from 'material/react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { getModuleIconSvg, ModuleIcon } from '@/components/wiki/ModuleIcon'
import { useI18n } from '@/contexts/I18nContext'
import { WIKI_MODULES } from '@/data'

const EXPAND_SVG =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="fill:none"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/><polyline points="14 9 17 12 14 15"/></svg>'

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
  const { pathname } = useLocation()
  const navigate = useNavigate()

  const databaseModules = WIKI_MODULES.filter((m) => m.group === 'database')
  const worldModules = WIKI_MODULES.filter((m) => m.group === 'world')

  const activeValue =
    WIKI_MODULES.find((m) => pathname.includes(`/${m.path}`))?.path ?? '__home__'

  const renderLink = (
    to: string,
    label: string,
    module: Parameters<typeof ModuleIcon>[0]['module'],
    count?: number,
    end = false,
  ) => (
    <NavLink
      key={to}
      to={to}
      end={end}
      title={collapsed ? label : undefined}
      className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
      style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}
    >
      <ModuleIcon module={module} size={18} style={{ flexShrink: 0 }} />
      {!collapsed && <span className="truncate" style={{ flex: 1 }}>{label}</span>}
      {!collapsed && count !== undefined && <span className="md-pill">{count}</span>}
    </NavLink>
  )

  return (
    <>
      <aside className={`app-sidebar${collapsed ? ' collapsed' : ''}`}>
        <nav className="stack" style={{ flex: 1, overflowY: 'auto', padding: 10 }}>
          <div className="stack-sm" style={{ gap: 2 }}>
            {renderLink(localePath(), t.nav.home, 'home', undefined, true)}
          </div>

          <Divider />

          <div className="stack-sm" style={{ gap: 2 }}>
            {databaseModules.map((mod) =>
              renderLink(localePath(mod.path), t.nav[mod.key], mod.key, mod.entries.length),
            )}
          </div>

          <Divider />

          <div className="stack-sm" style={{ gap: 2 }}>
            {worldModules.map((mod) =>
              renderLink(localePath(mod.path), t.nav[mod.key], mod.key, mod.entries.length),
            )}
          </div>
        </nav>

        <Divider />

        <div style={{ padding: 8, display: 'flex', justifyContent: 'center' }}>
          {collapsed ? (
            <IconButton
              icon={EXPAND_SVG}
              aria-label={t.nav.expandSidebar}
              title={t.nav.expandSidebar}
              onClick={onToggleCollapse}
            />
          ) : (
            <Button variant="text" size="xs" onClick={onToggleCollapse} style={{ width: '100%' }}>
              <span className="row-nowrap" style={{ gap: 8 }}>
                <PanelLeftClose size={16} />
                <span>{t.nav.collapseSidebar}</span>
              </span>
            </Button>
          )}
        </div>
      </aside>

      <NavigationDrawer
        modal
        open={mobileOpen}
        headline={t.site.name}
        value={activeValue}
        onClose={onCloseMobile}
        onChange={(e) => {
          const val = e.detail.value
          navigate(val === '__home__' ? localePath() : localePath(val))
          onCloseMobile()
        }}
      >
        <NavigationDrawerItem value="__home__" label={t.nav.home} icon={getModuleIconSvg('home')} />
        <NavigationDrawerItem type="divider" />
        {databaseModules.map((mod) => (
          <NavigationDrawerItem
            key={mod.key}
            value={mod.path}
            label={t.nav[mod.key]}
            icon={getModuleIconSvg(mod.key)}
            badge={String(mod.entries.length)}
          />
        ))}
        <NavigationDrawerItem type="divider" />
        {worldModules.map((mod) => (
          <NavigationDrawerItem
            key={mod.key}
            value={mod.path}
            label={t.nav[mod.key]}
            icon={getModuleIconSvg(mod.key)}
            badge={String(mod.entries.length)}
          />
        ))}
      </NavigationDrawer>
    </>
  )
}
