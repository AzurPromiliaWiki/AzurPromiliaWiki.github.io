import { useI18n } from '@/contexts/I18nContext'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import { EntityLink } from '@/components/wiki/EntityLink'
import { TagPill } from '@/components/wiki/WikiBadges'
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
    <div className="stack">
      {entry.specialDesc && (
        <div className="surface-sub stack-sm" style={{ gap: 6 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
            {t.detail.eggSpecialDesc}
          </div>
          <p style={{ fontSize: 14, lineHeight: '22px', whiteSpace: 'pre-line', margin: 0 }}>
            {resolveLocalizedText(entry.specialDesc, locale)}
          </p>
        </div>
      )}

      {entry.probWeights && entry.probWeights.length > 0 && (() => {
        const totalQualityWeight = entry.probWeights.reduce((sum, pw) => sum + pw.weight, 0) || 1
        return (
          <div className="surface-sub stack-sm" style={{ gap: 6 }}>
            <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
              {t.detail.kiboEggProb}
            </div>
            <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
              {entry.probWeights.map((pw) => {
                const qLabel =
                  qLabels[String(pw.tier)] ?? formatMessage(t.detail.kiboTierLabel, { tier: pw.tier })
                return (
                  <span key={pw.tier} className="md-pill" style={{ fontSize: 12 }}>
                    <span>{qLabel}</span>
                    <span className="mono">
                      {Number(((pw.weight / totalQualityWeight) * 100).toFixed(3))}%
                    </span>
                  </span>
                )
              })}
            </div>
          </div>
        )
      })()}

      <div className="surface-sub stack-sm" style={{ gap: 8 }}>
        <div className="row-between" style={{ gap: 8 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
            {t.detail.eggHatchPool}
          </div>
          <div className="row" style={{ gap: 6 }}>
            <TagPill
              label={isDedicated ? t.detail.eggDedicatedBadge : t.detail.eggPoolBadge}
              tone={isDedicated ? 'accent' : 'neutral'}
            />
            <span className="mono muted" style={{ fontSize: 12 }}>
              {formatMessage(t.detail.eggHatchCount, { count: entry.hatchPool.length })}
            </span>
          </div>
        </div>

        {entry.hatchPool.length > 0 ? (
          <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
            {entry.hatchPool.map((item) => {
              const pct = Number(((item.weight / totalHatchWeight) * 100).toFixed(2))
              return (
                <EntityLink
                  key={item.kiboId}
                  kind="kibo"
                  id={item.kiboId}
                  suffix={!isDedicated ? <span className="mono">{pct}%</span> : undefined}
                />
              )
            })}
          </div>
        ) : (
          <p className="muted" style={{ fontSize: 13, margin: 0 }}>{t.detail.noExtraData}</p>
        )}
      </div>
    </div>
  )
}
