import { useEffect } from 'react'
import { PRIMARY_SITE_ORIGIN } from '@/config/site'
import { useI18n } from '@/contexts/I18nContext'
import { DEFAULT_LOCALE, LOCALE_META, SUPPORTED_LOCALES, type Locale } from '@/i18n'

const OG_LOCALE_MAP: Record<Locale, string> = {
  zh: 'zh_CN',
  'zh-tw': 'zh_TW',
  ja: 'ja_JP',
  en: 'en_US',
}

export interface BreadcrumbItem {
  name: string
  path: string
}

export interface PageSeoOptions {
  /** Page title without the site name suffix (omit on home page to use site name + subtitle). */
  title?: string
  /** Meta description for search snippets and social cards. */
  description?: string
  /** Path relative to the locale prefix, e.g. "" | "characters" | "characters/xxx" | "dungeons/basic-materials". */
  path?: string
  /** Absolute or root-relative image URL for Open Graph / Twitter cards. */
  image?: string
  /** Set true on 404 / missing entry pages to emit `noindex, follow`. */
  noindex?: boolean
  /** Optional breadcrumb trail (relative to locale) for BreadcrumbList JSON-LD. */
  breadcrumbs?: readonly BreadcrumbItem[]
  /** Optional WebSite schema toggle (used on home page). */
  isHome?: boolean
}

function toAbsoluteUrl(value: string): string {
  if (/^https?:\/\//i.test(value)) return value
  const normalized = value.startsWith('/') ? value : `/${value}`
  return `${PRIMARY_SITE_ORIGIN}${normalized}`
}

function buildLocalizedUrl(locale: Locale, path = ''): string {
  const normalized = path.replace(/^\/+|\/+$/g, '')
  return normalized ? `${PRIMARY_SITE_ORIGIN}/${locale}/${normalized}/` : `${PRIMARY_SITE_ORIGIN}/${locale}/`
}

function upsertMeta(selector: string, attrs: Record<string, string>, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector)
  if (!el) {
    el = document.createElement('meta')
    for (const [key, value] of Object.entries(attrs)) {
      el.setAttribute(key, value)
    }
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`
  let el = document.head.querySelector<HTMLLinkElement>(selector)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    if (hreflang) el.setAttribute('hreflang', hreflang)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

function formatMetaDescription(raw: string, fallback: string, maxLen = 160): string {
  const normalized = (raw.trim() || fallback.trim()).replace(/\s+/g, ' ')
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

function removeMeta(selector: string) {
  document.head.querySelectorAll(selector).forEach((el) => el.remove())
}

function syncAlternateOgLocales(activeLocale: Locale) {
  removeMeta('meta[property="og:locale:alternate"]')
  for (const loc of SUPPORTED_LOCALES) {
    if (loc === activeLocale) continue
    const el = document.createElement('meta')
    el.setAttribute('property', 'og:locale:alternate')
    el.setAttribute('content', OG_LOCALE_MAP[loc])
    document.head.appendChild(el)
  }
}

function removeCanonicalAndAlternates() {
  document.head.querySelector('link[rel="canonical"]')?.remove()
  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove())
}

function upsertJsonLd(data: Record<string, unknown> | null) {
  const selector = 'script[type="application/ld+json"][data-seo-jsonld="true"]'
  const existing = document.head.querySelector<HTMLScriptElement>(selector)
  if (!data) {
    existing?.remove()
    return
  }
  const script = existing ?? document.createElement('script')
  if (!existing) {
    script.type = 'application/ld+json'
    script.dataset.seoJsonld = 'true'
    document.head.appendChild(script)
  }
  script.textContent = JSON.stringify(data)
}

export function usePageSeo({
  title,
  description,
  path = '',
  image,
  noindex = false,
  breadcrumbs,
  isHome = false,
}: PageSeoOptions) {
  const { locale, t } = useI18n()

  useEffect(() => {
    const fullTitle = title
      ? `${title} | ${t.site.name}`
      : `${t.site.name} · ${t.site.subtitle}`
    const metaDescription = formatMetaDescription(description ?? '', t.home.description)
    const canonicalUrl = buildLocalizedUrl(locale, path)
    const imageUrl = image ? toAbsoluteUrl(image) : undefined

    document.title = fullTitle

    upsertMeta('meta[name="description"]', { name: 'description' }, metaDescription)
    upsertMeta(
      'meta[name="robots"]',
      { name: 'robots' },
      noindex ? 'noindex, follow' : 'index, follow',
    )

    if (noindex) {
      removeCanonicalAndAlternates()
    } else {
      upsertLink('canonical', canonicalUrl)
      for (const loc of SUPPORTED_LOCALES) {
        upsertLink('alternate', buildLocalizedUrl(loc, path), LOCALE_META[loc].htmlLang)
      }
      upsertLink('alternate', buildLocalizedUrl(DEFAULT_LOCALE, path), 'x-default')
    }

    upsertMeta('meta[property="og:type"]', { property: 'og:type' }, isHome ? 'website' : 'article')
    upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name' }, t.site.name)
    upsertMeta('meta[property="og:title"]', { property: 'og:title' }, fullTitle)
    upsertMeta('meta[property="og:description"]', { property: 'og:description' }, metaDescription)
    upsertMeta('meta[property="og:url"]', { property: 'og:url' }, canonicalUrl)
    upsertMeta('meta[property="og:locale"]', { property: 'og:locale' }, OG_LOCALE_MAP[locale])
    syncAlternateOgLocales(locale)

    upsertMeta(
      'meta[name="twitter:card"]',
      { name: 'twitter:card' },
      imageUrl ? 'summary_large_image' : 'summary',
    )
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title' }, fullTitle)
    upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description' }, metaDescription)

    if (imageUrl) {
      upsertMeta('meta[property="og:image"]', { property: 'og:image' }, imageUrl)
      upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image' }, imageUrl)
    } else {
      removeMeta('meta[property="og:image"]')
      removeMeta('meta[name="twitter:image"]')
    }

    if (noindex) {
      upsertJsonLd(null)
      return
    }

    const graph: Record<string, unknown>[] = []

    if (isHome) {
      graph.push({
        '@type': 'WebSite',
        name: t.site.name,
        alternateName: t.site.subtitle,
        url: canonicalUrl,
        inLanguage: LOCALE_META[locale].htmlLang,
        description: metaDescription,
      })
    }

    if (breadcrumbs && breadcrumbs.length > 0) {
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: item.name,
          item: buildLocalizedUrl(locale, item.path),
        })),
      })
    }

    upsertJsonLd(graph.length > 0 ? { '@context': 'https://schema.org', '@graph': graph } : null)
  }, [breadcrumbs, description, image, isHome, locale, noindex, path, t.home.description, t.site.name, t.site.subtitle, title])
}
