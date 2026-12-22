import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const SITE_ORIGIN = 'https://azurpromiliawiki.github.io'
const LOCALES = [
  { code: 'zh', hreflang: 'zh-CN' },
  { code: 'zh-tw', hreflang: 'zh-TW' },
  { code: 'ja', hreflang: 'ja-JP' },
  { code: 'en', hreflang: 'en-US' },
]
const DEFAULT_LOCALE = 'zh'
const MODULES = ['characters', 'kibo', 'eggs', 'soulessences', 'equipment', 'items', 'dungeons', 'gacha', 'homestead']

const ROOT = path.resolve(import.meta.dirname, '..')
const DIST_DIR = path.join(ROOT, 'dist')
const DATA_DIR = path.join(ROOT, 'src', 'data', 'generated')

function escapeXml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

function extractSectionPaths(relativeTsPath) {
  const source = readFileSync(path.join(ROOT, relativeTsPath), 'utf8')
  const matches = source.matchAll(/\bpath:\s*'([^']+)'/g)
  return [...matches].map((m) => m[1])
}

function buildUrl(locale, routePath) {
  const normalized = routePath.replace(/^\/+|\/+$/g, '')
  return normalized ? `${SITE_ORIGIN}/${locale}/${normalized}` : `${SITE_ORIGIN}/${locale}`
}

function main() {
  const routeEntries = [{ path: '', priority: '1.0' }]

  for (const mod of MODULES) {
    routeEntries.push({ path: mod, priority: '0.8' })
  }

  for (const subPath of extractSectionPaths('src/data/dungeonSections.ts')) {
    routeEntries.push({ path: `dungeons/${subPath}`, priority: '0.8' })
  }

  for (const subPath of extractSectionPaths('src/data/itemSections.ts')) {
    routeEntries.push({ path: `items/${subPath}`, priority: '0.8' })
  }

  for (const subPath of extractSectionPaths('src/data/homesteadSections.ts')) {
    routeEntries.push({ path: `homestead/${subPath}`, priority: '0.8' })
  }

  routeEntries.push({ path: 'equipment/perks', priority: '0.8' })
  try {
    const eqSys = JSON.parse(readFileSync(path.join(DATA_DIR, 'equipment-system.json'), 'utf8'))
    for (const def of eqSys?.skillEntryDefinitions ?? []) {
      if (def?.skillEntryId !== undefined) {
        routeEntries.push({ path: `equipment/perks/${def.skillEntryId}`, priority: '0.6' })
      }
    }
  } catch {
    // ignore if equipment-system.json is absent
  }

  for (const mod of MODULES) {
    const raw = readFileSync(path.join(DATA_DIR, `${mod}.json`), 'utf8')
    const entries = JSON.parse(raw)
    if (!Array.isArray(entries)) continue
    const seen = new Set()
    for (const entry of entries) {
      const slug = entry?.slug ?? entry?.id
      if (typeof slug !== 'string' || slug.length === 0 || seen.has(slug)) continue
      seen.add(slug)
      routeEntries.push({ path: `${mod}/${slug}`, priority: '0.6' })
    }
  }

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ]

  for (const route of routeEntries) {
    const alternates = LOCALES.map(
      ({ code, hreflang }) =>
        `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${escapeXml(buildUrl(code, route.path))}"/>`,
    )
    alternates.push(
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(buildUrl(DEFAULT_LOCALE, route.path))}"/>`,
    )

    for (const { code } of LOCALES) {
      lines.push('  <url>')
      lines.push(`    <loc>${escapeXml(buildUrl(code, route.path))}</loc>`)
      lines.push(...alternates)
      lines.push(`    <priority>${route.priority}</priority>`)
      lines.push('  </url>')
    }
  }

  lines.push('</urlset>')
  lines.push('')

  mkdirSync(DIST_DIR, { recursive: true })
  writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), lines.join('\n'), 'utf8')

  const robotsTxt = [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${SITE_ORIGIN}/sitemap.xml`,
    '',
  ].join('\n')
  writeFileSync(path.join(DIST_DIR, 'robots.txt'), robotsTxt, 'utf8')

  console.log(
    `Generated sitemap.xml (${routeEntries.length * LOCALES.length} URLs across ${routeEntries.length} routes) and robots.txt`,
  )
}

main()
