import { useI18n } from '@/contexts/I18nContext'
import { resolveLocalizedText } from '@/i18n'
import type { CharacterEntry, CharacterStatBonus } from '@/types/wiki'
import { formatStatValue } from '@/components/wiki/detailTextUtils'
import { StatIcon } from '@/components/wiki/WikiBadges'

export interface CharacterSectionProps {
  entry: CharacterEntry
}

interface StatBonusPillsProps {
  bonuses: CharacterStatBonus[]
}

export function StatBonusPills({ bonuses }: StatBonusPillsProps) {
  const { locale } = useI18n()
  return (
    <div className="row" style={{ gap: 6 }}>
      {bonuses.map((bonus) => (
        <span key={`${bonus.attrId}-${bonus.value}`} className="md-pill accent">
          <StatIcon attrId={bonus.attrId} size={13} />
          <span>{resolveLocalizedText(bonus.name, locale)}</span>
          <span className="mono">+{formatStatValue(bonus)}</span>
        </span>
      ))}
    </div>
  )
}
