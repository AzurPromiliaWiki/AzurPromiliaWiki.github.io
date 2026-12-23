import { stripUnityRichText } from '@/components/wiki/detailTextUtils'
import { SectionCard } from '@/components/wiki/SectionCard'
import { InlineEmpty } from '@/components/wiki/StatePanel'
import { TagPill } from '@/components/wiki/WikiBadges'
import { WikiSection } from '@/components/wiki/WikiSection'
import { useI18n } from '@/contexts/I18nContext'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import { StatBonusPills, type CharacterSectionProps } from './shared'

export function CharacterResonanceTab({ entry }: CharacterSectionProps) {
  const { locale, t } = useI18n()
  const grades = entry.grades ?? []

  if (grades.length === 0) {
    return <InlineEmpty />
  }

  return (
    <WikiSection title={t.detail.resonanceTitle}>
      <div className="stack">
        {grades.map((grade) => (
          <SectionCard
            key={grade.grade}
            leading={
              <TagPill
                label={formatMessage(t.detail.resonanceTier, { tier: grade.grade })}
                tone="accent"
              />
            }
            title={resolveLocalizedText(grade.title, locale) ?? undefined}
          >
            <p className="muted t-body-md pre-line">
              {stripUnityRichText(resolveLocalizedText(grade.description, locale) ?? '')}
            </p>
            {grade.statBonuses && grade.statBonuses.length > 0 && (
              <StatBonusPills bonuses={grade.statBonuses} />
            )}
            {grade.quoteBody && (
              <blockquote className="quote-block">
                {resolveLocalizedText(grade.quoteBody, locale)}
              </blockquote>
            )}
          </SectionCard>
        ))}
      </div>
    </WikiSection>
  )
}
