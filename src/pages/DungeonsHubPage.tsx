import { ChevronRight } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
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

  return (
    <div>
      <PageHeader
        module="dungeons"
        category={copy.category}
        title={copy.title}
        description={copy.description}
      />

      <div className="grid-2" style={{ gap: 14 }}>
        {DUNGEON_SUB_PAGES.map((section) => {
          const entries = DUNGEONS_LIST.filter((e) => section.categories.includes(e.category))
          const stageCount = entries.reduce((sum, e) => sum + e.stages.length, 0)
          const subCopy = t.dungeonSubPages[section.key]

          return (
            <Link
              key={section.key}
              to={localePath(`dungeons/${section.path}`)}
              className="surface stack-sm"
              style={{
                padding: '16px 18px',
                textDecoration: 'none',
                color: 'inherit',
                transition: 'border-color 0.15s ease, background-color 0.15s ease',
              }}
            >
              <div className="row-between">
                <strong style={{ fontSize: 16, lineHeight: '22px', fontWeight: 500 }}>{subCopy.title}</strong>
                <ChevronRight size={16} className="muted" />
              </div>
              <p className="muted" style={{ fontSize: 13, lineHeight: '18px' }}>{subCopy.description}</p>
              <div className="row" style={{ gap: 6, marginTop: 2 }}>
                <span className="md-pill">{entries.length}</span>
                {stageCount !== entries.length && (
                  <span className="md-pill">
                    {formatMessage(t.detail.stageCountUnit, { count: stageCount })}
                  </span>
                )}
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
