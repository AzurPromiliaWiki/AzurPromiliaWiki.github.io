import type { ReactNode } from 'react'
import { useI18n } from '@/contexts/I18nContext'
import type { WikiModuleKey } from '@/types/wiki'
import { Breadcrumbs, type BreadcrumbItem } from './Breadcrumbs'
import { ModuleIcon } from './ModuleIcon'

interface PageHeaderProps {
  module: WikiModuleKey
  category: string
  title: string
  description: string
  breadcrumbs?: BreadcrumbItem[]
  trailing?: ReactNode
}

export function PageHeader({
  module,
  category,
  title,
  description,
  breadcrumbs,
  trailing,
}: PageHeaderProps) {
  const { t, localePath } = useI18n()
  const resolvedBreadcrumbs: BreadcrumbItem[] = breadcrumbs ?? [
    { label: t.nav.home, to: localePath() },
    { label: title },
  ]

  return (
    <section className="stack" style={{ marginBottom: 24 }}>
      <Breadcrumbs items={resolvedBreadcrumbs} />

      <div className="row-between" style={{ alignItems: 'flex-start' }}>
        <div className="row-nowrap" style={{ alignItems: 'flex-start', gap: 16 }}>
          <span className="icon-box" style={{ width: 48, height: 48 }}>
            <ModuleIcon module={module} size={24} />
          </span>
          <div className="stack-sm" style={{ gap: 4 }}>
            <span className="primary-text t-label-md">{category}</span>
            <h1 className="t-headline-md">{title}</h1>
            <p className="muted t-body-md" style={{ maxWidth: 680 }}>
              {description}
            </p>
          </div>
        </div>

        {trailing && <div>{trailing}</div>}
      </div>
    </section>
  )
}
