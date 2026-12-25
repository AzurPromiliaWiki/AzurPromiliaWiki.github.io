import { useMemo } from 'react'
import { PageHeader } from '@/components/wiki/PageHeader'
import { ShopGroupBrowser } from '@/components/wiki/ShopShared'
import { useI18n } from '@/contexts/I18nContext'
import { SHOP_DATA } from '@/data'
import { HOMESTEAD_SHOP_GROUP_IDS } from '@/data/shopSections'
import { usePageSeo } from '@/hooks/usePageSeo'

export function HomesteadShopPage() {
  const { t, localePath } = useI18n()
  const copy = t.homesteadShop
  const breadcrumbs = useMemo(
    () => [
      { name: t.site.name, path: '' },
      { name: t.modules.homestead.title, path: 'homestead' },
      { name: copy.title, path: 'homestead/shop' },
    ],
    [copy.title, t.modules.homestead.title, t.site.name],
  )
  const headerBreadcrumbs = useMemo(
    () => [
      { label: t.site.name, to: localePath() },
      { label: t.modules.homestead.title, to: localePath('homestead') },
      { label: copy.title },
    ],
    [copy.title, localePath, t.modules.homestead.title, t.site.name],
  )

  usePageSeo({
    title: `${copy.title} - ${t.modules.homestead.title}`,
    description: copy.description,
    path: 'homestead/shop',
    breadcrumbs,
  })

  const groups = useMemo(
    () => SHOP_DATA.worldGroups.filter((g) => HOMESTEAD_SHOP_GROUP_IDS.has(g.groupId)),
    [],
  )

  return (
    <div className="stack-lg">
      <PageHeader
        module="homestead"
        category={t.modules.homestead.category}
        title={copy.title}
        description={copy.description}
        breadcrumbs={headerBreadcrumbs}
      />
      <ShopGroupBrowser groups={groups} superscripts={SHOP_DATA.superscripts} />
    </div>
  )
}
