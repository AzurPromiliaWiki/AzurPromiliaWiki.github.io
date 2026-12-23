import { DEFAULT_LOCALE, type Locale } from './config'
import { en } from './messages/en'
import { ja } from './messages/ja'
import { zhTw } from './messages/zh-tw'
import { zh, type TranslationSchema } from './messages/zh'
import { getStringFromTable } from './stringTable'

export const MESSAGES: Record<Locale, TranslationSchema> = {
  zh,
  'zh-tw': zhTw,
  ja,
  en,
}

/**
 * Multilingual text field used by Wiki content entries.
 * At build/dev time, the Vite string-table plugin replaces each object with a 1-based stringId
 * resolved against the active locale's string table (`0` represents missing/null text).
 */
export type LocalizedText =
  | number
  | (Partial<Record<Locale, string>> & {
      zh?: string
      'zh-tw'?: string
      ja?: string
      en?: string
    })

export function resolveLocalizedText(
  text: LocalizedText | undefined,
  locale: Locale = DEFAULT_LOCALE,
): string | null {
  if (text === undefined || text === null) return null
  if (typeof text === 'number') {
    return getStringFromTable(text, locale)
  }
  const value = text[locale]
  return value === undefined ? null : value
}

export function formatMessage(template: string, params: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    params[key] !== undefined ? String(params[key]) : `{${key}}`,
  )
}

export {
  DEFAULT_LOCALE,
  LOCALE_META,
  LOCALE_STORAGE_KEY,
  SUPPORTED_LOCALES,
  detectPreferredLocale,
  isSupportedLocale,
} from './config'
export type { Locale, LocaleMeta } from './config'
export type { TranslationSchema } from './messages/zh'
