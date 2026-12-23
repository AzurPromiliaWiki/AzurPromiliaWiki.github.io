import { useI18n } from '@/contexts/I18nContext'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import { stripUnityRichText } from '@/components/wiki/detailTextUtils'
import { TagPill } from '@/components/wiki/WikiBadges'
import { StatBonusPills, type CharacterSectionProps } from './shared'

export function CharacterResonanceTab({ entry }: CharacterSectionProps) {
  const { locale, t } = useI18n()
  const grades = entry.grades ?? []

  if (grades.length === 0) {
    return <p className="muted">{t.detail.noExtraData}</p>
  }

  return (
    <section className="stack-sm">
      <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.resonanceTitle}</h3>
      {grades.map((grade) => (
        <div key={grade.grade} className="surface-sub stack-sm">
          <div className="row">
            <TagPill label={formatMessage(t.detail.resonanceTier, { tier: grade.grade })} tone="accent" />
            <h4 style={{ fontSize: 14 }}>{resolveLocalizedText(grade.title, locale)}</h4>
          </div>
          <p className="muted pre-line" style={{ fontSize: 14, lineHeight: '20px' }}>
            {stripUnityRichText(resolveLocalizedText(grade.description, locale) ?? '')}
          </p>
          {grade.statBonuses && grade.statBonuses.length > 0 && <StatBonusPills bonuses={grade.statBonuses} />}
          {grade.quoteBody && (
            <blockquote className="quote-block">{resolveLocalizedText(grade.quoteBody, locale)}</blockquote>
          )}
        </div>
      ))}
    </section>
  )
}
