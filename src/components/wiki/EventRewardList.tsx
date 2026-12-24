import { EntityLink, type EntityLinkKind } from '@/components/wiki/EntityLink'
import { useI18n } from '@/contexts/I18nContext'
import { resolveLocalizedText } from '@/i18n'
import type { EventItemRef, EventRewardEntityModule } from '@/types/wiki'

function mapModuleToKind(mod: EventRewardEntityModule): EntityLinkKind {
  switch (mod) {
    case 'characters':
      return 'character'
    case 'kibo':
      return 'kibo'
    case 'eggs':
      return 'kiboEgg'
    case 'equipment':
      return 'equipment'
    case 'soulessences':
      return 'soulessence'
    case 'items':
    default:
      return 'item'
  }
}

interface EventRewardListProps {
  rewards: EventItemRef[]
  compact?: boolean
}

export function EventRewardList({ rewards, compact = false }: EventRewardListProps) {
  const { locale } = useI18n()

  if (rewards.length === 0) return null

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: compact ? 'var(--wiki-space-1)' : 'var(--wiki-space-2)',
        alignItems: 'center',
      }}
    >
      {rewards.map((ref, idx) => {
        const key = `${ref.typeId}-${ref.id}-${idx}`
        const label =
          (ref.name ? resolveLocalizedText(ref.name, locale) : undefined) ??
          `#${ref.id}`
        if (ref.itemId && ref.entityModule) {
          return (
            <EntityLink
              key={key}
              kind={mapModuleToKind(ref.entityModule)}
              id={ref.itemId}
              count={ref.amount}
              compact={compact}
              fallbackLabel={label}
            />
          )
        }
        return (
          <span key={key} className="md-pill num">
            {ref.iconUrl && (
              <img
                src={ref.iconUrl}
                alt={label}
                style={{ width: 16, height: 16, objectFit: 'contain' }}
              />
            )}
            <span>{label}</span>
            {ref.amount > 1 && <span>×{ref.amount}</span>}
          </span>
        )
      })}
    </div>
  )
}
