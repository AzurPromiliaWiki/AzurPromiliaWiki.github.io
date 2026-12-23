import type { ReactNode } from 'react'

interface WikiSectionProps {
  title: string
  level?: 'major' | 'section'
  description?: string
  meta?: ReactNode
  actions?: ReactNode
  children: ReactNode
}

export function WikiSection({
  title,
  level = 'section',
  description,
  meta,
  actions,
  children,
}: WikiSectionProps) {
  const isMajor = level === 'major'
  const titleClass = isMajor ? 't-title-lg' : 't-title-md'

  return (
    <section className={`wiki-section${isMajor ? ' major' : ''}`}>
      <div className="wiki-section-header">
        <div className="wiki-section-heading">
          <div className="wiki-section-title-row">
            <h2 className={titleClass}>{title}</h2>
            {meta}
          </div>
          {description && <p className="muted t-body-sm">{description}</p>}
        </div>
        {actions && <div className="wiki-section-actions">{actions}</div>}
      </div>
      {children}
    </section>
  )
}

interface FieldGroupProps {
  label: string
  layout?: 'stack' | 'inline'
  children: ReactNode
}

export function FieldGroup({ label, layout = 'stack', children }: FieldGroupProps) {
  return (
    <div className={`wiki-field-group${layout === 'inline' ? ' inline' : ''}`}>
      <span className="wiki-field-label">{layout === 'inline' ? `${label}:` : label}</span>
      {children}
    </div>
  )
}
