import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import siteConfig from './site.config.json' with { type: 'json' }
import { stringTablePlugin } from './scripts/vite-plugin-string-table.ts'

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
  plugins: [stringTablePlugin(), aliasRedirectPlugin(), react()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
})
