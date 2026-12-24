export type ShopSubPageKey = 'mall' | 'exchange' | 'world'

export interface ShopSubPageDefinition {
  key: ShopSubPageKey
  path: string
}

export const SHOP_SUB_PAGES: readonly ShopSubPageDefinition[] = [
  { key: 'mall', path: 'mall' },
  { key: 'exchange', path: 'exchange' },
  { key: 'world', path: 'world' },
] as const
