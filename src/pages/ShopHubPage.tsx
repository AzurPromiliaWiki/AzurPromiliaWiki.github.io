import { useMemo } from 'react'
import { ModuleHubGrid, type HubCardItem } from '@/components/wiki/ModuleHubGrid'
import { PageHeader } from '@/components/wiki/PageHeader'
import { useI18n } from '@/contexts/I18nContext'
import { STARLIGHT_SHOP_GROUP_ID } from '@/data/eventSections'
import { SHOP_DATA } from '@/data'
import { SHOP_SUB_PAGES } from '@/data/shopSections'
import { usePageSeo } from '@/hooks/usePageSeo'
import { formatMessage } from '@/i18n'

export function ShopHubPage() {
  const { t, localePath } = useI18n()
  const copy = t.modules.shop
  const breadcrumbs = useMemo(
    () => [
      { name: t.site.name, path: '' },
      { name: copy.title, path: 'shop' },
    ],
    [copy.title, t.site.name],
  )

  usePageSeo({
    title: copy.title,
    description: copy.description,
    path: 'shop',
    breadcrumbs,
  })

  const items: HubCardItem[] = SHOP_SUB_PAGES.map((section) => {
    const subCopy = t.shopSubPages[section.key]
    let meta = null
    if (section.key === 'mall') {
      const count = SHOP_DATA.mallGroups.reduce(
        (sum, g) => sum + g.shops.reduce((s, sh) => s + sh.goods.length, 0),
        0,
      )
      meta = (
        <span className="md-pill num">
          {formatMessage(t.shop.goodsCountUnit, { count })}
        </span>
      )
    } else if (section.key === 'exchange') {
      const count = SHOP_DATA.exchangeGroups
        .filter((g) => g.groupId !== STARLIGHT_SHOP_GROUP_ID)
        .reduce(
          (sum, g) => sum + g.shops.reduce((s, sh) => s + sh.goods.length, 0),
          0,
        )
      meta = (
        <span className="md-pill num">
          {formatMessage(t.shop.goodsCountUnit, { count })}
        </span>
      )
    } else {
      const shopCount = SHOP_DATA.worldGroups.reduce((sum, g) => sum + g.shops.length, 0)
      const count = SHOP_DATA.worldGroups.reduce(
        (sum, g) => sum + g.shops.reduce((s, sh) => s + sh.goods.length, 0),
        0,
      )
      meta = (
        <>
          <span className="md-pill num">
            {formatMessage(t.shop.shopCountUnit, { count: shopCount })}
          </span>
          <span className="md-pill num">
            {formatMessage(t.shop.goodsCountUnit, { count })}
          </span>
        </>
      )
    }

    return {
      key: section.key,
      to: localePath(`shop/${section.path}`),
      title: subCopy.title,
      description: subCopy.description,
      meta,
    }
  })

  return (
    <div>
      <PageHeader
        module="shop"
        category={copy.category}
        title={copy.title}
        description={copy.description}
      />
      <ModuleHubGrid items={items} />
    </div>
  )
}
