import { EntityLink } from '@/components/wiki/EntityLink'
import { SectionCard } from '@/components/wiki/SectionCard'
import { InlineEmpty } from '@/components/wiki/StatePanel'
import { TagPill } from '@/components/wiki/WikiBadges'
import { WikiSection } from '@/components/wiki/WikiSection'
import { useI18n } from '@/contexts/I18nContext'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { EggEntry } from '@/types/wiki'

interface EggHatchTabProps {
  entry: EggEntry
}

export function EggHatchTab({ entry }: EggHatchTabProps) {
  const { locale, t } = useI18n()
  const totalHatchWeight = entry.hatchPool.reduce((sum, item) => sum + item.weight, 0) || 1
  const isDedicated = entry.hatchPool.length === 1
  const qLabels = t.detail.kiboQualityLabels as Record<string, string>

  return (
    <div className="stack-lg">
      {entry.specialDesc && (
        <WikiSection title={t.detail.eggSpecialDesc}>
          <SectionCard>
            <p className="t-body-md pre-line">{resolveLocalizedText(entry.specialDesc, locale)}</p>
          </SectionCard>
        </WikiSection>
      )}

      {entry.probWeights && entry.probWeights.length > 0 && (() => {
        const totalQualityWeight = entry.probWeights.reduce((sum, pw) => sum + pw.weight, 0) || 1
        return (
          <WikiSection title={t.detail.kiboEggProb}>
            <SectionCard>
              <div className="row" style={{ gap: 6 }}>
                {entry.probWeights.map((pw) => {
                  const qLabel =
                    qLabels[String(pw.tier)] ??
                    formatMessage(t.detail.kiboTierLabel, { tier: pw.tier })
                  return (
                    <span key={pw.tier} className="md-pill">
                      <span>{qLabel}</span>
                      <span className="mono num">
                        {Number(((pw.weight / totalQualityWeight) * 100).toFixed(3))}%
                      </span>
                    </span>
                  )
                })}
              </div>
            </SectionCard>
          </WikiSection>
        )
      })()}

      <WikiSection
        title={t.detail.eggHatchPool}
        actions={
          <>
            <TagPill
              label={isDedicated ? t.detail.eggDedicatedBadge : t.detail.eggPoolBadge}
              tone={isDedicated ? 'accent' : 'neutral'}
            />
            <span className="mono num muted t-label-md">
              {formatMessage(t.detail.eggHatchCount, { count: entry.hatchPool.length })}
            </span>
          </>
        }
      >
        <SectionCard>
          {entry.hatchPool.length > 0 ? (
            <div className="row" style={{ gap: 6 }}>
              {entry.hatchPool.map((item) => {
                const pct = Number(((item.weight / totalHatchWeight) * 100).toFixed(2))
                return (
                  <EntityLink
                    key={item.kiboId}
                    kind="kibo"
                    id={item.kiboId}
                    suffix={!isDedicated ? <span className="mono num">{pct}%</span> : undefined}
                  />
                )
              })}
            </div>
          ) : (
            <InlineEmpty />
          )}
        </SectionCard>
      </WikiSection>
    </div>
  )
}
