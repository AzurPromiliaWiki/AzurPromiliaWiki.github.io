---
trigger: always_on
description: Static game image asset hosting, runtime URL resolution, and preview rules (local dev, Cloudflare Pages, GitHub Pages, Antigravity Cloud, Stitch, AI Studio).
---

# Static Image Assets & Preview Resolution

## Repository Separation
- Game images (`/images/...`) are **isolated** in the separate repository [`AzurPromiliaWiki/AzurPromiliaWikiAssets`](https://github.com/AzurPromiliaWiki/AzurPromiliaWikiAssets) under `images/` to keep `AzurPromiliaWiki` lightweight (< 1,000 files).
- **Do not** copy or commit game images into `AzurPromiliaWiki/public/images/`. Only small site-level static files (`favicon.svg`, `icons.svg`, verification files) belong in `public/`.

## Asset Hosts & Resolution Order
Runtime URL resolution is implemented in `src/config/site.ts` (`resolveAssetUrl`, `resolveAssetUrlsDeep`) using `site.config.json` and `vite.config.ts`:

1. **Explicit override (`VITE_ASSET_BASE_URL`):** If set in the environment, all `/images/...` paths resolve against this base URL (e.g. `VITE_ASSET_BASE_URL=https://assets.azurpromiliawiki.kghost.info` or a custom local server).
2. **Production hostnames (`site.config.json` → `assetOrigins`):**
   - `azurpromiliawiki.kghost.info` → `https://assets.azurpromiliawiki.kghost.info` (Cloudflare Pages, CORS `*`)
   - `azurpromiliawiki.github.io` → `https://azurpromiliawiki.github.io/AzurPromiliaWikiAssets` (GitHub Pages, CORS `*`)
3. **Local dev with sibling assets repo:** When running `vite dev` / `vite preview` and `../AzurPromiliaWikiAssets/images` (or `WIKI_ASSETS_DIR`) exists on disk, `localAssetsPlugin()` in `vite.config.ts` serves `/images/...` locally at the dev server origin.
4. **Cloud & external previews (Antigravity Cloud, Stitch, AI Studio, standalone checkouts):** When no local `../AzurPromiliaWikiAssets` directory is present and the hostname is not in `assetOrigins`, `src/config/site.ts` automatically falls back to `primaryAssetOrigin` (`https://assets.azurpromiliawiki.kghost.info`).

## Rules for Agents & Code
- **Data files (`src/data/generated/*.json`):** Keep relative `/images/...` paths; never hardcode asset hostnames inside generated JSON.
- **Data loaders (`src/data/*.ts`):** Always pass loaded JSON through `resolveAssetUrlsDeep()` from `@/config/site`.
- **UI components (`src/components/`, `src/pages/`):** Always wrap any hardcoded `/images/...` path (including CSS `mask-image` / `background-image` URLs) with `resolveAssetUrl()` from `@/config/site`.
- **Static previews & design mockups (Stitch, AI Studio, standalone HTML):** When generating standalone HTML or preview snippets that do not run `resolveAssetUrl()`, load game images from `https://assets.azurpromiliawiki.kghost.info/images/...` (CORS `*` is enabled, so both `<img>` and CSS `mask-image` work cross-origin).
- **SEO (`scripts/generate-seo.mjs`):** Resolve `/images/...` `og:image` / `twitter:image` URLs against `site.config.json` → `primaryAssetOrigin`.
