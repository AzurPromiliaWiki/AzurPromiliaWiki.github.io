import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const SITE_CONFIG = JSON.parse(readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'))
const SITE_ORIGIN = String(SITE_CONFIG.primaryOrigin).replace(/\/+$/, '')
const PRIMARY_ASSET_ORIGIN = String(SITE_CONFIG.primaryAssetOrigin || SITE_CONFIG.primaryOrigin).replace(/\/+$/, '')
const LOCALES = [
  { code: 'zh', hreflang: 'zh-CN', ogLocale: 'zh_CN', file: 'zh.ts' },
  { code: 'zh-tw', hreflang: 'zh-TW', ogLocale: 'zh_TW', file: 'zh-tw.ts' },
  { code: 'ja', hreflang: 'ja-JP', ogLocale: 'ja_JP', file: 'ja.ts' },
  { code: 'en', hreflang: 'en-US', ogLocale: 'en_US', file: 'en.ts' },
]
const DEFAULT_LOCALE = 'zh'
const MODULES = ['characters', 'kibo', 'eggs', 'soulessences', 'equipment', 'items', 'dungeons', 'gacha', 'homestead']
// Keep individual sitemap files compact (~1 MB or less, including hreflang alternates) for fast crawler fetches.
const MAX_ROUTES_PER_SITEMAP = 500

const DIST_DIR = path.join(ROOT, 'dist')
const DATA_DIR = path.join(ROOT, 'src', 'data', 'generated')
const MESSAGES_DIR = path.join(ROOT, 'src', 'i18n', 'messages')

function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

function escapeHtmlAttr(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function escapeHtmlText(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function safeJsonLd(data) {
  return JSON.stringify(data).replaceAll('<', '\\u003c')
}

function extractSectionPaths(relativeTsPath) {
  const source = readFileSync(path.join(ROOT, relativeTsPath), 'utf8')
  const matches = source.matchAll(/\bpath:\s*'([^']+)'/g)
  return [...matches].map((m) => m[1])
}

function parseTsStringLiteral(raw) {
  const quote = raw[0]
  const inner = raw.slice(1, -1)
  if (quote === "'") {
    return inner.replaceAll("\\'", "'").replaceAll('\\\\', '\\').replaceAll('\\n', ' ')
  }
  return inner.replaceAll('\\"', '"').replaceAll('\\\\', '\\').replaceAll('\\n', ' ')
}

function extractObjectBlock(source, keyName) {
  const keyRe = new RegExp(`(?:^|\\n)\\s*(?:'${keyName}'|"${keyName}"|${keyName}):\\s*\\{`)
  const match = keyRe.exec(source)
  if (!match) return ''
  let i = match.index + match[0].length - 1
  let depth = 0
  let inQuote = null
  for (; i < source.length; i += 1) {
    const ch = source[i]
    if (inQuote) {
      if (ch === '\\') {
        i += 1
      } else if (ch === inQuote) {
        inQuote = null
      }
      continue
    }
    if (ch === "'" || ch === '"') {
      inQuote = ch
    } else if (ch === '{') {
      depth += 1
    } else if (ch === '}') {
      depth -= 1
      if (depth === 0) {
        return source.slice(match.index + match[0].length, i)
      }
    }
  }
  return ''
}

function extractStringField(block, fieldName) {
  const re = new RegExp(`(?:^|[\\n,])\\s*${fieldName}:\\s*('(?:\\\\.|[^'\\\\])*'|"(?:\\\\.|[^"\\\\])*")`)
  const match = re.exec(block)
  return match ? parseTsStringLiteral(match[1]) : ''
}

function loadLocaleStrings(localeFile) {
  const source = readFileSync(path.join(MESSAGES_DIR, localeFile), 'utf8')
  const siteBlock = extractObjectBlock(source, 'site')
  const homeBlock = extractObjectBlock(source, 'home')
  const detailBlock = extractObjectBlock(source, 'detail')
  const modulesBlock = extractObjectBlock(source, 'modules')

  const modules = {}
  for (const mod of MODULES) {
    const block = extractObjectBlock(modulesBlock, mod)
    modules[mod] = {
      title: extractStringField(block, 'title'),
      description: extractStringField(block, 'description'),
    }
  }

  const readSubPages = (groupKey, keys) => {
    const groupBlock = extractObjectBlock(source, groupKey)
    const map = {}
    for (const key of keys) {
      const block = extractObjectBlock(groupBlock, key)
      map[key] = {
        title: extractStringField(block, 'title'),
        description: extractStringField(block, 'description'),
      }
    }
    return map
  }

  return {
    siteName: extractStringField(siteBlock, 'name'),
    siteSubtitle: extractStringField(siteBlock, 'subtitle'),
    homeDescription: extractStringField(homeBlock, 'description'),
    equipmentPerksTitle: extractStringField(detailBlock, 'equipmentPerksTitle'),
    equipmentPerksDescription: extractStringField(detailBlock, 'equipmentPerksDescription'),
    kiboSystemRefTitle: extractStringField(detailBlock, 'kiboSystemRefTitle'),
    kiboSystemRefDescription: extractStringField(detailBlock, 'kiboSystemRefDescription'),
    modules,
    dungeonSubPages: readSubPages('dungeonSubPages', extractSectionPaths('src/data/dungeonSections.ts')),
    itemSubPages: readSubPages('itemSubPages', extractSectionPaths('src/data/itemSections.ts')),
    homesteadSubPages: readSubPages('homesteadSubPages', extractSectionPaths('src/data/homesteadSections.ts')),
  }
}

function resolveLocalizedText(value, localeCode) {
  if (!value || typeof value !== 'object') return ''
  const order =
    localeCode === 'zh-tw'
      ? ['zh-tw', 'zh', 'en', 'ja']
      : localeCode === 'zh'
        ? ['zh', 'zh-tw', 'en', 'ja']
        : localeCode === 'ja'
          ? ['ja', 'en', 'zh', 'zh-tw']
          : ['en', 'zh', 'zh-tw', 'ja']
  for (const key of order) {
    const text = value[key]
    if (typeof text === 'string' && text.trim()) return text.trim()
  }
  return ''
}

function formatMetaDescription(raw, fallback, maxLen = 160) {
  const normalized = (String(raw ?? '').trim() || String(fallback ?? '').trim()).replace(/\s+/g, ' ')
  if (normalized.length <= maxLen) return normalized
  const slice = normalized.slice(0, maxLen)
  const lastBreak = Math.max(
    slice.lastIndexOf('。'),
    slice.lastIndexOf('！'),
    slice.lastIndexOf('？'),
    slice.lastIndexOf('；'),
    slice.lastIndexOf('，'),
    slice.lastIndexOf('. '),
    slice.lastIndexOf(' '),
  )
  const cut = lastBreak >= maxLen * 0.6 ? slice.slice(0, lastBreak).trim() : slice.trim()
  return `${cut}…`
}

function toAbsoluteUrl(value) {
  if (!value || typeof value !== 'string') return ''
  if (/^https?:\/\//i.test(value)) return value
  const normalized = value.startsWith('/') ? value : `/${value}`
  if (normalized.startsWith('/images/')) {
    return `${PRIMARY_ASSET_ORIGIN}${normalized}`
  }
  return `${SITE_ORIGIN}${normalized}`
}

function buildUrl(locale, routePath) {
  const normalized = routePath.replace(/^\/+|\/+$/g, '')
  return normalized ? `${SITE_ORIGIN}/${locale}/${normalized}/` : `${SITE_ORIGIN}/${locale}/`
}

function resolveLastMod() {
  try {
    const manifest = JSON.parse(readFileSync(path.join(DATA_DIR, 'manifest.json'), 'utf8'))
    const timestamps = Object.values(manifest?.sources ?? {})
      .map((src) => src?.syncedAt)
      .filter((ts) => typeof ts === 'string' && !Number.isNaN(Date.parse(ts)))
      .map((ts) => Date.parse(ts))
    if (timestamps.length > 0) {
      return new Date(Math.max(...timestamps)).toISOString().slice(0, 10)
    }
  } catch {
    // ignore if manifest.json is absent or unreadable
  }
  return null
}

function minifyInlineScript(code) {
  return code
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n')
}

/**
 * Extracts the static shell parts from Vite's built dist/index.html (asset tags + inline scripts)
 * so every pre-rendered route HTML stays compact and in sync with hashed build assets.
 */
function parseBuiltIndexShell(rawHtml) {
  const assetTags = []
  for (const match of rawHtml.matchAll(
    /<script\s+type="module"[^>]*><\/script>|<script\s+src="[^"]*"[^>]*><\/script>|<link\s+rel="stylesheet"[^>]*>/g,
  )) {
    assetTags.push(match[0].trim())
  }

  const inlineScripts = []
  for (const match of rawHtml.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
    const full = match[0]
    if (/\btype="module"|\btype="application\/ld\+json"|\bsrc=/.test(full)) continue
    inlineScripts.push(`<script>${minifyInlineScript(match[1])}</script>`)
  }

  return {
    assetTags: assetTags.join(''),
    inlineScripts: inlineScripts.join(''),
  }
}

function renderRouteHtml(shell, localeMeta, route, strings) {
  const canonicalUrl = buildUrl(localeMeta.code, route.path)
  const metaTitle = route.getTitle(strings, localeMeta.code)
  const fullTitle = metaTitle
    ? `${metaTitle} | ${strings.siteName}`
    : `${strings.siteName} · ${strings.siteSubtitle}`
  const metaDescription = formatMetaDescription(
    route.getDescription(strings, localeMeta.code),
    strings.homeDescription,
  )
  const imageUrl = route.image ? toAbsoluteUrl(route.image) : ''

  const alternateLinks = LOCALES.map(
    ({ code, hreflang }) =>
      `<link rel="alternate" hreflang="${hreflang}" href="${escapeHtmlAttr(buildUrl(code, route.path))}">`,
  )
  alternateLinks.push(
    `<link rel="alternate" hreflang="x-default" href="${escapeHtmlAttr(buildUrl(DEFAULT_LOCALE, route.path))}">`,
  )

  const alternateOgLocales = LOCALES.filter((l) => l.code !== localeMeta.code)
    .map((l) => `<meta property="og:locale:alternate" content="${l.ogLocale}">`)
    .join('')

  const graph = []
  if (route.isHome) {
    graph.push({
      '@type': 'WebSite',
      name: strings.siteName,
      alternateName: strings.siteSubtitle,
      url: canonicalUrl,
      inLanguage: localeMeta.hreflang,
      description: metaDescription,
    })
  }
  const breadcrumbs = route.getBreadcrumbs ? route.getBreadcrumbs(strings, localeMeta.code) : []
  if (breadcrumbs.length > 0) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((item, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: item.name,
        item: buildUrl(localeMeta.code, item.path),
      })),
    })
  }

  const jsonLdTag =
    graph.length > 0
      ? `<script type="application/ld+json" data-seo-jsonld="true">${safeJsonLd({
          '@context': 'https://schema.org',
          '@graph': graph,
        })}</script>`
      : ''

  const imageMetaTags = imageUrl
    ? `<meta property="og:image" content="${escapeHtmlAttr(imageUrl)}"><meta name="twitter:image" content="${escapeHtmlAttr(imageUrl)}">`
    : ''

  const escTitle = escapeHtmlText(fullTitle)
  const escTitleAttr = escapeHtmlAttr(fullTitle)
  const escDesc = escapeHtmlAttr(metaDescription)
  const escCanonical = escapeHtmlAttr(canonicalUrl)
  const escSiteName = escapeHtmlAttr(strings.siteName)

  return [
    '<!doctype html>',
    `<html lang="${localeMeta.hreflang}" data-theme="baseline" data-theme-mode="light">`,
    '<head>',
    '<meta charset="UTF-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    `<meta name="description" content="${escDesc}">`,
    '<meta name="robots" content="index,follow">',
    `<meta property="og:type" content="${route.isHome ? 'website' : 'article'}">`,
    `<meta property="og:site_name" content="${escSiteName}">`,
    `<meta property="og:title" content="${escTitleAttr}">`,
    `<meta property="og:description" content="${escDesc}">`,
    `<meta property="og:url" content="${escCanonical}">`,
    `<meta property="og:locale" content="${localeMeta.ogLocale}">`,
    alternateOgLocales,
    '<meta name="theme-color" content="#3b7bff">',
    `<meta name="twitter:card" content="${imageUrl ? 'summary_large_image' : 'summary'}">`,
    `<meta name="twitter:title" content="${escTitleAttr}">`,
    `<meta name="twitter:description" content="${escDesc}">`,
    imageMetaTags,
    `<link rel="canonical" href="${escCanonical}">`,
    alternateLinks.join(''),
    '<link rel="icon" type="image/svg+xml" href="/favicon.svg">',
    jsonLdTag,
    `<title>${escTitle}</title>`,
    shell.inlineScripts,
    shell.assetTags,
    '</head><body><div id="root"></div></body></html>',
  ].join('')
}

