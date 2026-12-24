import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  LOCALE_META,
  LOCALE_STORAGE_KEY,
  MESSAGES,
  type Locale,
  type TranslationSchema,
} from '@/i18n'

interface I18nContextValue {
  locale: Locale
  t: TranslationSchema
  switchLocale: (nextLocale: Locale) => void
  localePath: (path?: string) => string
}

const I18nContext = createContext<I18nContextValue | null>(null)

interface I18nProviderProps {
  locale: Locale
  children: ReactNode
}

export function I18nProvider({ locale, children }: I18nProviderProps) {
  const navigate = useNavigate()
  const location = useLocation()

  const t = MESSAGES[locale]

  useEffect(() => {
    document.documentElement.lang = LOCALE_META[locale].htmlLang
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale)
    } catch {
      // ignore storage errors
    }
  }, [locale])

  const localePath = useCallback(
    (path = '') => {
      const match = path.match(/^([^?#]*)(\?[^#]*)?(#.*)?$/)
      const pathname = (match?.[1] ?? path).replace(/^\/+|\/+$/g, '')
      const search = match?.[2] ?? ''
      const hash = match?.[3] ?? ''
      const base = pathname ? `/${locale}/${pathname}/` : `/${locale}/`
      return `${base}${search}${hash}`
    },
    [locale],
  )

  const switchLocale = useCallback(
    (nextLocale: Locale) => {
      if (nextLocale === locale) return
      const segments = location.pathname.split('/').filter(Boolean)
      const rest = segments.slice(1).join('/')
      const nextPath = rest ? `/${nextLocale}/${rest}/` : `/${nextLocale}/`
      navigate(`${nextPath}${location.search}${location.hash}`)
    },
    [locale, location.hash, location.pathname, location.search, navigate],
  )

  const value = useMemo(
    () => ({ locale, t, switchLocale, localePath }),
    [locale, t, switchLocale, localePath],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext)
  if (!ctx) {
    throw new Error('useI18n must be used within an I18nProvider')
  }
  return ctx
}
