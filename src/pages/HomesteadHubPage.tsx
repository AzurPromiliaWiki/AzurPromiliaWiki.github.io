import { ChevronRight } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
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

  return (
    <div>
      <PageHeader
        module="homestead"
        category={copy.category}
        title={copy.title}
        description={copy.description}
      />

      <div className="grid-2" style={{ gap: 14 }}>
        {HOMESTEAD_SUB_PAGES.map((section) => {
          const entries = HOMESTEAD_LIST.filter((e) => matchesHomesteadSubPage(e, section))
          const subCopy = t.homesteadSubPages[section.key]

          return (
            <Link
              key={section.key}
              to={localePath(`homestead/${section.path}`)}
              className="surface stack-sm"
              style={{
                padding: '16px 18px',
                textDecoration: 'none',
                color: 'inherit',
                transition: 'border-color 0.15s ease, background-color 0.15s ease',
              }}
            >
              <div className="row-between">
                <strong style={{ fontSize: 16, lineHeight: '22px', fontWeight: 500 }}>
                  {subCopy.title}
                </strong>
                <ChevronRight size={16} className="muted" />
              </div>
              <p className="muted" style={{ fontSize: 13, lineHeight: '18px' }}>
                {subCopy.description}
              </p>
              <div className="row" style={{ gap: 6, marginTop: 2 }}>
                <span className="md-pill">{entries.length}</span>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
