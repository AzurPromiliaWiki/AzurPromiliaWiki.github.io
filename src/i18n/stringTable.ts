import { STRING_TABLE_URLS } from 'virtual:string-table-urls'
import type { Locale } from './config'

const loadedTables: Partial<Record<Locale, readonly string[]>> = {}
const inflightRequests: Partial<Record<Locale, Promise<void>>> = {}

export function isStringTableLoaded(locale: Locale): boolean {
  return loadedTables[locale] !== undefined
}

export function loadStringTable(locale: Locale): Promise<void> {
  if (loadedTables[locale] !== undefined) {
    return Promise.resolve()
  }
  const existing = inflightRequests[locale]
  if (existing) {
    return existing
  }
  const url = STRING_TABLE_URLS[locale]
  const promise = fetch(url)
    .then((res) => {
      if (!res.ok) {
        throw new Error(`Failed to load string table for "${locale}": HTTP ${res.status}`)
      }
      return res.json() as Promise<string[]>
    })
    .then((table) => {
      loadedTables[locale] = table
    })
    .finally(() => {
      delete inflightRequests[locale]
    })

  inflightRequests[locale] = promise
  return promise
}

export function getStringFromTable(id: number, locale: Locale): string {
  const table = loadedTables[locale]
  if (!table || id <= 0 || id >= table.length) return ''
  const value = table[id]
  return value && value.trim().length > 0 ? value : ''
}
