import { Divider } from 'material/react'
import { DataTable } from '@/components/wiki/DataTable'
import { EntityLink } from '@/components/wiki/EntityLink'
import { KeyValueGrid, type KeyValueItem } from '@/components/wiki/KeyValueGrid'
import { SectionCard } from '@/components/wiki/SectionCard'
import { InlineEmpty } from '@/components/wiki/StatePanel'
import { TagPill } from '@/components/wiki/WikiBadges'
import { FieldGroup, WikiSection } from '@/components/wiki/WikiSection'
import { useI18n } from '@/contexts/I18nContext'
import { resolveLocalizedText } from '@/i18n'
import { formatDuration, type KiboSectionProps } from './shared'

export function KiboHomesteadTab({ entry }: KiboSectionProps) {
  const { locale, t } = useI18n()
  const hs = entry.homestead
  if (!hs) return <InlineEmpty />

  const statsItems: KeyValueItem[] = []
  if (hs.size) statsItems.push({ label: t.detail.homesteadSize, value: t.homesteadSizes[hs.size] })
  if (hs.satiety !== undefined) {
    statsItems.push({ label: t.detail.satiety, value: <span className="mono num">{hs.satiety}</span> })
  }
  if (hs.moveSpeed !== undefined) {
    statsItems.push({
      label: t.detail.moveSpeed,
      value: <span className="mono num">{hs.moveSpeed}</span>,
    })
  }
  if (hs.farmExp !== undefined) {
    statsItems.push({ label: t.detail.farmExp, value: <span className="mono num">{hs.farmExp}</span> })
  }
  if (hs.waterSpeed !== undefined) {
    statsItems.push({
      label: t.detail.kiboWaterSpeed,
      value: <span className="mono num">{hs.waterSpeed}</span>,
    })
  }
  if (hs.feedSpeed !== undefined) {
    statsItems.push({
      label: t.detail.kiboFeedSpeed,
      value: <span className="mono num">{hs.feedSpeed}</span>,
    })
  }

  return (
    <div className="stack-lg">
      {(statsItems.length > 0 || hs.recommended) && (
        <SectionCard actions={hs.recommended ? <TagPill label={t.detail.kiboRecommendedBadge} tone="accent" /> : undefined}>
          <KeyValueGrid items={statsItems} columns={4} variant="tiles" />
        </SectionCard>
      )}

      {hs.laborDetails && hs.laborDetails.length > 0 && (
        <div className="stack">
          {hs.laborDetails.map((detail) => (
            <SectionCard
              key={detail.role}
              leading={<TagPill label={t.homesteadRoles[detail.role]} tone="accent" />}
              actions={
                <div className="row muted t-body-sm" style={{ gap: 12 }}>
                  <span>
                    {t.detail.laborScore}:{' '}
                    <strong className="mono num">
                      {detail.scoreRange[0]} – {detail.scoreRange[1]}
                    </strong>
                  </span>
                  {detail.upperRange && (
                    <span>
                      {t.detail.laborUpper}:{' '}
                      <strong className="mono num">
                        {detail.upperRange[0]} – {detail.upperRange[1]}
                      </strong>
                    </span>
                  )}
                </div>
              }
            >
              {detail.talents && detail.talents.length > 0 && (
                <>
                  <Divider />
                  <FieldGroup label={t.detail.kiboHomesteadTalents}>
                    <div className="grid-2">
                      {detail.talents.map((talent) => {
                        const iconSrc = talent.iconUrl ?? talent.tagIconUrl
                        return (
                          <SectionCard
                            key={talent.groupId}
                            sub
                            title={resolveLocalizedText(talent.name, locale) ?? undefined}
                            leading={
                              iconSrc ? (
                                <img
                                  src={iconSrc}
                                  alt={resolveLocalizedText(talent.name, locale) ?? ''}
                                  loading="lazy"
                                  style={{ width: 22, height: 22, objectFit: 'contain', flexShrink: 0 }}
                                />
                              ) : undefined
                            }
                            actions={
                              <span className="md-pill mono num t-label-sm">
                                Lv.
                                {talent.minLevel === talent.maxLevel
                                  ? talent.minLevel
                                  : `${talent.minLevel}–${talent.maxLevel}`}
                              </span>
                            }
                          >
                            <div className="stack-sm" style={{ gap: 4 }}>
                              {talent.levels.map((lv) => (
                                <div key={lv.level} className="t-body-sm" style={{ display: 'flex', gap: 6 }}>
                                  <span className="mono num muted" style={{ flexShrink: 0, fontWeight: 600 }}>
                                    Lv.{lv.level}
                                  </span>
                                  <span className="muted">{resolveLocalizedText(lv.description, locale)}</span>
                                </div>
                              ))}
                            </div>
                          </SectionCard>
                        )
                      })}
                    </div>
                  </FieldGroup>
                </>
              )}
            </SectionCard>
          ))}
        </div>
      )}

      {hs.farmProducts && hs.farmProducts.length > 0 && (
        <WikiSection title={t.detail.kiboFarmProducts}>
          <DataTable>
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
                const amountText =
                  prod.minAmount !== undefined && prod.maxAmount !== undefined
                    ? prod.minAmount === prod.maxAmount
                      ? String(prod.minAmount)
                      : `${prod.minAmount}–${prod.maxAmount}`
                    : '—'
                return (
                  <tr key={prod.dropId}>
                    <td>
                      <EntityLink kind="item" id={prod.itemId} />
                    </td>
                    <td className="mono num">{amountText}</td>
                    <td className="mono num">
                      {prod.dropTimeSec ? formatDuration(prod.dropTimeSec, t) : '—'}
                    </td>
                    <td className="mono num">
                      {prod.rate !== undefined ? `${Number((prod.rate / 100).toFixed(2))}%` : '—'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </DataTable>
        </WikiSection>
      )}
    </div>
  )
}
