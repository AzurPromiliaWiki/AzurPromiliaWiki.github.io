import { Divider } from 'material/react'
import type { ReactNode } from 'react'
import { Breadcrumbs, type BreadcrumbItem } from './Breadcrumbs'

interface DetailHeaderProps {
  breadcrumbs: BreadcrumbItem[]
  leading: ReactNode
  eyebrow: string
  title: string
  subtitle?: string
  badges?: ReactNode
  tabs?: ReactNode
}

export function DetailHeader({
  breadcrumbs,
  leading,
  eyebrow,
  title,
  subtitle,
  badges,
  tabs,
}: DetailHeaderProps) {
  return (
    <>
      <Breadcrumbs items={breadcrumbs} />

      <div>
        <div
          className="row-nowrap"
          style={{ paddingBottom: 16, alignItems: 'flex-start', gap: 16 }}
        >
          {leading}
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="row" style={{ gap: 8 }}>
              <span className="primary-text t-label-md">{eyebrow}</span>
              {badges}
            </div>
            <h1 className="t-headline-md" style={{ marginTop: 4 }}>
              {title}
            </h1>
            {subtitle && (
              <p className="muted t-body-md pre-line" style={{ marginTop: 6 }}>
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <Divider />

        {tabs && (
          <>
            {tabs}
            <Divider />
          </>
        )}
      </div>
    </>
  )
}
