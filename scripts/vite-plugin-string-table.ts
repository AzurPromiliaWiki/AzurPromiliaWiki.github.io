import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import type { Plugin, ViteDevServer } from 'vite'

const LOCALES = ['zh', 'zh-tw', 'ja', 'en'] as const
type LocaleCode = (typeof LOCALES)[number]
const LOCALE_SET = new Set<string>(LOCALES)

const VIRTUAL_MODULE_ID = 'virtual:string-table-urls'
const RESOLVED_VIRTUAL_ID = `\0${VIRTUAL_MODULE_ID}`

/** Object keys whose `{ zh, ja, en, ... }` value is NOT a single-locale translated string. */
const PRESERVED_KEYS = new Set(['cv'])

interface BuiltStringTables {
  strippedByPath: Map<string, string>
  tableJsonByLocale: Record<LocaleCode, string>
  assetPathByLocale: Record<LocaleCode, string>
  uniqueCount: number
  occurrenceCount: number
}

function buildStringTables(dataDir: string): BuiltStringTables {
  const stringIdBySignature = new Map<string, number>()
  const tables: Record<LocaleCode, Array<string | null>> = {
    zh: [null],
    'zh-tw': [null],
    ja: [null],
    en: [null],
  }

  let occurrenceCount = 0

  function extract(value: unknown, parentKey?: string): unknown {
    if (Array.isArray(value)) {
      return value.map((item) => extract(item, parentKey))
    }
    if (value !== null && typeof value === 'object') {
      if (parentKey && PRESERVED_KEYS.has(parentKey)) {
        return value
      }
      const record = value as Record<string, unknown>
      const keys = Object.keys(record)

      if (keys.length === 0 && parentKey === 'summary') {
        return 0
      }

      if (
        keys.length > 0 &&
        keys.every((k) => LOCALE_SET.has(k) && typeof record[k] === 'string')
      ) {
        occurrenceCount++
        const zh = (record.zh as string | undefined) ?? null
        const zhTw = (record['zh-tw'] as string | undefined) ?? null
        const ja = (record.ja as string | undefined) ?? null
        const en = (record.en as string | undefined) ?? null
        const sig = JSON.stringify([zh, zhTw, ja, en])
        let id = stringIdBySignature.get(sig)
        if (id === undefined) {
          id = tables.zh.length
          stringIdBySignature.set(sig, id)
          tables.zh.push(zh)
          tables['zh-tw'].push(zhTw)
          tables.ja.push(ja)
          tables.en.push(en)
        }
        return id
      }

      const out: Record<string, unknown> = {}
      for (const k of keys) {
        out[k] = extract(record[k], k)
      }
      return out
    }
    return value
  }

  const strippedByPath = new Map<string, string>()
  const files = readdirSync(dataDir)
    .filter((f) => f.endsWith('.json') && f !== 'manifest.json')
    .sort()

  for (const file of files) {
    const absPath = path.resolve(dataDir, file)
    const raw = JSON.parse(readFileSync(absPath, 'utf8')) as unknown
    const stripped = extract(raw)
    strippedByPath.set(absPath, JSON.stringify(stripped))
  }

  const tableJsonByLocale = {} as Record<LocaleCode, string>
  const assetPathByLocale = {} as Record<LocaleCode, string>

  for (const locale of LOCALES) {
    const json = JSON.stringify(tables[locale])
    const hash = createHash('sha256').update(json).digest('hex').slice(0, 8)
    tableJsonByLocale[locale] = json
    assetPathByLocale[locale] = `data/strings/${locale}.${hash}.json`
  }

  return {
    strippedByPath,
    tableJsonByLocale,
    assetPathByLocale,
    uniqueCount: tables.zh.length - 1,
    occurrenceCount,
  }
}

export function stringTablePlugin(): Plugin {
  let dataDir = ''
  let built: BuiltStringTables | null = null

  function ensureBuilt(): BuiltStringTables {
    if (!built) {
      built = buildStringTables(dataDir)
    }
    return built
  }

  function isGeneratedDataJson(file: string): boolean {
    if (!dataDir) return false
    const resolved = path.resolve(file)
    return (
      path.dirname(resolved) === dataDir &&
      resolved.endsWith('.json') &&
      path.basename(resolved) !== 'manifest.json'
    )
  }

  function invalidateDataModules(server: ViteDevServer): void {
    const prevPaths = built ? [...built.strippedByPath.keys()] : []
    built = buildStringTables(dataDir)
    const { moduleGraph } = server

    const virtualMod = moduleGraph.getModuleById(RESOLVED_VIRTUAL_ID)
    if (virtualMod) {
      moduleGraph.invalidateModule(virtualMod)
    }

    const pathsToInvalidate = new Set([...prevPaths, ...built.strippedByPath.keys()])
    for (const filePath of pathsToInvalidate) {
      const mods = moduleGraph.getModulesByFile(filePath)
      if (mods) {
        for (const mod of mods) {
          moduleGraph.invalidateModule(mod)
        }
      }
    }
  }

  return {
    name: 'ap-wiki-string-table',
    enforce: 'pre',

    configResolved(config) {
      dataDir = path.resolve(config.root, 'src', 'data', 'generated')
    },

    buildStart() {
      built = buildStringTables(dataDir)
    },

    resolveId(id) {
      if (id === VIRTUAL_MODULE_ID) {
        return RESOLVED_VIRTUAL_ID
      }
      return null
    },

    load(id) {
      if (id === RESOLVED_VIRTUAL_ID) {
        const state = ensureBuilt()
        const urls: Record<string, string> = {}
        for (const locale of LOCALES) {
          urls[locale] = `/${state.assetPathByLocale[locale]}`
        }
        return `export const STRING_TABLE_URLS = ${JSON.stringify(urls)};\n`
      }

      const cleanId = id.split('?')[0]
      if (cleanId.endsWith('.json')) {
        const normalized = path.resolve(cleanId)
        const state = ensureBuilt()
        const stripped = state.strippedByPath.get(normalized)
        if (stripped !== undefined) {
          return stripped
        }
      }

      return null
    },

    configureServer(server) {
      const handleFsEvent = (file: string) => {
        if (!isGeneratedDataJson(file)) return
        invalidateDataModules(server)
        server.ws.send({ type: 'full-reload', path: '*' })
      }
      server.watcher.on('add', handleFsEvent)
      server.watcher.on('unlink', handleFsEvent)

      server.middlewares.use((req, res, next) => {
        const urlPath = req.url?.split('?')[0]
        if (!urlPath || !urlPath.startsWith('/data/strings/')) {
          next()
          return
        }
        const state = ensureBuilt()
        for (const locale of LOCALES) {
          if (urlPath === `/${state.assetPathByLocale[locale]}`) {
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
            res.setHeader('Cache-Control', 'no-cache')
            res.end(state.tableJsonByLocale[locale])
            return
          }
        }
        next()
      })
    },

    handleHotUpdate({ file, server }) {
      if (!isGeneratedDataJson(file)) return
      invalidateDataModules(server)
      server.ws.send({ type: 'full-reload', path: '*' })
      return []
    },

    generateBundle() {
      const state = ensureBuilt()
      for (const locale of LOCALES) {
        this.emitFile({
          type: 'asset',
          fileName: state.assetPathByLocale[locale],
          source: state.tableJsonByLocale[locale],
        })
      }
    },
  }
}
