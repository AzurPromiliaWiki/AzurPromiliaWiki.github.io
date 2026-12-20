import { BookOpen, Sparkles } from 'lucide-react'
import { Chip, Chips, Divider } from 'material/react'
import { Fragment, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { CHARACTERS } from '@/data'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { CharacterEntry, CharacterStatBonus, SoulessenceEntry } from '@/types/wiki'
import { ElementBadge, RarityThumb, StatIcon, TagPill } from './WikiBadges'

interface SoulessenceSectionProps {
  entry: SoulessenceEntry
}

interface RecommendedCharacterMatch {
  character: CharacterEntry
  isPrimary: boolean
}

const RECOMMENDED_CHARS_BY_SE: Map<string, RecommendedCharacterMatch[]> = (() => {
  const map = new Map<string, RecommendedCharacterMatch[]>()
  for (const ch of CHARACTERS) {
    for (const rec of ch.recommendedSoulessences ?? []) {
      const list = map.get(rec.id) ?? []
      list.push({ character: ch, isPrimary: Boolean(rec.isPrimary) })
      map.set(rec.id, list)
    }
  }
  for (const list of map.values()) {
    list.sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary))
  }
  return map
})()

function formatSoulessenceStatValue(bonus: CharacterStatBonus): string {
  return bonus.isRatio
    ? `${Number((bonus.value / 100).toFixed(2))}%`
    : bonus.value.toLocaleString()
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
  const { locale, localePath, t } = useI18n()
  const skill = entry.skill
  const ranks = skill?.ranks ?? []
  const [selectedIdx, setSelectedIdx] = useState(0)

  const activeRank = ranks[selectedIdx] ?? ranks[0]
  const recommendedCharacters = useMemo(() => RECOMMENDED_CHARS_BY_SE.get(entry.id) ?? [], [entry.id])

  if (!skill && recommendedCharacters.length === 0) {
    return <p className="muted">{t.detail.noExtraData}</p>
  }

  const descTemplate = skill ? resolveLocalizedText(skill.description, locale) : ''
  const paramCount = activeRank?.params.length ?? 0

  return (
    <div className="stack-lg">
      {skill && (
        <section className="stack">
          <div className="surface-sub stack">
            <div className="row-between">
              <div className="row-nowrap" style={{ minWidth: 0 }}>
                {skill.iconUrl ? (
                  <div className="thumb" style={{ width: 44, height: 44, padding: 6 }}>
                    <img src={skill.iconUrl} alt={resolveLocalizedText(skill.name, locale)} style={{ objectFit: 'contain' }} />
                  </div>
                ) : (
                  <span className="icon-box">
                    <Sparkles size={20} />
                  </span>
                )}
                <div className="stack-sm" style={{ gap: 4, minWidth: 0 }}>
                  <h3 style={{ fontSize: 16 }}>{resolveLocalizedText(skill.name, locale)}</h3>
                  <div>
                    <TagPill
                      label={entry.profession ? t.professions[entry.profession] : t.detail.soulessenceProfessionAll}
                      tone={entry.profession ? 'accent' : 'neutral'}
                    />
                  </div>
                </div>
              </div>

              {ranks.length > 1 && (
                <Chips
                  selection="single"
                  selectionRequired
                  aria-label={t.detail.soulessenceAllRanks}
                  value={String(selectedIdx)}
                  onChange={(e) => {
                    if (typeof e.detail.value === 'string') setSelectedIdx(Number(e.detail.value))
                  }}
                  style={{ maxWidth: '100%' }}
                >
                  {ranks.map((rk, idx) => (
                    <Chip
                      key={rk.grade}
                      value={String(idx)}
                      label={formatMessage(t.detail.soulessenceRankLabel, { rank: rk.grade })}
                    />
                  ))}
                </Chips>
              )}
            </div>

            {descTemplate && (
              <p className="pre-line" style={{ fontSize: 14, lineHeight: 1.7 }}>
                {renderInterpolatedDescription(descTemplate, activeRank?.params ?? [])}
              </p>
            )}
          </div>

          {ranks.length > 1 && paramCount > 0 && (
            <div className="stack-sm">
              <div className="nav-group-label" style={{ padding: 0 }}>{t.detail.soulessenceAllRanks}</div>
              <div className="table-wrap">
                <table className="md-table">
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
                            className={`mono${rIdx === selectedIdx ? ' primary-text' : ''}`}
                            style={{ fontWeight: rIdx === selectedIdx ? 700 : 400 }}
                          >
                            {rk.params[pIdx] ?? '-'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      )}

      {recommendedCharacters.length > 0 && (
        <>
          <Divider />
          <section className="stack-sm">
            <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.recommendedCharacters}</h3>
            <div className="grid-2">
              {recommendedCharacters.map(({ character, isPrimary }) => {
                const charName = resolveLocalizedText(character.name, locale)
                return (
                  <Link
                    key={character.id}
                    to={localePath(`characters/${character.slug}`)}
                    className="card-link row-between"
                  >
                    <div className="row-nowrap" style={{ minWidth: 0 }}>
                      {character.iconUrl && <RarityThumb entry={character} size={44} />}
                      <div style={{ minWidth: 0 }}>
                        <div className="truncate" style={{ fontSize: 14, fontWeight: 600 }}>{charName}</div>
                        <div className="row" style={{ gap: 6, marginTop: 4 }}>
                          {character.elements?.map((el) => <ElementBadge key={el} element={el} />)}
                        </div>
                      </div>
                    </div>
                    {isPrimary && <TagPill label={t.detail.primaryRecommendation} tone="accent" />}
                  </Link>
                )
              })}
            </div>
          </section>
        </>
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
    return <p className="muted">{t.detail.noExtraData}</p>
  }

  const activePoint = stats[selectedIdx] ?? stats[0]
  const attrColumns = stats[0]?.bonuses ?? []

  return (
    <div className="stack-lg">
      {stats.length > 0 && activePoint && (
        <section className="stack">
          <div className="row-between">
            <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.soulessenceStatLevel}</h3>
            <Chips
              selection="single"
              selectionRequired
              aria-label={t.detail.soulessenceStatLevel}
              value={String(selectedIdx)}
              onChange={(e) => {
                if (typeof e.detail.value === 'string') setSelectedIdx(Number(e.detail.value))
              }}
              style={{ maxWidth: '100%' }}
            >
              {stats.map((pt, idx) => (
                <Chip key={pt.level} value={String(idx)} label={`Lv.${pt.level}`} />
              ))}
            </Chips>
          </div>

          <div className="grid-4">
            {activePoint.bonuses.map((bonus) => (
              <div key={bonus.attrId} className="surface-sub">
                <div className="row muted" style={{ fontSize: 12, gap: 6 }}>
                  <StatIcon attrId={bonus.attrId} size={14} />
                  <span>{resolveLocalizedText(bonus.name, locale)}{bonus.isRatio ? ' %' : ''}</span>
                </div>
                <div className="mono" style={{ fontSize: 22, lineHeight: '28px', fontWeight: 500, marginTop: 4 }}>
                  {formatSoulessenceStatValue(bonus)}
                </div>
              </div>
            ))}
          </div>

          <div className="table-wrap">
            <table className="md-table">
              <thead>
                <tr>
                  <th>{t.detail.level}</th>
                  {attrColumns.map((col) => (
                    <th key={col.attrId}>
                      <span className="row-nowrap" style={{ gap: 5 }}>
                        <StatIcon attrId={col.attrId} size={13} />
                        <span>{resolveLocalizedText(col.name, locale)}{col.isRatio ? ' (%)' : ''}</span>
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stats.map((pt, idx) => (
                  <tr key={pt.level} className={idx === selectedIdx ? 'selected' : undefined}>
                    <td className="mono" style={{ fontWeight: 600 }}>Lv.{pt.level}</td>
                    {pt.bonuses.map((bonus) => (
                      <td key={bonus.attrId} className="mono">
                        {formatSoulessenceStatValue(bonus)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {ascensions.length > 0 && (
        <>
          <Divider />
          <section className="stack-sm">
            <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.ascensionTitle}</h3>
            <div className="table-wrap">
              <table className="md-table">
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
                      <td style={{ fontWeight: 600 }}>
                        {formatMessage(t.detail.ascensionRank, { rank: asc.rank })}
                      </td>
                      <td className="mono">Lv.{asc.levelLimit}</td>
                      <td className="mono">{asc.coinCost ? asc.coinCost.toLocaleString() : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  )
}

export function SoulessenceReadingTab({ entry }: SoulessenceSectionProps) {
  const { locale, t } = useI18n()
  const summary = resolveLocalizedText(entry.summary, locale)
  const reading = entry.reading

  if (!summary && !reading) {
    return <p className="muted">{t.detail.noExtraData}</p>
  }

  return (
    <div className="stack">
      {summary && (
        <div className="surface-sub">
          <p className="pre-line" style={{ fontSize: 16, lineHeight: '24px', letterSpacing: '0.5px' }}>{summary}</p>
        </div>
      )}

      {reading && (
        <article className="surface-sub stack-sm">
          <div className="row primary-text">
            <BookOpen size={18} />
            <h3 style={{ fontSize: 16, color: 'var(--mtrl-sys-color-on-surface)' }}>
              {reading.title
                ? resolveLocalizedText(reading.title, locale)
                : resolveLocalizedText(entry.name, locale)}
            </h3>
          </div>
          {reading.intro && (
            <blockquote className="quote-block">{resolveLocalizedText(reading.intro, locale)}</blockquote>
          )}
          <div className="pre-line" style={{ fontSize: 16, lineHeight: '24px', letterSpacing: '0.5px', marginTop: 6 }}>
            {resolveLocalizedText(reading.text, locale)}
          </div>
        </article>
      )}
    </div>
  )
}
