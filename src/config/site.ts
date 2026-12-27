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
