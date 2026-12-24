import { useMemo } from 'react'
import { ModuleHubGrid, type HubCardItem } from '@/components/wiki/ModuleHubGrid'
import { PageHeader } from '@/components/wiki/PageHeader'
import { useI18n } from '@/contexts/I18nContext'
import { EVENTS_LIST } from '@/data'
import {
  EVENT_ARCHIVE_VERSIONS,
  EVENT_SUB_PAGES,
  getEventSubPagePath,
} from '@/data/eventSections'
import { usePageSeo } from '@/hooks/usePageSeo'
import { formatMessage } from '@/i18n'

export function EventsHubPage() {
  const { t, localePath } = useI18n()
  const copy = t.modules.events

  const breadcrumbs = useMemo(
    () => [
      { name: t.site.name, path: '' },
      { name: copy.title, path: 'events' },
    ],
    [copy.title, t.site.name],
  )

  usePageSeo({
    title: copy.title,
    description: copy.description,
    path: 'events',
    breadcrumbs,
  })

  const permanentCount = useMemo(
    () => EVENTS_LIST.filter((e) => e.isPermanent).length,
    [],
  )
  const currentCount = useMemo(
    () => EVENTS_LIST.filter((e) => !e.isPermanent).length,
    [],
  )

  const items: HubCardItem[] = EVENT_SUB_PAGES.map((section) => {
    const subCopy = t.events.subPages[section.key]
    const meta =
      section.key === 'permanent' ? (
        <>
          <span className="md-pill num">
            {formatMessage(t.events.countUnit, { count: permanentCount })}
          </span>
          <span className="md-pill">{t.events.tabGacha}</span>
        </>
      ) : section.key === 'current' ? (
        <>
          <span className="md-pill num">
            {formatMessage(t.events.countUnit, { count: currentCount })}
          </span>
          <span className="md-pill">{t.events.tabGacha}</span>
          <span className="md-pill">{t.events.tabStarlightShop}</span>
          <span className="md-pill">{t.events.tabBattlePass}</span>
        </>
      ) : (
        <span className="md-pill num">{EVENT_ARCHIVE_VERSIONS.length}</span>
      )

    return {
      key: section.key,
      to: localePath(`events/${getEventSubPagePath(section.key)}`),
      title: subCopy.title,
      description: subCopy.description,
      meta,
    }
  })

  return (
    <div>
      <PageHeader
        module="events"
        category={copy.category}
        title={copy.title}
        description={copy.description}
      />
      <ModuleHubGrid items={items} />
    </div>
  )
}
