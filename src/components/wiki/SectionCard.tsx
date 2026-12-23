import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { getRarityClass } from './rarity'

interface SectionCardProps {
  id?: string
  title?: string
  leading?: ReactNode
  badges?: ReactNode
  actions?: ReactNode
  tone?: 'default' | 'subtle'
  rarity?: number
  highlighted?: boolean
  flush?: boolean
  sub?: boolean
  compact?: boolean
  children: ReactNode
}

export function SectionCard({
  id,
  title,
  leading,
  badges,
  actions,
  tone = 'default',
  rarity,
  highlighted = false,
  flush = false,
  sub = false,
  compact = false,
  children,
}: SectionCardProps) {
  const rarityClass = getRarityClass(rarity)
  const classes = [
    sub ? 'wiki-subcard' : 'wiki-card',
    !sub && tone === 'subtle' ? 'subtle' : '',
    !sub && flush ? 'flush' : '',
    sub && compact ? 'compact' : '',
    highlighted ? 'highlighted' : '',
    rarityClass ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  const hasHeader = Boolean(title || leading || badges || actions)

  return (
    <div id={id} className={classes}>
      {hasHeader && (
        <div className="wiki-card-header">
          <div className="row" style={{ gap: 8, minWidth: 0, flex: '1 1 auto' }}>
            {leading}
            {title && <h3 className="t-title-sm">{title}</h3>}
            {badges}
          </div>
          {actions && <div className="row" style={{ gap: 6, flexShrink: 0 }}>{actions}</div>}
        </div>
      )}
      {children}
    </div>
  )
}

interface InteractiveCardProps {
  to: string
  compact?: boolean
  children: ReactNode
}

export function InteractiveCard({ to, compact = false, children }: InteractiveCardProps) {
  return (
    <Link to={to} className={`wiki-interactive-card${compact ? ' compact' : ''}`}>
      {children}
    </Link>
  )
}
