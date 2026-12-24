import { ArrowRight, History } from 'lucide-react'
import { Button } from 'material/react'
import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EventRewardList } from '@/components/wiki/EventRewardList'
import { PageHeader } from '@/components/wiki/PageHeader'
import { InteractiveCard } from '@/components/wiki/SectionCard'
import { StatePanel } from '@/components/wiki/StatePanel'
import { SubPageNavChips, type SubPageNavChipItem } from '@/components/wiki/SubPageNavChips'
import { useI18n } from '@/contexts/I18nContext'
import { EVENTS_LIST } from '@/data'
import {
  EVENT_ARCHIVE_VERSIONS,
  EVENT_SUB_PAGES,
  getEventSubPagePath,
} from '@/data/eventSections'
import { usePageSeo } from '@/hooks/usePageSeo'
import { formatMessage, resolveLocalizedText } from '@/i18n'

export function EventsArchivePage() {
  const { version } = useParams<{ version?: string }>()
  const { t, locale, localePath } = useI18n()
  const copy = t.modules.events
  const subCopy = t.events.subPages.archive

  const selectedVersion = useMemo(
    () => (version ? EVENT_ARCHIVE_VERSIONS.find((v) => v.version === version) : undefined),
    [version],
  )

  const subNavItems: SubPageNavChipItem[] = useMemo(
    () =>
      EVENT_SUB_PAGES.map((s) => ({
        key: s.key,
        to: localePath(`events/${getEventSubPagePath(s.key)}`),
        label: t.events.subPages[s.key].title,
        count:
          s.key === 'permanent'
            ? EVENTS_LIST.filter((e) => e.isPermanent).length
            : s.key === 'current'
              ? EVENTS_LIST.filter((e) => !e.isPermanent).length
              : EVENT_ARCHIVE_VERSIONS.length,
      })),
    [localePath, t.events.subPages],
  )

  const breadcrumbs = useMemo(
    () =>
      selectedVersion
        ? [
            { name: t.site.name, path: '' },
            { name: copy.title, path: 'events' },
            { name: subCopy.title, path: 'events/archive' },
            { name: selectedVersion.label, path: `events/archive/${selectedVersion.version}` },
          ]
        : [
            { name: t.site.name, path: '' },
            { name: copy.title, path: 'events' },
            { name: subCopy.title, path: 'events/archive' },
          ],
    [copy.title, selectedVersion, subCopy.title, t.site.name],
  )

  usePageSeo({
    title: selectedVersion
      ? `${selectedVersion.label} · ${subCopy.title}`
      : `${subCopy.title} · ${copy.title}`,
    description: subCopy.description,
    path: selectedVersion ? `events/archive/${selectedVersion.version}` : 'events/archive',
    breadcrumbs,
  })

  if (version && !selectedVersion) {
    return (
      <StatePanel
        icon={<History size={24} aria-hidden="true" />}
        code="404"
        title={t.events.archiveVersionNotFound}
        description={t.events.archiveEmpty}
        action={
          <Link to={localePath('events/archive')}>
            <Button variant="filled">{t.events.backToArchive}</Button>
          </Link>
        }
      />
    )
  }

  if (selectedVersion) {
    const versionEvents = EVENTS_LIST.filter((e) =>
      selectedVersion.eventIds.includes(e.gameId ?? -1),
    )
    return (
      <div>
        <PageHeader
          module="events"
          category={copy.category}
          title={selectedVersion.label}
          description={subCopy.description}
          trailing={
            <span className="md-pill num">
              {formatMessage(t.events.countUnit, { count: versionEvents.length })}
            </span>
          }
        />
        <div className="stack-lg">
          <SubPageNavChips items={subNavItems} ariaLabel={copy.title} />
          <div className="grid-2">
            {versionEvents.map((ev) => {
              const name = resolveLocalizedText(ev.name, locale) ?? ev.id
              const summary = resolveLocalizedText(ev.summary, locale)
              return (
                <InteractiveCard key={ev.id} to={localePath(`events/${ev.slug}`)}>
                  <div className="stack-sm">
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 'var(--wiki-space-2)',
                      }}
                    >
                      <span className="md-pill accent">
                        {t.events.categories[ev.category]}
                      </span>
                      <ArrowRight size={16} aria-hidden="true" className="muted" />
                    </div>
                    <h3 className="t-title-sm" style={{ margin: 0 }}>
                      {name}
                    </h3>
                    {summary && summary !== name && (
                      <p className="muted t-body-sm" style={{ margin: 0 }}>
                        {summary}
                      </p>
                    )}
                    {ev.rewardShow.length > 0 && (
                      <EventRewardList rewards={ev.rewardShow} compact />
                    )}
                  </div>
                </InteractiveCard>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        module="events"
        category={copy.category}
        title={subCopy.title}
        description={subCopy.description}
        trailing={
          <span className="md-pill num">{EVENT_ARCHIVE_VERSIONS.length}</span>
        }
      />

      <div className="stack-lg">
        <SubPageNavChips items={subNavItems} ariaLabel={copy.title} />

        {EVENT_ARCHIVE_VERSIONS.length === 0 ? (
          <StatePanel
            icon={<History size={24} aria-hidden="true" />}
            headingLevel="h2"
            title={subCopy.title}
            description={t.events.archiveEmpty}
            action={
              <Link to={localePath(`events/${getEventSubPagePath('current')}`)}>
                <Button variant="tonal">{t.events.subPages.current.title}</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid-2">
            {EVENT_ARCHIVE_VERSIONS.map((ver) => (
              <InteractiveCard
                key={ver.version}
                to={localePath(`events/${ver.version}`)}
              >
                <div className="stack-sm">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 'var(--wiki-space-2)',
                    }}
                  >
                    <h3 className="t-title-md" style={{ margin: 0 }}>
                      {ver.label}
                    </h3>
                    <ArrowRight size={16} aria-hidden="true" className="muted" />
                  </div>
                  <span className="md-pill num">
                    {formatMessage(t.events.countUnit, { count: ver.eventIds.length })}
                  </span>
                </div>
              </InteractiveCard>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
