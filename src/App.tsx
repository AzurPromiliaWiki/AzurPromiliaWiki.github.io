import { lazy, useEffect, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { DataReadyGate } from '@/components/layout/DataReadyGate'
import { WikiLayout } from '@/components/layout/WikiLayout'
import { I18nProvider } from '@/contexts/I18nContext'
import { ThemeProvider } from '@/contexts/ThemeContext'
import { DUNGEON_SUB_PAGES } from '@/data/dungeonSections'
import { CURRENT_EVENT_VERSION } from '@/data/eventSections'
import { HOMESTEAD_SUB_PAGES } from '@/data/homesteadSections'
import { ITEM_SUB_PAGES } from '@/data/itemSections'
import { WIKI_MODULE_METAS } from '@/data/modulesMeta'
import { detectPreferredLocale, isSupportedLocale } from '@/i18n'
import { loadStringTable } from '@/i18n/stringTable'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'

const DungeonsHubPage = lazy(() =>
  import('@/pages/DungeonsHubPage').then((m) => ({ default: m.DungeonsHubPage })),
)
const EquipmentPerkDetailPage = lazy(() =>
  import('@/pages/EquipmentPerkDetailPage').then((m) => ({ default: m.EquipmentPerkDetailPage })),
)
const EquipmentPerksPage = lazy(() =>
  import('@/pages/EquipmentPerksPage').then((m) => ({ default: m.EquipmentPerksPage })),
)
const HomesteadHubPage = lazy(() =>
  import('@/pages/HomesteadHubPage').then((m) => ({ default: m.HomesteadHubPage })),
)
const HomesteadShopPage = lazy(() =>
  import('@/pages/HomesteadShopPage').then((m) => ({ default: m.HomesteadShopPage })),
)
const ItemsHubPage = lazy(() =>
  import('@/pages/ItemsHubPage').then((m) => ({ default: m.ItemsHubPage })),
)
const KiboSystemPage = lazy(() =>
  import('@/pages/KiboSystemPage').then((m) => ({ default: m.KiboSystemPage })),
)
const ModuleDetailPage = lazy(() =>
  import('@/pages/ModuleDetailPage').then((m) => ({ default: m.ModuleDetailPage })),
)
const ModuleListPage = lazy(() =>
  import('@/pages/ModuleListPage').then((m) => ({ default: m.ModuleListPage })),
)
const ShopHubPage = lazy(() =>
  import('@/pages/ShopHubPage').then((m) => ({ default: m.ShopHubPage })),
)
const ShopCatalogPage = lazy(() =>
  import('@/pages/ShopCatalogPage').then((m) => ({ default: m.ShopCatalogPage })),
)
const EventsArchivePage = lazy(() =>
  import('@/pages/EventsArchivePage').then((m) => ({ default: m.EventsArchivePage })),
)
const EventsHubPage = lazy(() =>
  import('@/pages/EventsHubPage').then((m) => ({ default: m.EventsHubPage })),
)
const EventsListPage = lazy(() =>
  import('@/pages/EventsListPage').then((m) => ({ default: m.EventsListPage })),
)
const EventDetailPage = lazy(() =>
  import('@/pages/EventDetailPage').then((m) => ({ default: m.EventDetailPage })),
)
const ExploreHubPage = lazy(() =>
  import('@/pages/ExploreHubPage').then((m) => ({ default: m.ExploreHubPage })),
)
const ExploreAreaPage = lazy(() =>
  import('@/pages/ExploreAreaPage').then((m) => ({ default: m.ExploreAreaPage })),
)
const EnemiesListPage = lazy(() =>
  import('@/pages/EnemiesListPage').then((m) => ({ default: m.EnemiesListPage })),
)
const EnemyDetailPage = lazy(() =>
  import('@/pages/EnemyDetailPage').then((m) => ({ default: m.EnemyDetailPage })),
)

function withDataGate(node: ReactNode) {
  return <DataReadyGate>{node}</DataReadyGate>
}

function LocaleGate() {
  const { locale } = useParams<{ locale: string }>()

  useEffect(() => {
    if (!isSupportedLocale(locale)) return

    // Preload the active locale's string table and game data in the background
    // after the initial shell/homepage has painted.
    const preload = () => {
      void loadStringTable(locale)
      void import('@/data')
    }

    if (typeof window.requestIdleCallback === 'function') {
      const handle = window.requestIdleCallback(preload, { timeout: 1000 })
      return () => window.cancelIdleCallback(handle)
    }
    const timer = window.setTimeout(preload, 0)
    return () => window.clearTimeout(timer)
  }, [locale])

  if (!isSupportedLocale(locale)) {
    return <Navigate to={`/${detectPreferredLocale()}/`} replace />
  }

  return (
    <I18nProvider locale={locale}>
      <WikiLayout />
    </I18nProvider>
  )
}

function CurrentEventsRedirect() {
  const { search } = useLocation()
  return <Navigate to={`../${CURRENT_EVENT_VERSION}${search}`} replace />
}

function RootRedirect() {
  return <Navigate to={`/${detectPreferredLocale()}/`} replace />
}

export function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RootRedirect />} />

          <Route path="/:locale" element={<LocaleGate />}>
            <Route index element={<HomePage />} />

            {WIKI_MODULE_METAS.filter((mod) => mod.key !== 'eggs').map((mod) => (
              <Route key={mod.key} path={mod.path}>
                {mod.key === 'dungeons' ? (
                  <>
                    <Route index element={withDataGate(<DungeonsHubPage />)} />
                    {DUNGEON_SUB_PAGES.map((section) => (
                      <Route
                        key={section.key}
                        path={section.path}
                        element={withDataGate(<ModuleListPage module="dungeons" dungeonSubPage={section.key} />)}
                      />
                    ))}
                  </>
                ) : mod.key === 'items' ? (
                  <>
                    <Route index element={withDataGate(<ItemsHubPage />)} />
                    {ITEM_SUB_PAGES.map((section) => (
                      <Route
                        key={section.key}
                        path={section.path}
                        element={withDataGate(<ModuleListPage module="items" itemSubPage={section.key} />)}
                      />
                    ))}
                  </>
                ) : mod.key === 'homestead' ? (
                  <>
                    <Route index element={withDataGate(<HomesteadHubPage />)} />
                    {HOMESTEAD_SUB_PAGES.map((section) => (
                      <Route
                        key={section.key}
                        path={section.path}
                        element={withDataGate(<ModuleListPage module="homestead" homesteadSubPage={section.key} />)}
                      />
                    ))}
                    <Route path="shop" element={withDataGate(<HomesteadShopPage />)} />
                  </>
                ) : mod.key === 'kibo' ? (
                  <>
                    <Route index element={withDataGate(<ModuleListPage module="kibo" />)} />
                    <Route path="eggs" element={withDataGate(<ModuleListPage module="eggs" />)} />
                    <Route path="eggs/:slug" element={withDataGate(<ModuleDetailPage module="eggs" />)} />
                    <Route path="eggs/:slug/:tab" element={withDataGate(<ModuleDetailPage module="eggs" />)} />
                    <Route path="system" element={withDataGate(<KiboSystemPage />)} />
                  </>
                ) : mod.key === 'equipment' ? (
                  <>
                    <Route index element={withDataGate(<ModuleListPage module="equipment" />)} />
                    <Route path="perks" element={withDataGate(<EquipmentPerksPage />)} />
                    <Route path="perks/:perkId" element={withDataGate(<EquipmentPerkDetailPage />)} />
                  </>
                ) : mod.key === 'shop' ? (
                  <>
                    <Route index element={withDataGate(<ShopHubPage />)} />
                    <Route path="mall" element={withDataGate(<ShopCatalogPage section="mall" />)} />
                    <Route path="exchange" element={withDataGate(<ShopCatalogPage section="exchange" />)} />
                    <Route path="battle-pass" element={<Navigate to={`../events/${CURRENT_EVENT_VERSION}?tab=battle-pass`} replace />} />
                  </>
                ) : mod.key === 'explore' ? (
                  <>
                    <Route index element={withDataGate(<ExploreHubPage />)} />
                    <Route path=":areaSlug" element={withDataGate(<ExploreAreaPage />)} />
                    <Route path=":areaSlug/:tab" element={withDataGate(<ExploreAreaPage />)} />
                  </>
                ) : mod.key === 'enemies' ? (
                  <>
                    <Route index element={<EnemiesListPage />} />
                    <Route path=":slug" element={<EnemyDetailPage />} />
                  </>
                ) : mod.key === 'events' ? (
                  <>
                    <Route index element={withDataGate(<EventsHubPage />)} />
                    <Route path="permanent" element={withDataGate(<EventsListPage key="permanent" section="permanent" />)} />
                    <Route path={CURRENT_EVENT_VERSION} element={withDataGate(<EventsListPage key="current" section="current" />)} />
                    <Route path="current" element={<CurrentEventsRedirect />} />
                    <Route path="archive" element={withDataGate(<EventsArchivePage />)} />
                    <Route path="archive/:version" element={withDataGate(<EventsArchivePage />)} />
                    <Route path=":slug" element={withDataGate(<EventDetailPage />)} />
                  </>
                ) : (
                  <Route index element={withDataGate(<ModuleListPage module={mod.key} />)} />
                )}
                {mod.supportsDetail && mod.key !== 'events' && mod.key !== 'enemies' && (
                  <>
                    <Route path=":slug" element={withDataGate(<ModuleDetailPage module={mod.key} />)} />
                    <Route path=":slug/:tab" element={withDataGate(<ModuleDetailPage module={mod.key} />)} />
                  </>
                )}
              </Route>
            ))}

            <Route path="*" element={<NotFoundPage />} />
          </Route>

          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
