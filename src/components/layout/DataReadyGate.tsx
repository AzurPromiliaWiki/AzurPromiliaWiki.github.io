import { LoadingIndicator } from 'material/react'
import { Suspense, useEffect, useState, type ReactNode } from 'react'
import { useI18n } from '@/contexts/I18nContext'
import type { Locale } from '@/i18n'
import { isStringTableLoaded, loadStringTable } from '@/i18n/stringTable'

interface DataReadyGateProps {
  children: ReactNode
}

function LoadingFallback() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '64px 0' }}>
      <LoadingIndicator />
    </div>
  )
}

export function DataReadyGate({ children }: DataReadyGateProps) {
  const { locale } = useI18n()
  const [loadedLocale, setLoadedLocale] = useState<Locale | null>(() =>
    isStringTableLoaded(locale) ? locale : null,
  )

  useEffect(() => {
    let cancelled = false
    void loadStringTable(locale).then(() => {
      if (!cancelled) setLoadedLocale(locale)
    })
    return () => {
      cancelled = true
    }
  }, [locale])

  const ready = isStringTableLoaded(locale) || loadedLocale === locale
  if (!ready) {
    return <LoadingFallback />
  }

  return <Suspense fallback={<LoadingFallback />}>{children}</Suspense>
}
