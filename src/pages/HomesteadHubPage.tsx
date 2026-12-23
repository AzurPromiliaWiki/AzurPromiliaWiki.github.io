import { useMemo } from 'react'
import { ModuleHubGrid, type HubCardItem } from '@/components/wiki/ModuleHubGrid'
import { PageHeader } from '@/components/wiki/PageHeader'
import { useI18n } from '@/contexts/I18nContext'
import { HOMESTEAD_LIST } from '@/data'
import { HOMESTEAD_SUB_PAGES, matchesHomesteadSubPage } from '@/data/homesteadSections'
import { usePageSeo } from '@/hooks/usePageSeo'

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

  const items: HubCardItem[] = HOMESTEAD_SUB_PAGES.map((section) => {
    const entries = HOMESTEAD_LIST.filter((e) => matchesHomesteadSubPage(e, section))
    const subCopy = t.homesteadSubPages[section.key]
    return {
      key: section.key,
      to: localePath(`homestead/${section.path}`),
      title: subCopy.title,
      description: subCopy.description,
      meta: <span className="md-pill num">{entries.length}</span>,
    }
  })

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
