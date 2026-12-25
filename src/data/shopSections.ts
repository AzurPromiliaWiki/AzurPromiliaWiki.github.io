export type ShopSubPageKey = 'mall' | 'exchange'

export interface ShopSubPageDefinition {
  key: ShopSubPageKey
  path: string
}

export const SHOP_SUB_PAGES: readonly ShopSubPageDefinition[] = [
  { key: 'mall', path: 'mall' },
  { key: 'exchange', path: 'exchange' },
] as const

/** Shop groups that belong under Homestead (`/:locale/homestead/shop`). */
export const HOMESTEAD_SHOP_GROUP_IDS: ReadonlySet<number> = new Set([20000, 20001, 20002])

/** Official world shop group mappings derived from `worldmap_*.interactOverrideParams` (`7#pageShop,<groupId>`). */
export const EXPLORE_SHOP_GROUP_IDS_BY_SLUG: Readonly<Record<string, readonly number[]>> = {
  // 新芽山谷 - 狼嚎平原: 城镇商店 (漫漫商店), 云游商店 (缇缇的惊喜收获)
  '100-100004': [11010, 12010],
  // 弗利斯城邦 - 丰饶谷地: 城镇商店 (漫漫商店), 云游商店 (缇缇的惊喜收获), 伊冬书铺 (柳德米拉的伊冬特选)
  '101-101001': [11020, 12020, 13020],
  // 夏露露村: 水果商店 (缇娜娜果摊), 特殊兑换 (精致的贝壳)
  '200': [11011, 13010],
}

export const ALL_EXPLORE_SHOP_GROUP_IDS: ReadonlySet<number> = new Set(
  Object.values(EXPLORE_SHOP_GROUP_IDS_BY_SLUG).flat(),
)
