import type { ReactNode } from 'react'
import { useI18n } from '@/contexts/I18nContext'

interface StatePanelProps {
  icon: ReactNode
  iconSize?: number
  code?: string
  title: string
  description: string
  headingLevel?: 'h1' | 'h2'
  hint?: ReactNode
  action?: ReactNode
}

export function StatePanel({
  icon,
  iconSize = 56,
  code,
  title,
  description,
  headingLevel = 'h1',
  hint,
  action,
}: StatePanelProps) {
  const Heading = headingLevel
  const titleClass = headingLevel === 'h1' ? 't-headline-md' : 't-headline-sm'

  return (
    <div className="wiki-state-panel">
      <span className="icon-box" style={{ width: iconSize, height: iconSize }}>
        {icon}
      </span>
      {code && (
        <span className="mono primary-text t-label-lg" style={{ letterSpacing: '0.1em' }}>
          {code}
        </span>
      )}
      <Heading className={titleClass}>{title}</Heading>
      <p className="muted t-body-md wiki-state-desc">{description}</p>
      {hint}
      {action}
    </div>
  )
}

interface InlineEmptyProps {
  message?: string
}

export function InlineEmpty({ message }: InlineEmptyProps) {
  const { t } = useI18n()
  return <p className="muted t-body-md">{message ?? t.detail.noExtraData}</p>
}
