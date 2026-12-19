export const SUPPORTED_LOCALES = ['zh', 'ja', 'en'] as const

export type Locale = (typeof SUPPORTED_LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'zh'

export const LOCALE_STORAGE_KEY = 'ap-wiki-locale'

export interface LocaleMeta {
  code: Locale
  htmlLang: string
  nativeLabel: string
  shortLabel: string
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  zh: {
    code: 'zh',
    htmlLang: 'zh-CN',
    nativeLabel: '简体中文',
    shortLabel: '中',
  },
  ja: {
    code: 'ja',
    htmlLang: 'ja-JP',
    nativeLabel: '日本語',
    shortLabel: '日',
  },
  en: {
    code: 'en',
    htmlLang: 'en-US',
    nativeLabel: 'English',
    shortLabel: 'EN',
  },
}

export function isSupportedLocale(value: string | undefined): value is Locale {
  return SUPPORTED_LOCALES.includes(value as Locale)
}

export function detectPreferredLocale(): Locale {
  if (typeof window === 'undefined') return DEFAULT_LOCALE

  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY)
    if (isSupportedLocale(saved ?? undefined)) {
      return saved as Locale
    }
  } catch {
    // ignore storage errors
  }

  const browserLangs = navigator.languages?.length ? navigator.languages : [navigator.language]
  for (const lang of browserLangs) {
    const lower = lang.toLowerCase()
    if (lower.startsWith('zh')) return 'zh'
    if (lower.startsWith('ja')) return 'ja'
    if (lower.startsWith('en')) return 'en'
  }

  return DEFAULT_LOCALE
}
