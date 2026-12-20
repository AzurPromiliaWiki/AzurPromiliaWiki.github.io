import { Divider } from 'material/react'
import { useI18n } from '@/contexts/I18nContext'
import { resolveLocalizedText } from '@/i18n'
import { ItemPill, TagPill } from '@/components/wiki/WikiBadges'
import { ITEM_BY_ID } from '@/data/indexes'
import { formatDuration, type KiboSectionProps } from './shared'

export function KiboHomesteadTab({ entry }: KiboSectionProps) {
  const { locale, t } = useI18n()
  const hs = entry.homestead
  if (!hs) return <p className="muted">{t.detail.noExtraData}</p>

  return (
    <div className="stack">
      <div className="surface-sub grid-4" style={{ fontSize: 14, lineHeight: '20px' }}>
        {hs.size && (
          <div>
            <div className="muted" style={{ fontSize: 12 }}>{t.detail.homesteadSize}</div>
            <strong>{t.homesteadSizes[hs.size]}</strong>
          </div>
        )}
        {hs.satiety !== undefined && (
          <div>
            <div className="muted" style={{ fontSize: 12 }}>{t.detail.satiety}</div>
            <strong className="mono">{hs.satiety}</strong>
          </div>
        )}
        {hs.moveSpeed !== undefined && (
          <div>
            <div className="muted" style={{ fontSize: 12 }}>{t.detail.moveSpeed}</div>
            <strong className="mono">{hs.moveSpeed}</strong>
          </div>
        )}
        {hs.farmExp !== undefined && (
          <div>
            <div className="muted" style={{ fontSize: 12 }}>{t.detail.farmExp}</div>
            <strong className="mono">{hs.farmExp}</strong>
          </div>
        )}
        {hs.waterSpeed !== undefined && (
          <div>
            <div className="muted" style={{ fontSize: 12 }}>{t.detail.kiboWaterSpeed}</div>
            <strong className="mono">{hs.waterSpeed}</strong>
          </div>
        )}
        {hs.feedSpeed !== undefined && (
          <div>
            <div className="muted" style={{ fontSize: 12 }}>{t.detail.kiboFeedSpeed}</div>
            <strong className="mono">{hs.feedSpeed}</strong>
          </div>
        )}
        {hs.recommended && (
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <TagPill label={t.detail.kiboRecommendedBadge} tone="accent" />
          </div>
        )}
      </div>

      {hs.laborDetails && hs.laborDetails.length > 0 && (
        <div className="stack">
          {hs.laborDetails.map((detail) => (
            <div key={detail.role} className="surface-sub stack-sm">
              <div className="row-between">
                <TagPill label={t.homesteadRoles[detail.role]} tone="accent" />
                <div className="row muted" style={{ gap: 12, fontSize: 12 }}>
                  <span>
                    {t.detail.laborScore}:{' '}
                    <strong className="mono">{detail.scoreRange[0]} – {detail.scoreRange[1]}</strong>
                  </span>
                  {detail.upperRange && (
                    <span>
                      {t.detail.laborUpper}:{' '}
                      <strong className="mono">{detail.upperRange[0]} – {detail.upperRange[1]}</strong>
                    </span>
                  )}
                </div>
              </div>

              {detail.talents && detail.talents.length > 0 && (
                <>
                  <Divider />
                  <div className="stack-sm" style={{ gap: 8 }}>
                    <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
                      {t.detail.kiboHomesteadTalents}
                    </div>
                    <div className="grid-2" style={{ gap: 8 }}>
                      {detail.talents.map((talent) => {
                        const iconSrc = talent.iconUrl ?? talent.tagIconUrl
                        return (
                          <div key={talent.groupId} className="surface stack-sm" style={{ padding: 10, gap: 6 }}>
                            <div className="row-between" style={{ gap: 6 }}>
                              <div className="row" style={{ gap: 6, minWidth: 0 }}>
                                {iconSrc && (
                                  <img
                                    src={iconSrc}
                                    alt={resolveLocalizedText(talent.name, locale)}
                                    loading="lazy"
                                    style={{ width: 22, height: 22, objectFit: 'contain', flexShrink: 0 }}
                                  />
                                )}
                                <strong style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500 }}>
                                  {resolveLocalizedText(talent.name, locale)}
                                </strong>
                              </div>
                              <span className="md-pill mono" style={{ fontSize: 11, flexShrink: 0 }}>
                                Lv.{talent.minLevel === talent.maxLevel ? talent.minLevel : `${talent.minLevel}–${talent.maxLevel}`}
                              </span>
                            </div>
                            <div className="stack-sm" style={{ gap: 3 }}>
                              {talent.levels.map((lv) => (
                                <div key={lv.level} style={{ fontSize: 12, lineHeight: 1.5, display: 'flex', gap: 6 }}>
                                  <span className="mono muted" style={{ flexShrink: 0, fontWeight: 600 }}>
                                    Lv.{lv.level}
                                  </span>
                                  <span className="muted">{resolveLocalizedText(lv.description, locale)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      {hs.farmProducts && hs.farmProducts.length > 0 && (
        <div className="stack-sm">
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.kiboFarmProducts}</h3>
          <div className="table-wrap">
            <table className="md-table">
              <thead>
                <tr>
                  <th>{t.detail.kiboFarmProducts}</th>
                  <th>{t.detail.kiboDropAmount}</th>
                  <th>{t.detail.kiboDropInterval}</th>
                  <th>{t.detail.kiboDropRate}</th>
                </tr>
              </thead>
              <tbody>
                {hs.farmProducts.map((prod) => {
                  const item = ITEM_BY_ID.get(prod.itemId)
                  const amountText =
                    prod.minAmount !== undefined && prod.maxAmount !== undefined
                      ? prod.minAmount === prod.maxAmount
                        ? String(prod.minAmount)
                        : `${prod.minAmount}–${prod.maxAmount}`
                      : '—'
                  return (
                    <tr key={prod.dropId}>
                      <td><ItemPill item={item} fallbackLabel={prod.itemId} /></td>
                      <td className="mono">{amountText}</td>
                      <td className="mono">
                        {prod.dropTimeSec ? formatDuration(prod.dropTimeSec, t) : '—'}
                      </td>
                      <td className="mono">
                        {prod.rate !== undefined ? `${Number((prod.rate / 100).toFixed(2))}%` : '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
