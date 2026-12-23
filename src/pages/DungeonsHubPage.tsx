import { useMemo } from 'react'
import { ModuleHubGrid, type HubCardItem } from '@/components/wiki/ModuleHubGrid'
import { PageHeader } from '@/components/wiki/PageHeader'
import { useI18n } from '@/contexts/I18nContext'
import { DUNGEONS_LIST } from '@/data'
import { DUNGEON_SUB_PAGES } from '@/data/dungeonSections'
import { usePageSeo } from '@/hooks/usePageSeo'
import { formatMessage } from '@/i18n'

export function DungeonsHubPage() {
  const { t, localePath } = useI18n()
  const copy = t.modules.dungeons
  const breadcrumbs = useMemo(
    () => [
      { name: t.site.name, path: '' },
      { name: copy.title, path: 'dungeons' },
    ],
    [copy.title, t.site.name],
  )

  usePageSeo({
    title: copy.title,
    description: copy.description,
    path: 'dungeons',
    breadcrumbs,
  })

  const items: HubCardItem[] = DUNGEON_SUB_PAGES.map((section) => {
    const entries = DUNGEONS_LIST.filter((e) => section.categories.includes(e.category))
    const stageCount = entries.reduce((sum, e) => sum + e.stages.length, 0)
    const subCopy = t.dungeonSubPages[section.key]
    return {
      key: section.key,
      to: localePath(`dungeons/${section.path}`),
      title: subCopy.title,
      description: subCopy.description,
      meta: (
        <>
          <span className="md-pill num">{entries.length}</span>
          {stageCount !== entries.length && (
            <span className="md-pill">
              {formatMessage(t.detail.stageCountUnit, { count: stageCount })}
            </span>
          )}
        </>
      ),
    }
  })

  return (
    <div>
      <PageHeader
        module="dungeons"
        category={copy.category}
        title={copy.title}
        description={copy.description}
      />
      <ModuleHubGrid items={items} />
    </div>
  )
}
