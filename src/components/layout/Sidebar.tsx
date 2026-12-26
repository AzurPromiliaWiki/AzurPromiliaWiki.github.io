import { PanelLeftClose } from 'lucide-react'
import { Button, Divider, IconButton, NavigationDrawer, NavigationDrawerItem } from 'material/react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { getModuleIconSvg, ModuleIcon } from '@/components/wiki/ModuleIcon'
import { useI18n } from '@/contexts/I18nContext'
import { DUNGEON_SUB_PAGES } from '@/data/dungeonSections'
import { EVENT_SUB_PAGES, getEventSubPagePath } from '@/data/eventSections'
import { EXPLORE_NAV_GROUPS } from '@/data/exploreSections'
import { HOMESTEAD_SUB_PAGES } from '@/data/homesteadSections'
import { ITEM_SUB_PAGES } from '@/data/itemSections'
import { SHOP_SUB_PAGES } from '@/data/shopSections'
import { WIKI_MODULE_METAS } from '@/data/modulesMeta'
import { resolveLocalizedText } from '@/i18n'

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
  const { locale, t, localePath } = useI18n()
  const { pathname } = useLocation()
  const navigate = useNavigate()

  const databaseModules = WIKI_MODULE_METAS.filter(
    (m) => m.group === 'database' && m.key !== 'eggs' && m.key !== 'gacha',
  )

  const activeValue = (() => {
    const dungeonSub = DUNGEON_SUB_PAGES.find((s) => pathname.includes(`/dungeons/${s.path}`))
    if (dungeonSub) return `dungeons/${dungeonSub.path}`
    const itemSub = ITEM_SUB_PAGES.find((s) => pathname.includes(`/items/${s.path}`))
    if (itemSub) return `items/${itemSub.path}`
    const homesteadSub = HOMESTEAD_SUB_PAGES.find((s) => pathname.includes(`/homestead/${s.path}`))
    if (homesteadSub) return `homestead/${homesteadSub.path}`
    if (pathname.includes('/homestead/shop')) return 'homestead/shop'
    const shopSub = SHOP_SUB_PAGES.find((s) => pathname.includes(`/shop/${s.path}`))
    if (shopSub) return `shop/${shopSub.path}`
    const eventSub = EVENT_SUB_PAGES.find((s) =>
      pathname.includes(`/events/${getEventSubPagePath(s.key)}`),
    )
    if (eventSub) return `events/${getEventSubPagePath(eventSub.key)}`
    const exploreGroup = EXPLORE_NAV_GROUPS.find(
      (g) =>
        pathname.includes(`/explore/${g.slug}/`) ||
        pathname.endsWith(`/explore/${g.slug}`) ||
        (g.children ?? []).some(
          (c) => pathname.includes(`/explore/${c.slug}/`) || pathname.endsWith(`/explore/${c.slug}`),
        ),
    )
    if (exploreGroup) return `explore/${exploreGroup.slug}`
    if (pathname.includes('/kibo/eggs')) return 'kibo/eggs'
    if (pathname.includes('/kibo/system')) return 'kibo/system'
    if (pathname.includes('/equipment/perks')) return 'equipment/perks'
    return databaseModules.find((m) => pathname.includes(`/${m.path}`))?.path ?? '__home__'
  })()

  const renderLink = (
    to: string,
    label: string,
    module: Parameters<typeof ModuleIcon>[0]['module'],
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
    </NavLink>
  )

  return (
    <>
      <aside className={`app-sidebar${collapsed ? ' collapsed' : ''}`}>
        <nav className="stack" style={{ flex: 1, overflowY: 'auto', padding: 10 }}>
          <div className="stack-sm" style={{ gap: 2 }}>
            {renderLink(localePath(), t.nav.home, 'home', true)}
          </div>

          <Divider />

          <div className="stack-sm" style={{ gap: 2 }}>
            {databaseModules.map((mod) => {
              if (mod.key === 'kibo') {
                return (
                  <div key={mod.key} className="stack-sm" style={{ gap: 2 }}>
                    {renderLink(localePath(mod.path), t.nav[mod.key], mod.key, true)}
                    {!collapsed && (
                      <div className="stack-sm" style={{ gap: 1, paddingLeft: 26 }}>
                        <NavLink
                          to={localePath('kibo/eggs')}
                          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                          style={{ fontSize: 13, minHeight: 32, padding: '4px 10px' }}
                        >
                          <span className="truncate" style={{ flex: 1 }}>
                            {t.nav.eggs}
                          </span>
                        </NavLink>
                        <NavLink
                          to={localePath('kibo/system')}
                          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                          style={{ fontSize: 13, minHeight: 32, padding: '4px 10px' }}
                        >
                          <span className="truncate" style={{ flex: 1 }}>
                            {t.detail.kiboSystemRefTitle}
                          </span>
                        </NavLink>
                      </div>
                    )}
                  </div>
                )
              }
              if (mod.key === 'equipment') {
                return (
                  <div key={mod.key} className="stack-sm" style={{ gap: 2 }}>
                    {renderLink(localePath(mod.path), t.nav[mod.key], mod.key, true)}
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
                        </NavLink>
                      </div>
                    )}
                  </div>
                )
              }
              if (mod.key === 'dungeons') {
                return (
                  <div key={mod.key} className="stack-sm" style={{ gap: 2 }}>
                    {renderLink(localePath(mod.path), t.nav[mod.key], mod.key, true)}
                    {!collapsed && (
                      <div className="stack-sm" style={{ gap: 1, paddingLeft: 26 }}>
                        {DUNGEON_SUB_PAGES.map((section) => (
                          <NavLink
                            key={section.key}
                            to={localePath(`dungeons/${section.path}`)}
                            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                            style={{ fontSize: 13, minHeight: 32, padding: '4px 10px' }}
                          >
                            <span className="truncate" style={{ flex: 1 }}>
                              {t.dungeonSubPages[section.key].title}
                            </span>
                          </NavLink>
                        ))}
                      </div>
                    )}
                  </div>
                )
              }
              if (mod.key === 'items') {
                return (
                  <div key={mod.key} className="stack-sm" style={{ gap: 2 }}>
                    {renderLink(localePath(mod.path), t.nav[mod.key], mod.key, true)}
                    {!collapsed && (
                      <div className="stack-sm" style={{ gap: 1, paddingLeft: 26 }}>
                        {ITEM_SUB_PAGES.map((section) => (
                          <NavLink
                            key={section.key}
                            to={localePath(`items/${section.path}`)}
                            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                            style={{ fontSize: 13, minHeight: 32, padding: '4px 10px' }}
                          >
                            <span className="truncate" style={{ flex: 1 }}>
                              {t.itemSubPages[section.key].title}
                            </span>
                          </NavLink>
                        ))}
                      </div>
                    )}
                  </div>
                )
              }
              if (mod.key === 'homestead') {
                return (
                  <div key={mod.key} className="stack-sm" style={{ gap: 2 }}>
                    {renderLink(localePath(mod.path), t.nav[mod.key], mod.key, true)}
                    {!collapsed && (
                      <div className="stack-sm" style={{ gap: 1, paddingLeft: 26 }}>
                        {HOMESTEAD_SUB_PAGES.map((section) => (
                          <NavLink
                            key={section.key}
                            to={localePath(`homestead/${section.path}`)}
                            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                            style={{ fontSize: 13, minHeight: 32, padding: '4px 10px' }}
                          >
                            <span className="truncate" style={{ flex: 1 }}>
                              {t.homesteadSubPages[section.key].title}
                            </span>
                          </NavLink>
                        ))}
                        <NavLink
                          to={localePath('homestead/shop')}
                          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                          style={{ fontSize: 13, minHeight: 32, padding: '4px 10px' }}
                        >
                          <span className="truncate" style={{ flex: 1 }}>
                            {t.homesteadShop.title}
                          </span>
                        </NavLink>
                      </div>
                    )}
                  </div>
                )
              }
              if (mod.key === 'events') {
                return (
                  <div key={mod.key} className="stack-sm" style={{ gap: 2 }}>
                    {renderLink(localePath(mod.path), t.nav[mod.key], mod.key, true)}
                    {!collapsed && (
                      <div className="stack-sm" style={{ gap: 1, paddingLeft: 26 }}>
                        {EVENT_SUB_PAGES.map((section) => (
                          <NavLink
                            key={section.key}
                            to={localePath(`events/${getEventSubPagePath(section.key)}`)}
                            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                            style={{ fontSize: 13, minHeight: 32, padding: '4px 10px' }}
                          >
                            <span className="truncate" style={{ flex: 1 }}>
                              {t.events.subPages[section.key].title}
                            </span>
                          </NavLink>
                        ))}
                      </div>
                    )}
                  </div>
                )
              }
              if (mod.key === 'shop') {
                return (
                  <div key={mod.key} className="stack-sm" style={{ gap: 2 }}>
                    {renderLink(localePath(mod.path), t.nav[mod.key], mod.key, true)}
                    {!collapsed && (
                      <div className="stack-sm" style={{ gap: 1, paddingLeft: 26 }}>
                        {SHOP_SUB_PAGES.map((section) => (
                          <NavLink
                            key={section.key}
                            to={localePath(`shop/${section.path}`)}
                            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                            style={{ fontSize: 13, minHeight: 32, padding: '4px 10px' }}
                          >
                            <span className="truncate" style={{ flex: 1 }}>
                              {t.shopSubPages[section.key].title}
                            </span>
                          </NavLink>
                        ))}
                      </div>
                    )}
                  </div>
                )
              }
              if (mod.key === 'explore') {
                return (
                  <div key={mod.key} className="stack-sm" style={{ gap: 2 }}>
                    {renderLink(localePath(mod.path), t.nav[mod.key], mod.key, true)}
                    {!collapsed && (
                      <div className="stack-sm" style={{ gap: 1, paddingLeft: 26 }}>
                        {EXPLORE_NAV_GROUPS.map((group) => {
                          const groupLabel = resolveLocalizedText(group.label, locale) ?? group.slug
                          const isGroupActive =
                            pathname.includes(`/explore/${group.slug}/`) ||
                            pathname.endsWith(`/explore/${group.slug}`)
                          return (
                            <div key={group.slug} className="stack-sm" style={{ gap: 1 }}>
                              <NavLink
                                to={localePath(`explore/${group.slug}`)}
                                className={() => `nav-item${isGroupActive ? ' active' : ''}`}
                                style={{ fontSize: 13, minHeight: 32, padding: '4px 10px' }}
                              >
                                <span className="truncate" style={{ flex: 1 }}>
                                  {groupLabel}
                                </span>
                              </NavLink>
                              {group.children && group.children.length > 0 && (
                                <div
                                  className="stack-sm"
                                  style={{
                                    gap: 1,
                                    paddingLeft: 14,
                                    marginLeft: 10,
                                    borderLeft: '1px solid var(--mtrl-sys-color-outline-variant)',
                                  }}
                                >
                                  {group.children.map((child) => {
                                    const isChildActive =
                                      pathname.includes(`/explore/${child.slug}/`) ||
                                      pathname.endsWith(`/explore/${child.slug}`)
                                    return (
                                      <NavLink
                                        key={child.slug}
                                        to={localePath(`explore/${child.slug}`)}
                                        className={() => `nav-item${isChildActive ? ' active' : ''}`}
                                        style={{ fontSize: 12.5, minHeight: 28, padding: '3px 10px' }}
                                      >
                                        <span className="truncate" style={{ flex: 1 }}>
                                          {resolveLocalizedText(child.label, locale) ?? child.slug}
                                        </span>
                                      </NavLink>
                                    )
                                  })}
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              }
              return renderLink(localePath(mod.path), t.nav[mod.key], mod.key)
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
          if (mod.key === 'kibo') {
            return (
              <NavigationDrawerItem
                key={mod.key}
                value={mod.path}
                label={t.nav[mod.key]}
                icon={getModuleIconSvg(mod.key)}
                selectable
              >
                <NavigationDrawerItem value="kibo/eggs" label={t.nav.eggs} />
                <NavigationDrawerItem value="kibo/system" label={t.detail.kiboSystemRefTitle} />
              </NavigationDrawerItem>
            )
          }
          if (mod.key === 'equipment') {
            return (
              <NavigationDrawerItem
                key={mod.key}
                value={mod.path}
                label={t.nav[mod.key]}
                icon={getModuleIconSvg(mod.key)}
                selectable
              >
                <NavigationDrawerItem
                  value="equipment/perks"
                  label={t.detail.equipmentPerksTitle}
                />
              </NavigationDrawerItem>
            )
          }
          if (mod.key === 'dungeons') {
            return (
              <NavigationDrawerItem
                key={mod.key}
                value={mod.path}
                label={t.nav[mod.key]}
                icon={getModuleIconSvg(mod.key)}
                selectable
              >
                {DUNGEON_SUB_PAGES.map((section) => (
                  <NavigationDrawerItem
                    key={`${mod.key}-${section.key}`}
                    value={`dungeons/${section.path}`}
                    label={t.dungeonSubPages[section.key].title}
                  />
                ))}
              </NavigationDrawerItem>
            )
          }
          if (mod.key === 'items') {
            return (
              <NavigationDrawerItem
                key={mod.key}
                value={mod.path}
                label={t.nav[mod.key]}
                icon={getModuleIconSvg(mod.key)}
                selectable
              >
                {ITEM_SUB_PAGES.map((section) => (
                  <NavigationDrawerItem
                    key={`${mod.key}-${section.key}`}
                    value={`items/${section.path}`}
                    label={t.itemSubPages[section.key].title}
                  />
                ))}
              </NavigationDrawerItem>
            )
          }
          if (mod.key === 'homestead') {
            return (
              <NavigationDrawerItem
                key={mod.key}
                value={mod.path}
                label={t.nav[mod.key]}
                icon={getModuleIconSvg(mod.key)}
                selectable
              >
                {HOMESTEAD_SUB_PAGES.map((section) => (
                  <NavigationDrawerItem
                    key={`${mod.key}-${section.key}`}
                    value={`homestead/${section.path}`}
                    label={t.homesteadSubPages[section.key].title}
                  />
                ))}
                <NavigationDrawerItem value="homestead/shop" label={t.homesteadShop.title} />
              </NavigationDrawerItem>
            )
          }
          if (mod.key === 'events') {
            return (
              <NavigationDrawerItem
                key={mod.key}
                value={mod.path}
                label={t.nav[mod.key]}
                icon={getModuleIconSvg(mod.key)}
                selectable
              >
                {EVENT_SUB_PAGES.map((section) => (
                  <NavigationDrawerItem
                    key={`${mod.key}-${section.key}`}
                    value={`events/${getEventSubPagePath(section.key)}`}
                    label={t.events.subPages[section.key].title}
                  />
                ))}
              </NavigationDrawerItem>
            )
          }
          if (mod.key === 'shop') {
            return (
              <NavigationDrawerItem
                key={mod.key}
                value={mod.path}
                label={t.nav[mod.key]}
                icon={getModuleIconSvg(mod.key)}
                selectable
              >
                {SHOP_SUB_PAGES.map((section) => (
                  <NavigationDrawerItem
                    key={`${mod.key}-${section.key}`}
                    value={`shop/${section.path}`}
                    label={t.shopSubPages[section.key].title}
                  />
                ))}
              </NavigationDrawerItem>
            )
          }
          if (mod.key === 'explore') {
            return (
              <NavigationDrawerItem
                key={mod.key}
                value={mod.path}
                label={t.nav[mod.key]}
                icon={getModuleIconSvg(mod.key)}
                selectable
              >
                {EXPLORE_NAV_GROUPS.map((group) => (
                  <NavigationDrawerItem
                    key={`${mod.key}-${group.slug}`}
                    value={`explore/${group.slug}`}
                    label={resolveLocalizedText(group.label, locale) ?? group.slug}
                  />
                ))}
              </NavigationDrawerItem>
            )
          }
          return (
            <NavigationDrawerItem
              key={mod.key}
              value={mod.path}
              label={t.nav[mod.key]}
              icon={getModuleIconSvg(mod.key)}
            />
          )
        })}
      </NavigationDrawer>
    </>
  )
}
