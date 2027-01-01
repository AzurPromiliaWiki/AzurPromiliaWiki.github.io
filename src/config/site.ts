import siteConfig from '../../site.config.json'

/** Canonical primary site origin (used for canonical URLs, hreflang, sitemap, and structured data). */
export const PRIMARY_SITE_ORIGIN: string = siteConfig.primaryOrigin.replace(/\/+$/, '')

/** All known production site origins (primary domain and mirrors). */
export const ALLOWED_SITE_ORIGINS: readonly string[] = siteConfig.allowedOrigins.map((origin) =>
  origin.replace(/\/+$/, ''),
)

/** Short-domain alias origins that redirect immediately to the primary site origin. */
export const ALIAS_SITE_ORIGINS: readonly string[] = siteConfig.aliasOrigins.map((origin) =>
  origin.replace(/\/+$/, ''),
)

/** Production hostnames derived from the configured origins. */
export const PROD_HOSTNAMES: ReadonlySet<string> = new Set(
  ALLOWED_SITE_ORIGINS.map((origin) => new URL(origin).hostname),
)

/** Alias hostnames derived from the configured alias origins. */
export const ALIAS_HOSTNAMES: ReadonlySet<string> = new Set(
  ALIAS_SITE_ORIGINS.map((origin) => new URL(origin).hostname.toLowerCase()),
)

/** Default external origin for static image assets. */
export const PRIMARY_ASSET_ORIGIN: string = siteConfig.primaryAssetOrigin.replace(/\/+$/, '')

/** Hostname-specific asset base URLs (e.g. github.io vs primary custom domain). */
export const ASSET_ORIGINS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(siteConfig.assetOrigins).map(([host, origin]) => [
    host.toLowerCase(),
    origin.replace(/\/+$/, ''),
  ]),
)

function computeAssetBaseUrl(): string {
  const envOverride = import.meta.env.VITE_ASSET_BASE_URL?.trim()
  if (envOverride) {
    return envOverride.replace(/\/+$/, '')
  }

  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname.toLowerCase()
    const mapped = ASSET_ORIGINS[hostname]
    if (mapped) {
      return mapped
    }
    if (import.meta.env.DEV && __LOCAL_ASSETS_AVAILABLE__) {
      return ''
    }
  }

  return PRIMARY_ASSET_ORIGIN
}

/** Resolved base URL for static `/images/...` assets in the current runtime environment. */
export const ASSET_BASE_URL: string = computeAssetBaseUrl()

/** Resolve a relative `/images/...` path to the active asset origin. */
export function resolveAssetUrl(url: string): string {
  if (!ASSET_BASE_URL || !url.startsWith('/images/')) {
    return url
  }
  return `${ASSET_BASE_URL}${url}`
}

/** Recursively resolve all `/images/...` strings inside a loaded JSON data structure. */
export function resolveAssetUrlsDeep<T>(node: T): T {
  if (!ASSET_BASE_URL) return node
  if (typeof node === 'string') {
    return (node.startsWith('/images/') ? `${ASSET_BASE_URL}${node}` : node) as unknown as T
  }
  if (!node || typeof node !== 'object') return node
  if (Array.isArray(node)) {
    return node.map((item) => resolveAssetUrlsDeep(item)) as unknown as T
  }
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
    out[k] = resolveAssetUrlsDeep(v)
  }
  return out as unknown as T
}
