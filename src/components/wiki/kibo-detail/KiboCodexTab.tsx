import { useI18n } from '@/contexts/I18nContext'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import { formatStatValue } from '@/components/wiki/detailTextUtils'
import { ItemStackList, StatIcon, TagPill } from '@/components/wiki/WikiBadges'
import type { KiboSectionProps } from './shared'

export function KiboCodexTab({ entry }: KiboSectionProps) {
  const { locale, t } = useI18n()
  const cr = entry.codexResearch
  if (!cr) return <p className="muted">{t.detail.noExtraData}</p>

  return (
    <div className="stack-lg">
      {cr.levels && cr.levels.length > 0 && (
        <section className="stack-sm">
          <h2 style={{ fontSize: 16 }}>{t.detail.kiboCodexLevels}</h2>
          <div className="table-wrap">
            <table className="md-table">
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
                      <strong className="mono">Lv.{lv.level}</strong>
                      {lv.name && (
                        <span className="muted" style={{ marginLeft: 8, fontSize: 12 }}>
                          {resolveLocalizedText(lv.name, locale)}
                        </span>
                      )}
                    </td>
                    <td className="mono">{lv.exp > 0 ? lv.exp : '—'}</td>
                    <td>
                      <div className="row" style={{ gap: 4 }}>
                        {lv.statBonuses?.map((b) => (
                          <span key={`${lv.level}-${b.attrId}`} className="md-pill accent" style={{ fontSize: 11 }}>
                            <StatIcon attrId={b.attrId} size={12} />
                            <span>{resolveLocalizedText(b.name, locale)}</span>
                            <span className="mono">+{formatStatValue(b)}</span>
                          </span>
                        )) ?? <span className="muted">—</span>}
                      </div>
                    </td>
                    <td>
                      {lv.rewards && lv.rewards.length > 0 ? <ItemStackList items={lv.rewards} /> : <span className="muted">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {cr.taskChains && cr.taskChains.length > 0 && (
        <section className="stack-sm">
          <h2 style={{ fontSize: 16 }}>{t.detail.kiboCodexTasks}</h2>
          <div className="stack">
            {cr.taskChains.map((chain, idx) => (
              <div key={chain[0]?.id ?? idx} className="surface-sub stack-sm" style={{ gap: 6 }}>
                {chain.map((task) => (
                  <div key={task.id} className="row-between" style={{ fontSize: 14, lineHeight: '20px' }}>
                    <span>{resolveLocalizedText(task.name, locale)}</span>
                    <span className="md-pill mono" style={{ fontSize: 11 }}>+{task.award} EXP</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </section>
      )}

      {cr.reportRewards && cr.reportRewards.length > 0 && (
        <section className="surface-sub stack-sm" style={{ gap: 6 }}>
          <div className="row-between">
            <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.kiboCodexReportRewards}</h3>
            {cr.reportTimes !== undefined && (
              <TagPill label={formatMessage(t.detail.kiboCodexReportTimes, { count: cr.reportTimes })} />
            )}
          </div>
          <ItemStackList items={cr.reportRewards} />
        </section>
      )}
    </div>
  )
}
