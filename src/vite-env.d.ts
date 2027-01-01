/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ASSET_BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare const __LOCAL_ASSETS_AVAILABLE__: boolean

declare module 'virtual:string-table-urls' {
  export const STRING_TABLE_URLS: Record<'zh' | 'zh-tw' | 'ja' | 'en', string>
}