function writeSitemaps(routeEntries, lastMod) {
  mkdirSync(DIST_DIR, { recursive: true })

  // Group routes by logical section so Search Console reports index coverage per module.
  const grouped = new Map()
  for (const route of routeEntries) {
    const group = route.sitemapGroup || 'pages'
    let list = grouped.get(group)
    if (!list) {
      list = []
      grouped.set(group, list)
    }
    list.push(route)
  }

  const sitemapFiles = []

  for (const [group, routes] of grouped) {
    const partCount = Math.ceil(routes.length / MAX_ROUTES_PER_SITEMAP)
    for (let part = 0; part < partCount; part += 1) {
      const chunk = routes.slice(part * MAX_ROUTES_PER_SITEMAP, (part + 1) * MAX_ROUTES_PER_SITEMAP)
      const fileName = partCount === 1 ? `sitemap-${group}.xml` : `sitemap-${group}-${part + 1}.xml`
      const lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
      ]

      for (const route of chunk) {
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
          if (lastMod) {
            lines.push(`    <lastmod>${lastMod}</lastmod>`)
          }
          lines.push(...alternates)
          lines.push(`    <priority>${route.priority}</priority>`)
          lines.push('  </url>')
        }
      }

      lines.push('</urlset>')
      lines.push('')

      writeFileSync(path.join(DIST_DIR, fileName), lines.join('\n'), 'utf8')
      sitemapFiles.push({
        fileName,
        urlCount: chunk.length * LOCALES.length,
      })
    }
  }

  const indexLines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ]
  for (const { fileName } of sitemapFiles) {
    indexLines.push('  <sitemap>')
    indexLines.push(`    <loc>${escapeXml(`${SITE_ORIGIN}/${fileName}`)}</loc>`)
    if (lastMod) {
      indexLines.push(`    <lastmod>${lastMod}</lastmod>`)
    }
    indexLines.push('  </sitemap>')
  }
  indexLines.push('</sitemapindex>')
  indexLines.push('')
  writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), indexLines.join('\n'), 'utf8')

  return sitemapFiles
}

