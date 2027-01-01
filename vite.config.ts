import { createReadStream, existsSync, statSync } from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import siteConfig from './site.config.json' with { type: 'json' }
import { stringTablePlugin } from './scripts/vite-plugin-string-table.ts'

const IMAGE_MIME_TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif',
}

function resolveLocalAssetsDir(): string | null {
  const candidates = [
    process.env.WIKI_ASSETS_DIR
      ? path.resolve(process.env.WIKI_ASSETS_DIR, 'images')
      : null,
    process.env.WIKI_ASSETS_DIR ? path.resolve(process.env.WIKI_ASSETS_DIR) : null,
    path.resolve(import.meta.dirname, '../AzurPromiliaWikiAssets/images'),
  ]
  for (const candidate of candidates) {
    if (candidate && existsSync(candidate) && statSync(candidate).isDirectory()) {
      return candidate
    }
  }
  return null
}

function localAssetsPlugin(): Plugin {
  const localImagesDir = resolveLocalAssetsDir()

  const attachMiddleware = (middlewares: {
    use: (
      handler: (
        req: { url?: string; method?: string },
        res: {
          statusCode: number
          setHeader: (name: string, value: string) => void
          end: () => void
        },
        next: () => void,
      ) => void,
    ) => void
  }) => {
    if (!localImagesDir) return
    middlewares.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        next()
        return
      }
      const rawUrl = req.url?.split('?')[0]
      if (!rawUrl || !rawUrl.startsWith('/images/')) {
        next()
        return
      }
      let relPath: string
      try {
        relPath = decodeURIComponent(rawUrl.slice('/images/'.length))
      } catch {
        next()
        return
      }
      const absPath = path.resolve(localImagesDir, relPath)
      const relative = path.relative(localImagesDir, absPath)
      if (relative.startsWith('..') || path.isAbsolute(relative)) {
        next()
        return
      }
      if (!existsSync(absPath) || !statSync(absPath).isFile()) {
        next()
        return
      }
      const ext = path.extname(absPath).toLowerCase()
      res.setHeader('Content-Type', IMAGE_MIME_TYPES[ext] ?? 'application/octet-stream')
      res.setHeader('Access-Control-Allow-Origin', '*')
      res.setHeader('Cache-Control', 'public, max-age=3600')
      if (req.method === 'HEAD') {
        res.statusCode = 200
        res.end()
        return
      }
      createReadStream(absPath).pipe(res as unknown as NodeJS.WritableStream)
    })
  }

  return {
    name: 'local-wiki-assets',
    config(_config, env) {
      return {
        define: {
          __LOCAL_ASSETS_AVAILABLE__: JSON.stringify(
            env.command === 'serve' && localImagesDir !== null,
          ),
        },
      }
    },
    configureServer(server) {
      attachMiddleware(server.middlewares)
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares)
    },
  }
}

function aliasRedirectPlugin(): Plugin {
  const primaryOrigin = siteConfig.primaryOrigin.replace(/\/+$/, '')
  const aliasHostnames = siteConfig.aliasOrigins.map((origin) =>
    new URL(origin).hostname.toLowerCase(),
  )
  const script = `(function(){var h=location.hostname.toLowerCase();if(${JSON.stringify(aliasHostnames)}.indexOf(h)!==-1){location.replace(${JSON.stringify(primaryOrigin)}+location.pathname+location.search+location.hash)}})()`

  return {
    name: 'alias-domain-redirect',
    transformIndexHtml() {
      if (aliasHostnames.length === 0) return []
      return [
        {
          tag: 'script',
          children: script,
          injectTo: 'head-prepend',
        },
      ]
    },
  }
}

export default defineConfig({
  plugins: [localAssetsPlugin(), stringTablePlugin(), aliasRedirectPlugin(), react()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
})
