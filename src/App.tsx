import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom'
import { WikiLayout } from '@/components/layout/WikiLayout'
import { I18nProvider } from '@/contexts/I18nContext'
import { ThemeProvider } from '@/contexts/ThemeContext'
import { WIKI_MODULES } from '@/data'
import { DUNGEON_SUB_PAGES } from '@/data/dungeonSections'
import { HOMESTEAD_SUB_PAGES } from '@/data/homesteadSections'
import { ITEM_SUB_PAGES } from '@/data/itemSections'
import { detectPreferredLocale, isSupportedLocale, type Locale } from '@/i18n'
import { isStringTableLoaded, loadStringTable } from '@/i18n/stringTable'
import { DungeonsHubPage } from '@/pages/DungeonsHubPage'
import { EquipmentPerkDetailPage } from '@/pages/EquipmentPerkDetailPage'
import { EquipmentPerksPage } from '@/pages/EquipmentPerksPage'
import { HomePage } from '@/pages/HomePage'
import { HomesteadHubPage } from '@/pages/HomesteadHubPage'
import { ItemsHubPage } from '@/pages/ItemsHubPage'
import { ModuleDetailPage } from '@/pages/ModuleDetailPage'
import { ModuleListPage } from '@/pages/ModuleListPage'
import { NotFoundPage } from '@/pages/NotFoundPage'

function LocaleGate() {
  const { locale } = useParams<{ locale: string }>()
  const [loadedLocale, setLoadedLocale] = useState<Locale | null>(() =>
    isSupportedLocale(locale) && isStringTableLoaded(locale) ? locale : null,
  )

  useEffect(() => {
    if (!isSupportedLocale(locale)) return
    let cancelled = false
    void loadStringTable(locale).then(() => {
      if (!cancelled) setLoadedLocale(locale)
    })
    return () => {
      cancelled = true
    }
  }, [locale])

  if (!isSupportedLocale(locale)) {
    return <Navigate to={`/${detectPreferredLocale()}`} replace />
  }

  const ready = isStringTableLoaded(locale) || loadedLocale === locale
  if (!ready) {
    return null
  }

  return (
    <I18nProvider locale={locale}>
      <WikiLayout />
    </I18nProvider>
  )
}

function RootRedirect() {
  return <Navigate to={`/${detectPreferredLocale()}`} replace />
}

export function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RootRedirect />} />

          <Route path="/:locale" element={<LocaleGate />}>
            <Route index element={<HomePage />} />

            {WIKI_MODULES.map((mod) => (
              <Route key={mod.key} path={mod.path}>
                {mod.key === 'dungeons' ? (
                  <>
                    <Route index element={<DungeonsHubPage />} />
                    {DUNGEON_SUB_PAGES.map((section) => (
                      <Route
                        key={section.key}
                        path={section.path}
                        element={<ModuleListPage module="dungeons" dungeonSubPage={section.key} />}
                      />
                    ))}
                  </>
                ) : mod.key === 'items' ? (
                  <>
                    <Route index element={<ItemsHubPage />} />
                    {ITEM_SUB_PAGES.map((section) => (
                      <Route
                        key={section.key}
                        path={section.path}
                        element={<ModuleListPage module="items" itemSubPage={section.key} />}
                      />
                    ))}
                  </>
                ) : mod.key === 'homestead' ? (
                  <>
                    <Route index element={<HomesteadHubPage />} />
                    {HOMESTEAD_SUB_PAGES.map((section) => (
                      <Route
                        key={section.key}
                        path={section.path}
                        element={<ModuleListPage module="homestead" homesteadSubPage={section.key} />}
                      />
                    ))}
                  </>
                ) : mod.key === 'equipment' ? (
                  <>
                    <Route index element={<ModuleListPage module="equipment" />} />
                    <Route path="perks" element={<EquipmentPerksPage />} />
                    <Route path="perks/:perkId" element={<EquipmentPerkDetailPage />} />
                  </>
                ) : (
                  <Route index element={<ModuleListPage module={mod.key} />} />
                )}
                {mod.supportsDetail && (
                  <>
                    <Route path=":slug" element={<ModuleDetailPage module={mod.key} />} />
                    <Route path=":slug/:tab" element={<ModuleDetailPage module={mod.key} />} />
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
