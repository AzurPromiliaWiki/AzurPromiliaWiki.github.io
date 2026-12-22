import { PanelLeftClose } from 'lucide-react'
import { Button, Divider, IconButton, NavigationDrawer, NavigationDrawerItem } from 'material/react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { getModuleIconSvg, ModuleIcon } from '@/components/wiki/ModuleIcon'
import { useI18n } from '@/contexts/I18nContext'
import { DUNGEONS_LIST, EQUIPMENT_SYSTEM, HOMESTEAD_LIST, ITEMS_LIST, WIKI_MODULES } from '@/data'
import { DUNGEON_SUB_PAGES } from '@/data/dungeonSections'
import { HOMESTEAD_SUB_PAGES, matchesHomesteadSubPage } from '@/data/homesteadSections'
import { ITEM_SUB_PAGES, matchesItemSubPage } from '@/data/itemSections'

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

  const activeValue = (() => {
    const dungeonSub = DUNGEON_SUB_PAGES.find((s) => pathname.includes(`/dungeons/${s.path}`))
    if (dungeonSub) return `dungeons/${dungeonSub.path}`
    const itemSub = ITEM_SUB_PAGES.find((s) => pathname.includes(`/items/${s.path}`))
    if (itemSub) return `items/${itemSub.path}`
    const homesteadSub = HOMESTEAD_SUB_PAGES.find((s) => pathname.includes(`/homestead/${s.path}`))
    if (homesteadSub) return `homestead/${homesteadSub.path}`
    if (pathname.includes('/equipment/perks')) return 'equipment/perks'
    return WIKI_MODULES.find((m) => pathname.includes(`/${m.path}`))?.path ?? '__home__'
  })()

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
            {databaseModules.map((mod) => {
              if (mod.key === 'equipment') {
                return (
                  <div key={mod.key} className="stack-sm" style={{ gap: 2 }}>
                    {renderLink(localePath(mod.path), t.nav[mod.key], mod.key, mod.entries.length, true)}
                    {!collapsed && (
                      <div className="stack-sm" style={{ gap: 1, paddingLeft: 26 }}>
                        <NavLink
                          to={localePath('equipment/perks')}
                          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                          style={{ fontSize: 13, minHeight: 32, padding: '4px 10px' }}
                        >
                          <span className="truncate" style={{ flex: 1 }}>
                            {t.detail.equipmentPerksTitle}
                          </span>
                          <span className="md-pill" style={{ fontSize: 11 }}>
                            {EQUIPMENT_SYSTEM.skillEntryDefinitions.length}
                          </span>
                        </NavLink>
                      </div>
                    )}
                  </div>
                )
              }
              if (mod.key === 'dungeons') {
                return (
                  <div key={mod.key} className="stack-sm" style={{ gap: 2 }}>
                    {renderLink(localePath(mod.path), t.nav[mod.key], mod.key, mod.entries.length, true)}
                    {!collapsed && (
                      <div className="stack-sm" style={{ gap: 1, paddingLeft: 26 }}>
                        {DUNGEON_SUB_PAGES.map((section) => {
                          const count = DUNGEONS_LIST.filter((e) => section.categories.includes(e.category)).length
                          return (
                            <NavLink
                              key={section.key}
                              to={localePath(`dungeons/${section.path}`)}
                              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                              style={{ fontSize: 13, minHeight: 32, padding: '4px 10px' }}
                            >
                              <span className="truncate" style={{ flex: 1 }}>
                                {t.dungeonSubPages[section.key].title}
                              </span>
                              <span className="md-pill" style={{ fontSize: 11 }}>{count}</span>
                            </NavLink>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              }
              if (mod.key === 'items') {
                return (
                  <div key={mod.key} className="stack-sm" style={{ gap: 2 }}>
                    {renderLink(localePath(mod.path), t.nav[mod.key], mod.key, mod.entries.length, true)}
                    {!collapsed && (
                      <div className="stack-sm" style={{ gap: 1, paddingLeft: 26 }}>
                        {ITEM_SUB_PAGES.map((section) => {
                          const count = ITEMS_LIST.filter((e) => matchesItemSubPage(e, section)).length
                          return (
                            <NavLink
                              key={section.key}
                              to={localePath(`items/${section.path}`)}
                              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                              style={{ fontSize: 13, minHeight: 32, padding: '4px 10px' }}
                            >
                              <span className="truncate" style={{ flex: 1 }}>
                                {t.itemSubPages[section.key].title}
                              </span>
                              <span className="md-pill" style={{ fontSize: 11 }}>{count}</span>
                            </NavLink>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              }
              if (mod.key === 'homestead') {
                return (
                  <div key={mod.key} className="stack-sm" style={{ gap: 2 }}>
                    {renderLink(localePath(mod.path), t.nav[mod.key], mod.key, mod.entries.length, true)}
                    {!collapsed && (
                      <div className="stack-sm" style={{ gap: 1, paddingLeft: 26 }}>
                        {HOMESTEAD_SUB_PAGES.map((section) => {
                          const count = HOMESTEAD_LIST.filter((e) => matchesHomesteadSubPage(e, section)).length
                          return (
                            <NavLink
                              key={section.key}
                              to={localePath(`homestead/${section.path}`)}
                              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                              style={{ fontSize: 13, minHeight: 32, padding: '4px 10px' }}
                            >
                              <span className="truncate" style={{ flex: 1 }}>
                                {t.homesteadSubPages[section.key].title}
                              </span>
                              <span className="md-pill" style={{ fontSize: 11 }}>{count}</span>
                            </NavLink>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              }
              return renderLink(localePath(mod.path), t.nav[mod.key], mod.key, mod.entries.length)
            })}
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
            <Button variant="text" onClick={onToggleCollapse} style={{ width: '100%' }}>
              <span className="row-nowrap" style={{ gap: 8 }}>
                <PanelLeftClose size={18} />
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
        {databaseModules.map((mod) => {
          if (mod.key === 'equipment') {
            return [
              <NavigationDrawerItem
                key={mod.key}
                value={mod.path}
                label={t.nav[mod.key]}
                icon={getModuleIconSvg(mod.key)}
                badge={String(mod.entries.length)}
              />,
              <NavigationDrawerItem
                key="equipment-perks"
                value="equipment/perks"
                label={`  ${t.detail.equipmentPerksTitle}`}
                badge={String(EQUIPMENT_SYSTEM.skillEntryDefinitions.length)}
              />,
            ]
          }
          if (mod.key === 'dungeons') {
            return [
              <NavigationDrawerItem
                key={mod.key}
                value={mod.path}
                label={t.nav[mod.key]}
                icon={getModuleIconSvg(mod.key)}
                badge={String(mod.entries.length)}
              />,
              ...DUNGEON_SUB_PAGES.map((section) => {
                const count = DUNGEONS_LIST.filter((e) => section.categories.includes(e.category)).length
                return (
                  <NavigationDrawerItem
                    key={`${mod.key}-${section.key}`}
                    value={`dungeons/${section.path}`}
                    label={`  ${t.dungeonSubPages[section.key].title}`}
                    badge={String(count)}
                  />
                )
              }),
            ]
          }
          if (mod.key === 'items') {
            return [
              <NavigationDrawerItem
                key={mod.key}
                value={mod.path}
                label={t.nav[mod.key]}
                icon={getModuleIconSvg(mod.key)}
                badge={String(mod.entries.length)}
              />,
              ...ITEM_SUB_PAGES.map((section) => {
                const count = ITEMS_LIST.filter((e) => matchesItemSubPage(e, section)).length
                return (
                  <NavigationDrawerItem
                    key={`${mod.key}-${section.key}`}
                    value={`items/${section.path}`}
                    label={`  ${t.itemSubPages[section.key].title}`}
                    badge={String(count)}
                  />
                )
              }),
            ]
          }
          if (mod.key === 'homestead') {
            return [
              <NavigationDrawerItem
                key={mod.key}
                value={mod.path}
                label={t.nav[mod.key]}
                icon={getModuleIconSvg(mod.key)}
                badge={String(mod.entries.length)}
              />,
              ...HOMESTEAD_SUB_PAGES.map((section) => {
                const count = HOMESTEAD_LIST.filter((e) => matchesHomesteadSubPage(e, section)).length
                return (
                  <NavigationDrawerItem
                    key={`${mod.key}-${section.key}`}
                    value={`homestead/${section.path}`}
                    label={`  ${t.homesteadSubPages[section.key].title}`}
                    badge={String(count)}
                  />
                )
              }),
            ]
          }
          return (
            <NavigationDrawerItem
              key={mod.key}
              value={mod.path}
              label={t.nav[mod.key]}
              icon={getModuleIconSvg(mod.key)}
              badge={String(mod.entries.length)}
            />
          )
        })}
      </NavigationDrawer>
    </>
  )
}
