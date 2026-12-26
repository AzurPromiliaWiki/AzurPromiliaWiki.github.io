import type { ReactNode } from 'react'

export interface KeyValueItem {
  label: string
  value: ReactNode
}

interface KeyValueGridProps {
  items: KeyValueItem[]
  columns?: 2 | 4
  variant?: 'rows' | 'tiles'
}

export function KeyValueGrid({
  items,
  columns = 2,
  variant = 'rows',
}: KeyValueGridProps) {
  if (items.length === 0) return null

  const gridClass = [
    'wiki-kv-grid',
    columns === 4 ? 'cols-4' : 'cols-2',
    variant === 'tiles' ? 'tiles' : '',
  ]
    .filter(Boolean)
    .join(' ')

  if (variant === 'tiles') {
    return (
      <dl className={gridClass}>
        {items.map((item) => (
          <div key={item.label} className="wiki-kv-tile">
            <dt className="muted t-label-md">{item.label}</dt>
            <dd className="t-title-sm" style={{ margin: 0, minWidth: 0, overflowWrap: 'anywhere' }}>
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    )
  }

  return (
    <dl className={gridClass}>
      {items.map((item) => (
        <div key={item.label} className="infobox-row">
          <dt className="muted t-body-md" style={{ flexShrink: 0 }}>
            {item.label}
          </dt>
          <dd
            className="t-body-md"
            style={{ margin: 0, minWidth: 0, textAlign: 'right', fontWeight: 500, overflowWrap: 'anywhere' }}
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
