import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { InteractiveCard } from './SectionCard'

export interface HubCardItem {
  key: string
  to: string
  title: string
  description: string
  meta?: ReactNode
}

interface ModuleHubGridProps {
  items: HubCardItem[]
}

export function ModuleHubGrid({ items }: ModuleHubGridProps) {
  return (
    <div className="grid-2" style={{ gap: 16 }}>
      {items.map((item) => (
        <InteractiveCard key={item.key} to={item.to}>
          <div className="row-between">
            <h2 className="t-title-md">{item.title}</h2>
            <ChevronRight size={16} className="muted" aria-hidden="true" />
          </div>
          <p className="muted t-body-md">{item.description}</p>
          {item.meta && (
            <div className="row" style={{ gap: 6, marginTop: 2 }}>
              {item.meta}
            </div>
          )}
        </InteractiveCard>
      ))}
    </div>
  )
}
