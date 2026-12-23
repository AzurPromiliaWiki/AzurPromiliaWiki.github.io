import { DataTable } from '@/components/wiki/DataTable'
import { formatStatValue } from '@/components/wiki/detailTextUtils'
import { SectionCard } from '@/components/wiki/SectionCard'
import { InlineEmpty } from '@/components/wiki/StatePanel'
import { ItemStackList, StatIcon, TagPill } from '@/components/wiki/WikiBadges'
import { WikiSection } from '@/components/wiki/WikiSection'
import { useI18n } from '@/contexts/I18nContext'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { KiboSectionProps } from './shared'

export function KiboCodexTab({ entry }: KiboSectionProps) {
  const { locale, t } = useI18n()
  const cr = entry.codexResearch
  if (!cr) return <InlineEmpty />

  return (
    <div className="stack-lg">
      {cr.levels && cr.levels.length > 0 && (
        <WikiSection title={t.detail.kiboCodexLevels}>
          <DataTable>
            <thead>
              <tr>
                <th>{t.detail.level}</th>
                <th>{t.detail.kiboExpLabel}</th>
                <th>{t.detail.kiboGrowthStats}</th>
                <th>{t.detail.kiboCodexReportRewards}</th>
              </tr>
            </thead>
            <tbody>
              {cr.levels.map((lv) => (
                <tr key={lv.level}>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <strong className="mono num">Lv.{lv.level}</strong>
                    {lv.name && (
                      <span className="muted t-body-sm" style={{ marginLeft: 8 }}>
                        {resolveLocalizedText(lv.name, locale)}
                      </span>
                    )}
                  </td>
                  <td className="mono num">{lv.exp > 0 ? lv.exp : '—'}</td>
                  <td>
                    <div className="row" style={{ gap: 4 }}>
                      {lv.statBonuses?.map((b) => (
                        <span key={`${lv.level}-${b.attrId}`} className="md-pill accent t-label-sm">
                          <StatIcon attrId={b.attrId} size={12} />
                          <span>{resolveLocalizedText(b.name, locale)}</span>
                          <span className="mono num">+{formatStatValue(b)}</span>
                        </span>
                      )) ?? <span className="muted">—</span>}
                    </div>
                  </td>
                  <td>
                    {lv.rewards && lv.rewards.length > 0 ? (
                      <ItemStackList items={lv.rewards} />
                    ) : (
                      <span className="muted">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        </WikiSection>
      )}

      {cr.taskChains && cr.taskChains.length > 0 && (
        <WikiSection title={t.detail.kiboCodexTasks}>
          <div className="stack">
            {cr.taskChains.map((chain, idx) => (
              <div key={chain[0]?.id ?? idx} className="static-list">
                {chain.map((task) => (
                  <div key={task.id} className="static-row inline t-body-md">
                    <span>{resolveLocalizedText(task.name, locale)}</span>
                    <span className="md-pill mono num t-label-sm">+{task.award} EXP</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </WikiSection>
      )}

      {cr.reportRewards && cr.reportRewards.length > 0 && (
        <WikiSection
          title={t.detail.kiboCodexReportRewards}
          actions={
            cr.reportTimes !== undefined ? (
              <TagPill
                label={formatMessage(t.detail.kiboCodexReportTimes, { count: cr.reportTimes })}
              />
            ) : undefined
          }
        >
          <SectionCard>
            <ItemStackList items={cr.reportRewards} />
          </SectionCard>
        </WikiSection>
      )}
    </div>
  )
}
