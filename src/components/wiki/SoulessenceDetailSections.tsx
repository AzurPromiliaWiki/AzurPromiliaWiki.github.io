import { BookOpen, Sparkles } from 'lucide-react'
import { Chip, Chips } from 'material/react'
import { Fragment, useState } from 'react'
import { useI18n } from '@/contexts/I18nContext'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { SoulessenceEntry } from '@/types/wiki'
import { DataTable } from './DataTable'
import { formatStatValue } from './detailTextUtils'
import { SectionCard } from './SectionCard'
import { InlineEmpty } from './StatePanel'
import { StatIcon, TagPill } from './WikiBadges'
import { WikiSection } from './WikiSection'

interface SoulessenceSectionProps {
  entry: SoulessenceEntry
}

function renderInterpolatedDescription(template: string, params: string[]) {
  return template.split(/(\{\d+\})/g).map((token, idx) => {
    const match = token.match(/^\{(\d+)\}$/)
    if (!match) return <Fragment key={idx}>{token}</Fragment>
    return (
      <span key={idx} className="inline-param">
        {params[Number(match[1])] ?? token}
      </span>
    )
  })
}

export function SoulessenceSkillTab({ entry }: SoulessenceSectionProps) {
  const { locale, t } = useI18n()
  const skill = entry.skill
  const ranks = skill?.ranks ?? []
  const [selectedIdx, setSelectedIdx] = useState(0)

  const activeRank = ranks[selectedIdx] ?? ranks[0]

  if (!skill) {
    return <InlineEmpty />
  }

  const descTemplate = resolveLocalizedText(skill.description, locale) ?? ''
  const paramCount = activeRank?.params.length ?? 0

  return (
    <div className="stack-lg">
      <SectionCard
        title={resolveLocalizedText(skill.name, locale) ?? undefined}
        leading={
          skill.iconUrl ? (
            <div className="thumb" style={{ width: 44, height: 44, padding: 6 }}>
              <img
                src={skill.iconUrl}
                alt={resolveLocalizedText(skill.name, locale) ?? ''}
                loading="lazy"
                style={{ objectFit: 'contain' }}
              />
            </div>
          ) : (
            <span className="icon-box">
              <Sparkles size={20} />
            </span>
          )
        }
        badges={
          <TagPill
            label={entry.profession ? t.professions[entry.profession] : t.detail.soulessenceProfessionAll}
            tone={entry.profession ? 'accent' : 'neutral'}
          />
        }
        actions={
          ranks.length > 1 ? (
            <Chips
              selection="single"
              selectionRequired
              aria-label={t.detail.soulessenceAllRanks}
              value={String(selectedIdx)}
              onChange={(e) => {
                if (typeof e.detail.value === 'string') setSelectedIdx(Number(e.detail.value))
              }}
              style={{ width: 'auto', maxWidth: '100%', minWidth: 0 }}
            >
              {ranks.map((rk, idx) => (
                <Chip
                  key={rk.grade}
                  variant="filter"
                  value={String(idx)}
                  label={formatMessage(t.detail.soulessenceRankLabel, { rank: rk.grade })}
                />
              ))}
            </Chips>
          ) : undefined
        }
      >
        {descTemplate && (
          <p className="t-body-md pre-line">
            {renderInterpolatedDescription(descTemplate, activeRank?.params ?? [])}
          </p>
        )}
      </SectionCard>

      {ranks.length > 1 && paramCount > 0 && (
        <WikiSection title={t.detail.soulessenceAllRanks}>
          <DataTable>
            <thead>
              <tr>
                {ranks.map((rk) => (
                  <th key={rk.grade}>
                    {formatMessage(t.detail.soulessenceRankLabel, { rank: rk.grade })}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: paramCount }, (_, pIdx) => (
                <tr key={pIdx}>
                  {ranks.map((rk, rIdx) => (
                    <td
                      key={rk.grade}
                      className={`mono num${rIdx === selectedIdx ? ' primary-text' : ''}`}
                      style={{ fontWeight: rIdx === selectedIdx ? 600 : 400 }}
                    >
                      {rk.params[pIdx] ?? '-'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </DataTable>
        </WikiSection>
      )}
    </div>
  )
}

export function SoulessenceStatsTab({ entry }: SoulessenceSectionProps) {
  const { locale, t } = useI18n()
  const stats = entry.stats ?? []
  const ascensions = entry.ascensions ?? []
  const [selectedIdx, setSelectedIdx] = useState(Math.max(0, stats.length - 1))

  if (stats.length === 0 && ascensions.length === 0) {
    return <InlineEmpty />
  }

  const activePoint = stats[selectedIdx] ?? stats[0]
  const attrColumns = stats[0]?.bonuses ?? []

  return (
    <div className="stack-lg">
      {stats.length > 0 && activePoint && (
        <WikiSection
          title={t.detail.soulessenceStatLevel}
          actions={
            <Chips
              selection="single"
              selectionRequired
              aria-label={t.detail.soulessenceStatLevel}
              value={String(selectedIdx)}
              onChange={(e) => {
                if (typeof e.detail.value === 'string') setSelectedIdx(Number(e.detail.value))
              }}
              style={{ width: 'auto', maxWidth: '100%', minWidth: 0 }}
            >
              {stats.map((pt, idx) => (
                <Chip key={pt.level} variant="filter" value={String(idx)} label={`Lv.${pt.level}`} />
              ))}
            </Chips>
          }
        >
          <div className="grid-4">
            {activePoint.bonuses.map((bonus) => (
              <SectionCard key={bonus.attrId}>
                <div className="row muted t-label-md" style={{ gap: 6 }}>
                  <StatIcon attrId={bonus.attrId} size={14} />
                  <span>
                    {resolveLocalizedText(bonus.name, locale)}
                    {bonus.isRatio ? ' %' : ''}
                  </span>
                </div>
                <div className="mono num t-title-lg" style={{ fontWeight: 500 }}>
                  {formatStatValue(bonus)}
                </div>
              </SectionCard>
            ))}
          </div>

          <DataTable>
            <thead>
              <tr>
                <th>{t.detail.level}</th>
                {attrColumns.map((col) => (
                  <th key={col.attrId}>
                    <span className="row-nowrap" style={{ gap: 5 }}>
                      <StatIcon attrId={col.attrId} size={13} />
                      <span>
                        {resolveLocalizedText(col.name, locale)}
                        {col.isRatio ? ' (%)' : ''}
                      </span>
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stats.map((pt, idx) => (
                <tr key={pt.level} className={idx === selectedIdx ? 'selected' : undefined}>
                  <td className="mono num" style={{ fontWeight: 600 }}>
                    Lv.{pt.level}
                  </td>
                  {pt.bonuses.map((bonus) => (
                    <td key={bonus.attrId} className="mono num">
                      {formatStatValue(bonus)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </DataTable>
        </WikiSection>
      )}

      {ascensions.length > 0 && (
        <WikiSection title={t.detail.ascensionTitle}>
          <DataTable>
            <thead>
              <tr>
                <th>{t.detail.ascensionTitle}</th>
                <th>{t.detail.levelCap}</th>
                <th>{t.detail.cost}</th>
              </tr>
            </thead>
            <tbody>
              {ascensions.map((asc) => (
                <tr key={asc.rank}>
                  <td style={{ fontWeight: 500 }}>
                    {formatMessage(t.detail.ascensionRank, { rank: asc.rank })}
                  </td>
                  <td className="mono num">Lv.{asc.levelLimit}</td>
                  <td className="mono num">{asc.coinCost ? asc.coinCost.toLocaleString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        </WikiSection>
      )}
    </div>
  )
}

export function SoulessenceReadingTab({ entry }: SoulessenceSectionProps) {
  const { locale } = useI18n()
  const summary = resolveLocalizedText(entry.summary, locale)
  const reading = entry.reading

  if (!summary && !reading) {
    return <InlineEmpty />
  }

  return (
    <div className="stack-lg">
      {summary && (
        <SectionCard tone="subtle">
          <p className="t-body-lg pre-line">{summary}</p>
        </SectionCard>
      )}

      {reading && (
        <article className="wiki-card">
          <div className="row primary-text">
            <BookOpen size={18} />
            <h2 className="t-title-md" style={{ color: 'var(--mtrl-sys-color-on-surface)' }}>
              {reading.title
                ? resolveLocalizedText(reading.title, locale)
                : resolveLocalizedText(entry.name, locale)}
            </h2>
          </div>
          {reading.intro && (
            <blockquote className="quote-block">{resolveLocalizedText(reading.intro, locale)}</blockquote>
          )}
          <div className="t-body-lg pre-line">{resolveLocalizedText(reading.text, locale)}</div>
        </article>
      )}
    </div>
  )
}
