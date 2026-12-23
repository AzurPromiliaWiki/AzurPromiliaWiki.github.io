import { useMemo } from 'react'
import { ModuleHubGrid, type HubCardItem } from '@/components/wiki/ModuleHubGrid'
import { PageHeader } from '@/components/wiki/PageHeader'
import { useI18n } from '@/contexts/I18nContext'
import { ITEMS_LIST } from '@/data'
import { ITEM_SUB_PAGES, matchesItemSubPage } from '@/data/itemSections'
import { usePageSeo } from '@/hooks/usePageSeo'

export function ItemsHubPage() {
  const { t, localePath } = useI18n()
  const copy = t.modules.items
  const breadcrumbs = useMemo(
    () => [
      { name: t.site.name, path: '' },
      { name: copy.title, path: 'items' },
    ],
    [copy.title, t.site.name],
  )

  usePageSeo({
    title: copy.title,
    description: copy.description,
    path: 'items',
    breadcrumbs,
  })

  const items: HubCardItem[] = ITEM_SUB_PAGES.map((section) => {
    const entries = ITEMS_LIST.filter((e) => matchesItemSubPage(e, section))
    const subCopy = t.itemSubPages[section.key]
    return {
      key: section.key,
      to: localePath(`items/${section.path}`),
      title: subCopy.title,
      description: subCopy.description,
      meta: <span className="md-pill num">{entries.length}</span>,
    }
  })

  return (
    <div>
      <PageHeader
        module="items"
        category={copy.category}
        title={copy.title}
        description={copy.description}
      />
      <ModuleHubGrid items={items} />
    </div>
  )
}
