import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { stringTablePlugin } from './scripts/vite-plugin-string-table.ts'

export default defineConfig({
  plugins: [stringTablePlugin(), react()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
})
