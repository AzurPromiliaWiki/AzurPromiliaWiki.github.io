import { lazy, useEffect, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom'
import { DataReadyGate } from '@/components/layout/DataReadyGate'
import { WikiLayout } from '@/components/layout/WikiLayout'
import { I18nProvider } from '@/contexts/I18nContext'
import { ThemeProvider } from '@/contexts/ThemeContext'
import { DUNGEON_SUB_PAGES } from '@/data/dungeonSections'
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
                ) : (
                  <Route index element={withDataGate(<ModuleListPage module={mod.key} />)} />
                )}
                {mod.supportsDetail && (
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
