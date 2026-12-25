import { useMemo } from 'react'
import { ModuleHubGrid, type HubCardItem } from '@/components/wiki/ModuleHubGrid'
import { PageHeader } from '@/components/wiki/PageHeader'
import { useI18n } from '@/contexts/I18nContext'
import { HOMESTEAD_LIST, SHOP_DATA } from '@/data'
import { HOMESTEAD_SUB_PAGES, matchesHomesteadSubPage } from '@/data/homesteadSections'
import { HOMESTEAD_SHOP_GROUP_IDS } from '@/data/shopSections'
import { usePageSeo } from '@/hooks/usePageSeo'
import { formatMessage } from '@/i18n'

export function HomesteadHubPage() {
  const { t, localePath } = useI18n()
  const copy = t.modules.homestead
  const breadcrumbs = useMemo(
    () => [
      { name: t.site.name, path: '' },
      { name: copy.title, path: 'homestead' },
    ],
    [copy.title, t.site.name],
  )

  usePageSeo({
    title: copy.title,
    description: copy.description,
    path: 'homestead',
    breadcrumbs,
  })

  const homesteadShopGroups = SHOP_DATA.worldGroups.filter((g) =>
    HOMESTEAD_SHOP_GROUP_IDS.has(g.groupId),
  )
  const homesteadShopCount = homesteadShopGroups.reduce((sum, g) => sum + g.shops.length, 0)

  const items: HubCardItem[] = [
    ...HOMESTEAD_SUB_PAGES.map((section) => {
      const entries = HOMESTEAD_LIST.filter((e) => matchesHomesteadSubPage(e, section))
      const subCopy = t.homesteadSubPages[section.key]
      return {
        key: section.key,
        to: localePath(`homestead/${section.path}`),
        title: subCopy.title,
        description: subCopy.description,
        meta: <span className="md-pill num">{entries.length}</span>,
      }
    }),
    {
      key: 'shop',
      to: localePath('homestead/shop'),
      title: t.homesteadShop.title,
      description: t.homesteadShop.description,
      meta: (
        <span className="md-pill num">
          {formatMessage(t.shop.shopCountUnit, { count: homesteadShopCount })}
        </span>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        module="homestead"
        category={copy.category}
        title={copy.title}
        description={copy.description}
      />
      <ModuleHubGrid items={items} />
    </div>
  )
}