function main() {
  const startedAt = Date.now()
  const lastMod = resolveLastMod()

  const localeStrings = Object.fromEntries(
    LOCALES.map((loc) => [loc.code, loadLocaleStrings(loc.file)]),
  )

  const routeEntries = [
    {
      path: '',
      sitemapGroup: 'pages',
      priority: '1.0',
      isHome: true,
      getTitle: () => '',
      getDescription: (s) => s.homeDescription,
      getBreadcrumbs: () => [],
    },
  ]

  for (const mod of MODULES) {
    const modPath = mod === 'eggs' ? 'kibo/eggs' : mod
    routeEntries.push({
      path: modPath,
      sitemapGroup: 'pages',
      priority: '0.8',
      getTitle: (s) => (mod === 'eggs' ? `${s.modules.eggs.title} · ${s.modules.kibo.title}` : s.modules[mod].title),
      getDescription: (s) => s.modules[mod].description,
      getBreadcrumbs: (s) => [
        { name: s.siteName, path: '' },
        ...(mod === 'eggs' ? [{ name: s.modules.kibo.title, path: 'kibo' }] : []),
        { name: s.modules[mod].title, path: modPath },
      ],
    })
  }

  const addSubPages = (mod, relTsPath, mapKey) => {
    for (const subPath of extractSectionPaths(relTsPath)) {
      const fullPath = `${mod}/${subPath}`
      routeEntries.push({
        path: fullPath,
        sitemapGroup: 'pages',
        priority: '0.8',
        getTitle: (s) => `${s[mapKey][subPath]?.title || subPath} · ${s.modules[mod].title}`,
        getDescription: (s) => s[mapKey][subPath]?.description || s.modules[mod].description,
        getBreadcrumbs: (s) => [
          { name: s.siteName, path: '' },
          { name: s.modules[mod].title, path: mod },
          { name: s[mapKey][subPath]?.title || subPath, path: fullPath },
        ],
      })
    }
  }

  addSubPages('dungeons', 'src/data/dungeonSections.ts', 'dungeonSubPages')
  addSubPages('items', 'src/data/itemSections.ts', 'itemSubPages')
  addSubPages('homestead', 'src/data/homesteadSections.ts', 'homesteadSubPages')

  routeEntries.push({
    path: 'kibo/system',
    sitemapGroup: 'pages',
    priority: '0.8',
    getTitle: (s) => `${s.kiboSystemRefTitle} · ${s.modules.kibo.title}`,
    getDescription: (s) => s.kiboSystemRefDescription,
    getBreadcrumbs: (s) => [
      { name: s.siteName, path: '' },
      { name: s.modules.kibo.title, path: 'kibo' },
      { name: s.kiboSystemRefTitle, path: 'kibo/system' },
    ],
  })

  routeEntries.push({
    path: 'equipment/perks',
    sitemapGroup: 'pages',
    priority: '0.8',
    getTitle: (s) => s.equipmentPerksTitle,
    getDescription: (s) => s.equipmentPerksDescription,
    getBreadcrumbs: (s) => [
      { name: s.siteName, path: '' },
      { name: s.modules.equipment.title, path: 'equipment' },
      { name: s.equipmentPerksTitle, path: 'equipment/perks' },
    ],
  })

  try {
    const eqSys = JSON.parse(readFileSync(path.join(DATA_DIR, 'equipment-system.json'), 'utf8'))
    for (const def of eqSys?.skillEntryDefinitions ?? []) {
      if (def?.skillEntryId === undefined) continue
      const fullPath = `equipment/perks/${def.skillEntryId}`
      routeEntries.push({
        path: fullPath,
        sitemapGroup: 'equipment',
        priority: '0.6',
        image: def?.iconUrl,
        getTitle: (s, loc) => `${resolveLocalizedText(def.name, loc)} · ${s.equipmentPerksTitle}`,
        getDescription: (s, loc) => resolveLocalizedText(def.commonDesc, loc) || s.equipmentPerksDescription,
        getBreadcrumbs: (s, loc) => [
          { name: s.siteName, path: '' },
          { name: s.modules.equipment.title, path: 'equipment' },
          { name: s.equipmentPerksTitle, path: 'equipment/perks' },
          { name: resolveLocalizedText(def.name, loc), path: fullPath },
        ],
      })
    }
  } catch {
    // ignore if equipment-system.json is absent
  }

  for (const mod of MODULES) {
    const modPath = mod === 'eggs' ? 'kibo/eggs' : mod
    const raw = readFileSync(path.join(DATA_DIR, `${mod}.json`), 'utf8')
    const entries = JSON.parse(raw)
    if (!Array.isArray(entries)) continue
    const seen = new Set()
    for (const entry of entries) {
      const slug = entry?.slug ?? entry?.id
      if (typeof slug !== 'string' || slug.length === 0 || seen.has(slug)) continue
      seen.add(slug)
      const fullPath = `${modPath}/${slug}`
      routeEntries.push({
        path: fullPath,
        sitemapGroup: mod,
        priority: '0.6',
        image: entry?.coverUrl || entry?.iconUrl,
        getTitle: (s, loc) => `${resolveLocalizedText(entry.name, loc)} · ${s.modules[mod].title}`,
        getDescription: (s, loc) => resolveLocalizedText(entry.summary, loc) || s.modules[mod].description,
        getBreadcrumbs: (s, loc) => [
          { name: s.siteName, path: '' },
          ...(mod === 'eggs' ? [{ name: s.modules.kibo.title, path: 'kibo' }] : []),
          { name: s.modules[mod].title, path: modPath },
          { name: resolveLocalizedText(entry.name, loc), path: fullPath },
        ],
      })
    }
  }

  // 1. Write sitemap.xml index and split child sitemaps
  const sitemapFiles = writeSitemaps(routeEntries, lastMod)

  // 2. Write robots.txt
  const robotsTxt = [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${SITE_ORIGIN}/sitemap.xml`,
    '',
  ].join('\n')
  writeFileSync(path.join(DIST_DIR, 'robots.txt'), robotsTxt, 'utf8')

  // 2b. Write llms.txt (https://llmstxt.org/)
  const enStrings = localeStrings.en
  const llmsLines = [
    `# ${enStrings.siteName}`,
    '',
    `> ${enStrings.homeDescription}`,
    '',
    `Read-only fan-made database for Azur Promilia (蓝色星原：旅谣). Available in Simplified Chinese (\`/zh/\`), Traditional Chinese (\`/zh-tw/\`), Japanese (\`/ja/\`), and English (\`/en/\`).${lastMod ? ` Last data sync: ${lastMod}.` : ''}`,
    '',
    '## Languages',
    `- [简体中文 (Simplified Chinese)](${buildUrl('zh', '')}): ${localeStrings.zh.siteName} — ${localeStrings.zh.homeDescription}`,
    `- [繁體中文 (Traditional Chinese)](${buildUrl('zh-tw', '')}): ${localeStrings['zh-tw'].siteName} — ${localeStrings['zh-tw'].homeDescription}`,
    `- [日本語 (Japanese)](${buildUrl('ja', '')}): ${localeStrings.ja.siteName} — ${localeStrings.ja.homeDescription}`,
    `- [English](${buildUrl('en', '')}): ${enStrings.siteName} — ${enStrings.homeDescription}`,
    '',
    '## Database',
  ]
  for (const mod of MODULES) {
    const modPath = mod === 'eggs' ? 'kibo/eggs' : mod
    const modInfo = enStrings.modules[mod]
    llmsLines.push(`- [${modInfo.title}](${buildUrl('en', modPath)}): ${modInfo.description}`)
  }
  llmsLines.push(
    '',
    '## Reference',
    `- [${enStrings.kiboSystemRefTitle}](${buildUrl('en', 'kibo/system')}): ${enStrings.kiboSystemRefDescription}`,
    `- [${enStrings.equipmentPerksTitle}](${buildUrl('en', 'equipment/perks')}): ${enStrings.equipmentPerksDescription}`,
    '',
    '## Optional',
    `- [Sitemap](${SITE_ORIGIN}/sitemap.xml): XML sitemap index covering all localized routes and detail pages.`,
    `- [Robots](${SITE_ORIGIN}/robots.txt): Crawler directives and sitemap reference.`,
    '',
  )
  writeFileSync(path.join(DIST_DIR, 'llms.txt'), llmsLines.join('\n'), 'utf8')

  // 2c. Write /.well-known/ard.json (valid empty manifest; read-only site exposes no agent tools/MCP endpoints)
  const wellKnownDir = path.join(DIST_DIR, '.well-known')
  mkdirSync(wellKnownDir, { recursive: true })
  const ardManifest = {
    specVersion: '1.0',
    host: {
      displayName: enStrings.siteName,
    },
    entries: [],
  }
  writeFileSync(path.join(wellKnownDir, 'ard.json'), `${JSON.stringify(ardManifest, null, 2)}\n`, 'utf8')

  // 3. Pre-render compact HTML for every localized route (+ minify dist/index.html)
  const indexPath = path.join(DIST_DIR, 'index.html')
  const rawIndexHtml = readFileSync(indexPath, 'utf8')
  const shell = parseBuiltIndexShell(rawIndexHtml)

  const defaultLocaleMeta = LOCALES.find((l) => l.code === DEFAULT_LOCALE)
  const rootHtml = renderRouteHtml(shell, defaultLocaleMeta, routeEntries[0], localeStrings[DEFAULT_LOCALE])
  writeFileSync(indexPath, rootHtml, 'utf8')

  let htmlCount = 0
  let totalHtmlBytes = 0

  for (const route of routeEntries) {
    for (const localeMeta of LOCALES) {
      const normalized = route.path.replace(/^\/+|\/+$/g, '')
      const targetDir = normalized
        ? path.join(DIST_DIR, localeMeta.code, normalized)
        : path.join(DIST_DIR, localeMeta.code)
      mkdirSync(targetDir, { recursive: true })
      const html = renderRouteHtml(shell, localeMeta, route, localeStrings[localeMeta.code])
      writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8')
      htmlCount += 1
      totalHtmlBytes += Buffer.byteLength(html, 'utf8')
    }
  }

  const totalMb = (totalHtmlBytes / (1024 * 1024)).toFixed(2)
  const avgKb = (totalHtmlBytes / htmlCount / 1024).toFixed(2)
  const elapsed = Date.now() - startedAt
  console.log(
    `Generated sitemap.xml index (${sitemapFiles.length} child sitemaps, ${htmlCount} URLs across ${routeEntries.length} routes${lastMod ? `, lastmod ${lastMod}` : ''}), robots.txt, llms.txt, .well-known/ard.json, and ${htmlCount} HTML files (${totalMb} MB total, avg ${avgKb} KB/file) in ${elapsed}ms`,
  )
}

main()
