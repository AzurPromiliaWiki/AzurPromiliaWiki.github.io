import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { resolveLocalizedText } from '@/i18n'
import type { KiboEntry } from '@/types/wiki'
import { DataTable } from './DataTable'
import { RarityThumb, TagPill } from './WikiBadges'

interface KiboHomesteadLaborTableProps {
  entries: KiboEntry[]
}

function formatRange(range?: [number, number]): string {
  if (!range) return '—'
  return range[0] === range[1] ? String(range[0]) : `${range[0]} – ${range[1]}`
}

export function KiboHomesteadLaborTable({ entries }: KiboHomesteadLaborTableProps) {
  const { locale, t, localePath } = useI18n()

  return (
    <DataTable>
      <thead>
        <tr>
          <th style={{ minWidth: 200 }}>{t.filters.kiboColEntity}</th>
          <th style={{ minWidth: 120 }}>{t.filters.homesteadRole}</th>
          <th style={{ minWidth: 120 }}>{t.detail.laborScore}</th>
          <th style={{ minWidth: 120 }}>{t.detail.laborUpper}</th>
          <th style={{ minWidth: 260 }}>{t.detail.kiboHomesteadTalents}</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry, entryIdx) => {
          const title = resolveLocalizedText(entry.name, locale) ?? entry.id
          const to = localePath(`kibo/${entry.slug}`)
          const codexCode =
            entry.codexNumber !== undefined
              ? `#${String(entry.codexNumber).padStart(3, '0')}${entry.codexSuffix ?? ''}`
              : undefined
          const laborDetails = entry.homestead?.laborDetails ?? []
          const isLastEntry = entryIdx === entries.length - 1

          const entityCell = (rowSpan?: number) => (
            <td
              rowSpan={rowSpan}
              style={{
                verticalAlign: 'top',
                borderBottom: isLastEntry ? 'none' : undefined,
              }}
            >
              <Link
                to={to}
                className="row-nowrap"
                style={{ gap: 12, textDecoration: 'none', color: 'inherit' }}
              >
                {entry.iconUrl && <RarityThumb entry={entry} size={44} />}
                <div className="stack-sm" style={{ gap: 2, minWidth: 0 }}>
                  <strong className="t-title-sm truncate">{title}</strong>
                  {codexCode && (
                    <span className="mono num muted t-label-sm">{codexCode}</span>
                  )}
                </div>
              </Link>
            </td>
          )

          if (laborDetails.length === 0) {
            return (
              <tr key={entry.id}>
                {entityCell()}
                <td className="muted">—</td>
                <td className="muted">—</td>
                <td className="muted">—</td>
                <td className="muted">—</td>
              </tr>
            )
          }

          return (
            <Fragment key={entry.id}>
              {laborDetails.map((detail, idx) => {
                const talents = detail.talents ?? []
                return (
                  <tr key={`${entry.id}:${detail.role}`}>
                    {idx === 0 && entityCell(laborDetails.length > 1 ? laborDetails.length : undefined)}
                    <td>
                      <TagPill label={t.homesteadRoles[detail.role]} tone="accent" />
                    </td>
                    <td className="mono num">{formatRange(detail.scoreRange)}</td>
                    <td className="mono num">
                      {detail.upperRange ? formatRange(detail.upperRange) : <span className="muted">—</span>}
                    </td>
                    <td>
                      {talents.length > 0 ? (
                        <div className="row" style={{ gap: 6 }}>
                          {talents.map((talent) => {
                            const talentName = resolveLocalizedText(talent.name, locale)
                            if (!talentName) return null
                            const iconSrc = talent.iconUrl ?? talent.tagIconUrl
                            return (
                              <span key={talent.groupId} className="md-pill">
                                {iconSrc && (
                                  <img
                                    src={iconSrc}
                                    alt=""
                                    loading="lazy"
                                    aria-hidden="true"
                                    style={{ width: 16, height: 16, objectFit: 'contain', flexShrink: 0 }}
                                  />
                                )}
                                <span>{talentName}</span>
                              </span>
                            )
                          })}
                        </div>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </Fragment>
          )
        })}
      </tbody>
    </DataTable>
  )
}
