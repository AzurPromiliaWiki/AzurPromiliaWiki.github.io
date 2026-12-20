import { BookOpen, Sparkles } from 'lucide-react'
import { Fragment, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { CHARACTERS } from '@/data'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { CharacterEntry, CharacterStatBonus, SoulessenceEntry } from '@/types/wiki'
import { ElementBadge, RarityBadge, TagPill } from './WikiBadges'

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
  if (bonus.isRatio) {
    return `${Number((bonus.value / 100).toFixed(2))}%`
  }
  return bonus.value.toLocaleString()
}

function renderInterpolatedDescription(template: string, params: string[]) {
  const tokens = template.split(/(\{\d+\})/g)
  return tokens.map((token, idx) => {
    const match = token.match(/^\{(\d+)\}$/)
    if (!match) {
      return <Fragment key={idx}>{token}</Fragment>
    }
    const paramIndex = Number(match[1])
    const value = params[paramIndex] ?? token
    return (
      <span
        key={idx}
        className="mx-0.5 inline-block rounded-md bg-celestial-500/12 px-1.5 py-0.5 font-mono text-xs font-bold text-celestial-700 dark:bg-celestial-400/15 dark:text-celestial-300"
      >
        {value}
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
  const recommendedCharacters = useMemo(
    () => RECOMMENDED_CHARS_BY_SE.get(entry.id) ?? [],
    [entry.id],
  )

  if (!skill && recommendedCharacters.length === 0) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">{t.detail.noExtraData}</p>
  }

  const descTemplate = skill ? resolveLocalizedText(skill.description, locale) : ''
  const paramCount = activeRank?.params.length ?? 0

  return (
    <div className="space-y-6">
      {skill && (
        <section className="space-y-4">
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/40">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {skill.iconUrl ? (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-white/90 p-1.5 dark:border-slate-700/80 dark:bg-slate-900">
                    <img
                      src={skill.iconUrl}
                      alt={resolveLocalizedText(skill.name, locale)}
                      className="h-full w-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-celestial-50 text-celestial-600 dark:bg-celestial-500/15 dark:text-celestial-300">
                    <Sparkles className="h-5 w-5" />
                  </div>
                )}
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {resolveLocalizedText(skill.name, locale)}
                  </h3>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <TagPill
                      label={
                        entry.profession
                          ? t.professions[entry.profession]
                          : t.detail.soulessenceProfessionAll
                      }
                      tone={entry.profession ? 'accent' : 'neutral'}
                    />
                  </div>
                </div>
              </div>

              {ranks.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5" role="group">
                  {ranks.map((rk, idx) => {
                    const active = idx === selectedIdx
                    return (
                      <button
                        key={rk.grade}
                        type="button"
                        onClick={() => setSelectedIdx(idx)}
                        aria-pressed={active}
                        className={`rounded-xl px-3 py-1 text-xs font-semibold transition ${
                          active
                            ? 'bg-celestial-600 text-white shadow-2xs'
                            : 'border border-slate-200/80 bg-white/80 text-slate-600 hover:border-celestial-300 hover:text-celestial-600 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:border-celestial-500/50 dark:hover:text-celestial-300'
                        }`}
                      >
                        {formatMessage(t.detail.soulessenceRankLabel, { rank: rk.grade })}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            {descTemplate && (
              <p className="mt-4 text-sm leading-relaxed whitespace-pre-line text-slate-700 dark:text-slate-200">
                {renderInterpolatedDescription(descTemplate, activeRank?.params ?? [])}
              </p>
            )}
          </div>

          {ranks.length > 1 && paramCount > 0 && (
            <div>
              <h4 className="mb-2.5 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                {t.detail.soulessenceAllRanks}
              </h4>
              <div className="overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/90 text-slate-500 dark:bg-slate-900/80 dark:text-slate-400">
                    <tr>
                      {ranks.map((rk) => (
                        <th key={rk.grade} className="px-4 py-2.5 font-semibold">
                          {formatMessage(t.detail.soulessenceRankLabel, { rank: rk.grade })}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white/70 dark:divide-slate-800/80 dark:bg-slate-950/30">
                    {Array.from({ length: paramCount }, (_, pIdx) => (
                      <tr key={pIdx}>
                        {ranks.map((rk, rIdx) => (
                          <td
                            key={rk.grade}
                            className={`px-4 py-2.5 font-mono font-semibold ${
                              rIdx === selectedIdx
                                ? 'bg-celestial-50/70 text-celestial-700 dark:bg-celestial-500/10 dark:text-celestial-300'
                                : 'text-slate-700 dark:text-slate-200'
                            }`}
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
        <section className="space-y-3 border-t border-slate-200/80 pt-5 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {t.detail.recommendedCharacters}
          </h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {recommendedCharacters.map(({ character, isPrimary }) => {
              const charName = resolveLocalizedText(character.name, locale)
              return (
                <Link
                  key={character.id}
                  to={localePath(`characters/${character.slug}`)}
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3 transition hover:border-celestial-300 hover:bg-white dark:border-slate-800 dark:bg-slate-950/40 dark:hover:border-celestial-500/50 dark:hover:bg-slate-900/70"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {character.iconUrl && (
                      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-slate-200/80 bg-gradient-to-br from-celestial-50 via-white to-astral-50 dark:border-slate-700/80 dark:from-slate-800 dark:via-slate-900 dark:to-celestial-950/60">
                        <img
                          src={character.iconUrl}
                          alt={charName}
                          loading="lazy"
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-slate-900 transition group-hover:text-celestial-600 dark:text-slate-100 dark:group-hover:text-celestial-300">
                        {charName}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-1">
                        {character.rarity !== undefined && (
                          <RarityBadge rarity={character.rarity} />
                        )}
                        {character.elements?.map((el) => (
                          <ElementBadge key={el} element={el} />
                        ))}
                      </div>
                    </div>
                  </div>
                  {isPrimary && (
                    <div className="shrink-0">
                      <TagPill label={t.detail.primaryRecommendation} tone="accent" />
                    </div>
                  )}
                </Link>
              )
            })}
          </div>
        </section>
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
    return <p className="text-sm text-slate-500 dark:text-slate-400">{t.detail.noExtraData}</p>
  }

  const activePoint = stats[selectedIdx] ?? stats[0]
  const attrColumns = stats[0]?.bonuses ?? []

  return (
    <div className="space-y-6">
      {stats.length > 0 && activePoint && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {t.detail.soulessenceStatLevel}
            </h3>
            <div className="flex flex-wrap gap-1.5" role="group">
              {stats.map((pt, idx) => {
                const active = idx === selectedIdx
                return (
                  <button
                    key={pt.level}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    aria-pressed={active}
                    className={`rounded-lg px-2.5 py-1 font-mono text-xs font-semibold transition ${
                      active
                        ? 'bg-celestial-600 text-white shadow-2xs'
                        : 'border border-slate-200/80 bg-white/80 text-slate-600 hover:border-celestial-300 hover:text-celestial-600 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:border-celestial-500/50 dark:hover:text-celestial-300'
                    }`}
                  >
                    Lv.{pt.level}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {activePoint.bonuses.map((bonus) => (
              <div
                key={bonus.attrId}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/40"
              >
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {resolveLocalizedText(bonus.name, locale)}
                  {bonus.isRatio ? ' %' : ''}
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-slate-900 dark:text-slate-50">
                  {formatSoulessenceStatValue(bonus)}
                </div>
              </div>
            ))}
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/90 text-slate-500 dark:bg-slate-900/80 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">{t.detail.level}</th>
                  {attrColumns.map((col) => (
                    <th key={col.attrId} className="px-4 py-2.5 font-semibold">
                      {resolveLocalizedText(col.name, locale)}
                      {col.isRatio ? ' (%)' : ''}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white/70 dark:divide-slate-800/80 dark:bg-slate-950/30">
                {stats.map((pt, idx) => (
                  <tr
                    key={pt.level}
                    className={
                      idx === selectedIdx ? 'bg-celestial-50/60 dark:bg-celestial-500/10' : ''
                    }
                  >
                    <td className="px-4 py-2 font-mono font-semibold text-slate-800 dark:text-slate-100">
                      Lv.{pt.level}
                    </td>
                    {pt.bonuses.map((bonus) => (
                      <td
                        key={bonus.attrId}
                        className="px-4 py-2 font-mono text-slate-700 dark:text-slate-200"
                      >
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
        <section className="space-y-3 border-t border-slate-200/80 pt-5 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {t.detail.ascensionTitle}
          </h3>
          <div className="overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/90 text-slate-500 dark:bg-slate-900/80 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">{t.detail.ascensionTitle}</th>
                  <th className="px-4 py-2.5 font-semibold">{t.detail.levelCap}</th>
                  <th className="px-4 py-2.5 font-semibold">{t.detail.cost}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white/70 dark:divide-slate-800/80 dark:bg-slate-950/30">
                {ascensions.map((asc) => (
                  <tr key={asc.rank}>
                    <td className="px-4 py-2.5 font-semibold text-slate-800 dark:text-slate-100">
                      {formatMessage(t.detail.ascensionRank, { rank: asc.rank })}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-slate-700 dark:text-slate-200">
                      Lv.{asc.levelLimit}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-slate-600 dark:text-slate-300">
                      {asc.coinCost ? asc.coinCost.toLocaleString() : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  )
}

export function SoulessenceReadingTab({ entry }: SoulessenceSectionProps) {
  const { locale, t } = useI18n()
  const summary = resolveLocalizedText(entry.summary, locale)
  const reading = entry.reading

  if (!summary && !reading) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">{t.detail.noExtraData}</p>
  }

  return (
    <div className="space-y-5">
      {summary && (
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/40">
          <p className="text-sm leading-relaxed whitespace-pre-line text-slate-700 dark:text-slate-200">
            {summary}
          </p>
        </div>
      )}

      {reading && (
        <article className="rounded-2xl border border-slate-200/80 bg-white/70 p-5 dark:border-slate-800 dark:bg-slate-950/40">
          <div className="flex items-center gap-2 text-celestial-600 dark:text-celestial-400">
            <BookOpen className="h-4 w-4 shrink-0" />
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {reading.title
                ? resolveLocalizedText(reading.title, locale)
                : resolveLocalizedText(entry.name, locale)}
            </h3>
          </div>
          {reading.intro && (
            <p className="mt-2 border-l-2 border-celestial-300 pl-3 text-xs italic leading-relaxed text-slate-500 dark:border-celestial-500/50 dark:text-slate-400">
              {resolveLocalizedText(reading.intro, locale)}
            </p>
          )}
          <div className="mt-4 text-sm leading-7 whitespace-pre-line text-slate-700 dark:text-slate-200">
            {resolveLocalizedText(reading.text, locale)}
          </div>
        </article>
      )}
    </div>
  )
}
