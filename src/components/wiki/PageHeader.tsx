import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import type { WikiModuleKey } from '@/types/wiki'
import { ModuleIcon } from './ModuleIcon'

interface PageHeaderProps {
  module: WikiModuleKey
  category: string
  title: string
  description: string
  trailing?: ReactNode
}

export function PageHeader({
  module,
  category,
  title,
  description,
  trailing,
}: PageHeaderProps) {
  const { t, localePath } = useI18n()

  return (
    <section className="stack" style={{ marginBottom: 20 }}>
      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <Link to={localePath()}>{t.nav.home}</Link>
        <ChevronRight size={14} />
        <span>{title}</span>
      </nav>

      <div className="row-between" style={{ alignItems: 'flex-start' }}>
        <div className="row-nowrap" style={{ alignItems: 'flex-start', gap: 16 }}>
          <span className="icon-box" style={{ width: 48, height: 48 }}>
            <ModuleIcon module={module} size={24} />
          </span>
          <div className="stack-sm" style={{ gap: 6 }}>
            <div>
              <span className="md-pill accent">{category}</span>
            </div>
            <h1 style={{ fontSize: 28, lineHeight: '36px', fontWeight: 400 }}>{title}</h1>
            <p className="muted" style={{ fontSize: 14, lineHeight: '20px', letterSpacing: '0.25px', maxWidth: 680 }}>
              {description}
            </p>
          </div>
        </div>

        {trailing && <div>{trailing}</div>}
      </div>
    </section>
  )
}
