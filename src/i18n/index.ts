import { DEFAULT_LOCALE, type Locale } from './config'
import { en } from './messages/en'
import { ja } from './messages/ja'
import { zh, type TranslationSchema } from './messages/zh'

export const MESSAGES: Record<Locale, TranslationSchema> = {
  zh,
  ja,
  en,
}

/**
 * Multilingual text field used by Wiki content entries.
 * Supports partial translations with automatic fallback.
 */
export type LocalizedText = Partial<Record<Locale, string>> & {
  zh?: string
  ja?: string
  en?: string
}

const FALLBACK_ORDER: Record<Locale, Locale[]> = {
  zh: ['zh', 'en', 'ja'],
  ja: ['ja', 'en', 'zh'],
  en: ['en', 'zh', 'ja'],
}

export function resolveLocalizedText(
  text: LocalizedText | undefined,
  locale: Locale = DEFAULT_LOCALE,
): string {
  if (!text) return ''
  for (const candidate of FALLBACK_ORDER[locale]) {
    const value = text[candidate]
    if (value && value.trim().length > 0) {
      return value
    }
  }
  return ''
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
