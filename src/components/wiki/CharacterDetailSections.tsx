import { ChevronDown, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { EQUIPMENT_LIST, ITEMS_LIST, KIBO_LIST, SOULESSENCES_LIST } from '@/data'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { CharacterEntry, CharacterStatBonus, ItemStack } from '@/types/wiki'
import { ModuleIcon } from './ModuleIcon'
import { ElementBadge, RarityBadge, TagPill } from './WikiBadges'

const KIBO_BY_ID = new Map(KIBO_LIST.map((item) => [item.id, item]))
const SOULESSENCE_BY_ID = new Map(SOULESSENCES_LIST.map((se) => [se.id, se]))
const ITEM_BY_ID = new Map(ITEMS_LIST.map((item) => [item.id, item]))
const EQUIPMENT_BY_ID = new Map(EQUIPMENT_LIST.map((eq) => [eq.id, eq]))

function stripUnityRichText(text: string): string {
  return text
    .replace(/<img\b[^>]*\/?>/gi, '')
    .replace(/<\/?(?:color|link|size|b|i)(?:=[^>]*)?>/gi, '')
    .trim()
}

function formatStatValue(bonus: CharacterStatBonus): string {
  if (bonus.isRatio) {
    return `+${Number((bonus.value / 100).toFixed(2))}%`
  }
  return `+${bonus.value.toLocaleString()}`
}

interface StatBonusPillsProps {
  bonuses: CharacterStatBonus[]
}

function StatBonusPills({ bonuses }: StatBonusPillsProps) {
  const { locale } = useI18n()
  return (
    <div className="flex flex-wrap gap-1.5">
      {bonuses.map((bonus) => (
        <span
          key={`${bonus.attrId}-${bonus.value}`}
          className="inline-flex items-center gap-1 rounded-lg border border-celestial-200/80 bg-celestial-50/70 px-2 py-0.5 text-[11px] font-medium text-celestial-700 dark:border-celestial-500/30 dark:bg-celestial-500/15 dark:text-celestial-300"
        >
          <span>{resolveLocalizedText(bonus.name, locale)}</span>
          <span className="font-mono font-semibold">{formatStatValue(bonus)}</span>
        </span>
      ))}
    </div>
  )
}

interface CompactItemStacksProps {
  items: ItemStack[]
}

function CompactItemStacks({ items }: CompactItemStacksProps) {
  const { locale, localePath } = useI18n()
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((stack) => {
        const linked = ITEM_BY_ID.get(stack.itemId)
        const label = linked ? resolveLocalizedText(linked.name, locale) : stack.itemId
        const badge = (
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/90 bg-white/90 px-2 py-0.5 text-xs text-slate-700 transition hover:border-celestial-300 hover:text-celestial-600 dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-celestial-500/50 dark:hover:text-celestial-300">
            {linked?.iconUrl && (
              <img
                src={linked.iconUrl}
                alt={label}
                loading="lazy"
                className="h-4 w-4 shrink-0 object-contain"
              />
            )}
            <span>{label}</span>
            <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              ×{stack.amount.toLocaleString()}
            </span>
          </span>
        )
        return linked ? (
          <Link key={`${stack.itemId}-${stack.amount}`} to={localePath(`items/${linked.slug}`)}>
            {badge}
          </Link>
        ) : (
          <span key={`${stack.itemId}-${stack.amount}`}>{badge}</span>
        )
      })}
    </div>
  )
}

interface CharacterSectionProps {
  entry: CharacterEntry
}

export function CharacterSkillsTab({ entry }: CharacterSectionProps) {
  const { locale, t } = useI18n()
  const skills = entry.skills ?? []
  if (skills.length === 0) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">{t.detail.noExtraData}</p>
  }

  const skillRoleMap = t.skillRoles as Record<string, string>

  return (
    <div className="space-y-3.5">
      {skills.map((skill) => {
        const roleLabel = skillRoleMap[skill.role] ?? skill.role
        const description = skill.description
          ? stripUnityRichText(resolveLocalizedText(skill.description, locale))
          : ''
        const levelsWithData = (skill.levels ?? []).filter(
          (lv) => (lv.values && lv.values.length > 0) || lv.goldCost || (lv.items && lv.items.length > 0),
        )

        return (
          <div
            key={skill.id}
            className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/40"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2.5">
                {skill.iconUrl && (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-700/60 bg-slate-900/90 p-1 shadow-2xs dark:border-slate-700 dark:bg-slate-800">
                    <img
                      src={skill.iconUrl}
                      alt={resolveLocalizedText(skill.name, locale)}
                      loading="lazy"
                      className="h-full w-full object-contain"
                    />
                  </div>
                )}
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {resolveLocalizedText(skill.name, locale)}
                </h3>
                <TagPill label={roleLabel} tone="accent" />
                {skill.element && <ElementBadge element={skill.element} />}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                {skill.cooldownMs !== undefined && skill.cooldownMs > 0 && (
                  <span>
                    {t.detail.cooldown}:{' '}
                    {formatMessage(t.detail.secondsUnit, {
                      value: Number((skill.cooldownMs / 1000).toFixed(1)),
                    })}
                  </span>
                )}
                {skill.spCost !== undefined && skill.spCost > 0 && (
                  <span>
                    {t.detail.spCost}: {skill.spCost}
                  </span>
                )}
                {skill.maxLevel !== undefined && (
                  <span>
                    {t.detail.maxSkillLevel}: Lv.{skill.maxLevel}
                  </span>
                )}
              </div>
            </div>
            {description && (
              <p className="mt-2.5 text-xs leading-relaxed whitespace-pre-line text-slate-600 dark:text-slate-300">
                {description}
              </p>
            )}
            {levelsWithData.length > 0 && (
              <details className="group mt-3 rounded-xl border border-slate-200/80 bg-white/75 dark:border-slate-800 dark:bg-slate-900/50">
                <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2 text-xs font-semibold text-slate-700 transition hover:text-celestial-600 dark:text-slate-300 dark:hover:text-celestial-300">
                  <span>
                    {t.detail.skillScaling} (Lv.1–{levelsWithData[levelsWithData.length - 1]?.level})
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
                </summary>
                <div className="overflow-x-auto border-t border-slate-200/70 px-3 py-2 dark:border-slate-800">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200/70 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                        <th className="py-1.5 pr-3 font-semibold">{t.detail.level}</th>
                        <th className="py-1.5 pr-3 font-semibold">{t.detail.skillScaling}</th>
                        <th className="py-1.5 font-semibold">{t.detail.cost}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/50 dark:divide-slate-800/70">
                      {levelsWithData.map((lv) => (
                        <tr key={lv.level}>
                          <td className="py-1.5 pr-3 font-mono font-semibold whitespace-nowrap text-slate-700 dark:text-slate-200">
                            Lv.{lv.level}
                          </td>
                          <td className="py-1.5 pr-3 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                            {lv.values && lv.values.length > 0 ? lv.values.join(' / ') : '—'}
                          </td>
                          <td className="py-1.5">
                            <CompactItemStacks
                              items={[
                                ...(lv.goldCost !== undefined && lv.goldCost > 0
                                  ? [{ itemId: 'currency-2', amount: lv.goldCost }]
                                  : []),
                                ...(lv.items ?? []),
                              ]}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            )}
          </div>
        )
      })}
    </div>
  )
}

export function CharacterProgressionTab({ entry }: CharacterSectionProps) {
  const { locale, localePath, t } = useI18n()
  const grades = entry.grades ?? []
  const ascensions = entry.ascensions ?? []
  const talentRanks = entry.talentRanks ?? []

  if (grades.length === 0 && ascensions.length === 0 && talentRanks.length === 0) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">{t.detail.noExtraData}</p>
  }

  return (
    <div className="space-y-6">
      {talentRanks.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {t.detail.talentRankTitle}
          </h3>
          <div className="space-y-3">
            {talentRanks.map((tr) => (
              <div
                key={tr.rank}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/40"
              >
                <div className="space-y-2 border-b border-slate-200/70 pb-3 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-2">
                    <TagPill
                      label={formatMessage(t.detail.talentRankTier, { rank: tr.rank })}
                      tone="accent"
                    />
                    {tr.levelLimit > 1 && (
                      <TagPill
                        label={formatMessage(t.detail.requiredLevel, { level: tr.levelLimit })}
                      />
                    )}
                    {tr.statBonuses && tr.statBonuses.length > 0 && (
                      <StatBonusPills bonuses={tr.statBonuses} />
                    )}
                  </div>
                  {tr.breakthroughCosts && tr.breakthroughCosts.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {t.detail.talentBreakthroughCost}:
                      </span>
                      <CompactItemStacks items={tr.breakthroughCosts} />
                    </div>
                  )}
                </div>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {tr.nodes.map((node, idx) => {
                    const runeItem = ITEM_BY_ID.get(node.runeItemId)
                    const runeLabel = runeItem
                      ? resolveLocalizedText(runeItem.name, locale)
                      : node.runeItemId
                    return (
                      <div
                        key={`${tr.rank}-${node.runeId}-${idx}`}
                        className="rounded-xl border border-slate-200/80 bg-white/80 p-2.5 dark:border-slate-800 dark:bg-slate-900/60"
                      >
                        <div className="flex items-center justify-between gap-2">
                          {runeItem ? (
                            <Link
                              to={localePath(`items/${runeItem.slug}`)}
                              className="inline-flex min-w-0 items-center gap-1.5 text-xs font-semibold text-slate-800 transition hover:text-celestial-600 dark:text-slate-100 dark:hover:text-celestial-300"
                            >
                              {runeItem.iconUrl && (
                                <img
                                  src={runeItem.iconUrl}
                                  alt={runeLabel}
                                  loading="lazy"
                                  className="h-5 w-5 shrink-0 object-contain"
                                />
                              )}
                              <span className="truncate">{runeLabel}</span>
                            </Link>
                          ) : (
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                              {runeLabel}
                            </span>
                          )}
                          {node.skillLevelBonus !== undefined && (
                            <TagPill
                              label={formatMessage(t.detail.skillLevelBonus, {
                                bonus: node.skillLevelBonus,
                              })}
                              tone="accent"
                            />
                          )}
                        </div>
                        {node.statBonuses && node.statBonuses.length > 0 && (
                          <div className="mt-2">
                            <StatBonusPills bonuses={node.statBonuses} />
                          </div>
                        )}
                        {((node.particleCosts && node.particleCosts.length > 0) ||
                          (node.coinCost !== undefined && node.coinCost > 0)) && (
                          <div className="mt-2">
                            <CompactItemStacks
                              items={[
                                ...(node.particleCosts ?? []),
                                ...(node.coinCost !== undefined && node.coinCost > 0
                                  ? [{ itemId: 'currency-2', amount: node.coinCost }]
                                  : []),
                              ]}
                            />
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {grades.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {t.detail.resonanceTitle}
          </h3>
          <div className="space-y-3">
            {grades.map((grade) => {
              const desc = stripUnityRichText(resolveLocalizedText(grade.description, locale))
              return (
                <div
                  key={grade.grade}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/40"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <TagPill
                      label={formatMessage(t.detail.resonanceTier, { tier: grade.grade })}
                      tone="accent"
                    />
                    <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {resolveLocalizedText(grade.title, locale)}
                    </h4>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed whitespace-pre-line text-slate-600 dark:text-slate-300">
                    {desc}
                  </p>
                  {grade.statBonuses && grade.statBonuses.length > 0 && (
                    <div className="mt-2.5">
                      <StatBonusPills bonuses={grade.statBonuses} />
                    </div>
                  )}
                  {grade.quoteBody && (
                    <blockquote className="mt-2.5 border-l-2 border-celestial-300/80 pl-3 text-[11px] italic text-slate-500 dark:border-celestial-500/40 dark:text-slate-400">
                      {resolveLocalizedText(grade.quoteBody, locale)}
                    </blockquote>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      )}

      {ascensions.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {t.detail.ascensionTitle}
          </h3>
          <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-950/40">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200/80 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="px-3.5 py-2.5 font-semibold">{t.detail.ascensionTitle}</th>
                  <th className="px-3.5 py-2.5 font-semibold">{t.detail.levelCap}</th>
                  <th className="px-3.5 py-2.5 font-semibold">{t.detail.statBonuses}</th>
                  <th className="px-3.5 py-2.5 font-semibold">{t.detail.cost}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/80">
                {ascensions.map((asc) => (
                  <tr key={asc.rank}>
                    <td className="px-3.5 py-2.5 font-semibold whitespace-nowrap text-slate-800 dark:text-slate-100">
                      {formatMessage(t.detail.ascensionRank, { rank: asc.rank })}
                    </td>
                    <td className="px-3.5 py-2.5 font-mono whitespace-nowrap text-slate-700 dark:text-slate-200">
                      Lv.{asc.levelLimit}
                    </td>
                    <td className="px-3.5 py-2.5">
                      {asc.statBonuses && asc.statBonuses.length > 0 ? (
                        <StatBonusPills bonuses={asc.statBonuses} />
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-3.5 py-2.5">
                      {(asc.coinCost !== undefined && asc.coinCost > 0) ||
                      (asc.items && asc.items.length > 0) ? (
                        <CompactItemStacks
                          items={[
                            ...(asc.coinCost !== undefined && asc.coinCost > 0
                              ? [{ itemId: 'currency-2', amount: asc.coinCost }]
                              : []),
                            ...(asc.items ?? []),
                          ]}
                        />
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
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

export function CharacterBuildsTab({ entry }: CharacterSectionProps) {
  const { locale, localePath, t } = useI18n()
  const builds = entry.recommendedEquipment ?? []
  const soulessences = entry.recommendedSoulessences ?? []
  const kiboIds = entry.recommendedKiboIds ?? []

  if (builds.length === 0 && soulessences.length === 0 && kiboIds.length === 0) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">{t.detail.noExtraData}</p>
  }

  return (
    <div className="space-y-6">
      {builds.length > 0 && (
        <section className="space-y-3.5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {t.detail.recommendedEquipmentTab}
          </h3>
          {builds.map((build) => (
            <div
              key={build.caseId}
              className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/40"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {resolveLocalizedText(build.name, locale)}
                </h4>
                <TagPill
                  label={formatMessage(t.detail.recommendedStarSenseLevel, {
                    level: build.recommendedLevel,
                  })}
                  tone="accent"
                />
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {build.equipmentIds.map((eqId) => {
                  const eq = EQUIPMENT_BY_ID.get(eqId)
                  if (!eq) {
                    return (
                      <div
                        key={eqId}
                        className="rounded-xl border border-slate-200/80 bg-white/75 px-3 py-2.5 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400"
                      >
                        {eqId}
                      </div>
                    )
                  }

                  const eqName = resolveLocalizedText(eq.name, locale)
                  return (
                    <Link
                      key={eqId}
                      to={localePath(`equipment/${eq.slug}`)}
                      className="group flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white/80 p-2.5 transition hover:border-celestial-300 hover:bg-celestial-50/40 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-celestial-500/40 dark:hover:bg-celestial-950/30"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200/80 bg-slate-100/80 p-1 dark:border-slate-700/80 dark:bg-slate-800/80">
                        {eq.iconUrl ? (
                          <img
                            src={eq.iconUrl}
                            alt={eqName}
                            loading="lazy"
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <ModuleIcon
                            module="equipment"
                            className="h-5 w-5 text-slate-400 dark:text-slate-500"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-semibold text-slate-900 transition group-hover:text-celestial-600 dark:text-slate-100 dark:group-hover:text-celestial-300">
                          {eqName}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          {eq.slot && <TagPill label={t.equipmentSlots[eq.slot]} />}
                          {eq.rarity !== undefined && <RarityBadge rarity={eq.rarity} />}
                        </div>
                        {eq.setName && (
                          <div className="mt-1 truncate text-[11px] text-slate-500 dark:text-slate-400">
                            {resolveLocalizedText(eq.setName, locale)}
                          </div>
                        )}
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </section>
      )}

      {soulessences.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {t.detail.recommendedSoulessences}
          </h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {soulessences.map((se) => {
              const linked = SOULESSENCE_BY_ID.get(se.id)
              const iconUrl = linked?.iconUrl ?? se.iconUrl
              const label = resolveLocalizedText(linked?.name ?? se.name, locale)
              const cardContent = (
                <>
                  <div className="flex min-w-0 items-center gap-2.5">
                    {iconUrl ? (
                      <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-slate-200/80 bg-white/80 dark:border-slate-700/80 dark:bg-slate-900">
                        <img
                          src={iconUrl}
                          alt={label}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <Sparkles className="h-4 w-4 shrink-0 text-celestial-500 dark:text-celestial-400" />
                    )}
                    <span className="truncate text-xs font-semibold text-slate-800 transition group-hover:text-celestial-600 dark:text-slate-100 dark:group-hover:text-celestial-300">
                      {label}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {se.isPrimary && <TagPill label={t.detail.primaryRecommendation} tone="accent" />}
                    {se.rarity !== undefined && <RarityBadge rarity={se.rarity} />}
                  </div>
                </>
              )
              return linked ? (
                <Link
                  key={se.id}
                  to={localePath(`soulessences/${linked.slug}`)}
                  className="group flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/60 px-3 py-2 transition hover:border-celestial-300 hover:bg-white dark:border-slate-800 dark:bg-slate-950/40 dark:hover:border-celestial-500/50 dark:hover:bg-slate-900/70"
                >
                  {cardContent}
                </Link>
              ) : (
                <div
                  key={se.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/60 px-3 py-2 dark:border-slate-800 dark:bg-slate-950/40"
                >
                  {cardContent}
                </div>
              )
            })}
          </div>
        </section>
      )}

      {kiboIds.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {t.detail.recommendedKibo}
          </h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {kiboIds.map((kiboId) => {
              const kibo = KIBO_BY_ID.get(kiboId)
              if (!kibo) {
                return (
                  <div
                    key={kiboId}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/60 px-3 py-2.5 font-mono text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400"
                  >
                    {kiboId}
                  </div>
                )
              }
              const kiboName = resolveLocalizedText(kibo.name, locale)
              const codexLabel =
                kibo.codexNumber !== undefined
                  ? `#${String(kibo.codexNumber).padStart(3, '0')}${kibo.codexSuffix ?? ''}`
                  : undefined
              return (
                <Link
                  key={kiboId}
                  to={localePath(`kibo/${kibo.slug}`)}
                  className="group flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-2.5 transition hover:border-celestial-300 hover:bg-celestial-50/40 dark:border-slate-800 dark:bg-slate-950/40 dark:hover:border-celestial-500/40 dark:hover:bg-celestial-950/30"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200/80 bg-white/80 p-1 dark:border-slate-700/80 dark:bg-slate-800/80">
                    {kibo.iconUrl ? (
                      <img
                        src={kibo.iconUrl}
                        alt={kiboName}
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <ModuleIcon
                        module="kibo"
                        className="h-5 w-5 text-slate-400 dark:text-slate-500"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      {codexLabel && (
                        <span className="shrink-0 font-mono text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                          {codexLabel}
                        </span>
                      )}
                      <span className="truncate text-xs font-semibold text-slate-900 transition group-hover:text-celestial-600 dark:text-slate-100 dark:group-hover:text-celestial-300">
                        {kiboName}
                      </span>
                    </div>
                    {kibo.elements && kibo.elements.length > 0 && (
                      <div className="mt-1 flex flex-wrap items-center gap-1">
                        {kibo.elements.map((el) => (
                          <ElementBadge key={el} element={el} />
                        ))}
                      </div>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}

export function CharacterProfileBondTab({ entry }: CharacterSectionProps) {
  const { locale, localePath, t } = useI18n()
  const profile = entry.profile
  const stories = entry.stories ?? []
  const plots = entry.plots ?? []
  const voiceLines = entry.voiceLines ?? []
  const favorability = entry.favorability ?? []
  const favoriteGiftIds = entry.favoriteGiftIds ?? []

  if (
    !profile &&
    stories.length === 0 &&
    plots.length === 0 &&
    voiceLines.length === 0 &&
    favorability.length === 0
  ) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">{t.detail.noExtraData}</p>
  }

  return (
    <div className="space-y-6">
      {profile && (
        <section className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/40">
          <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
            {profile.birthday && (
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{t.detail.birthday}</dt>
                <dd className="mt-0.5 font-semibold text-slate-800 dark:text-slate-100">
                  {resolveLocalizedText(profile.birthday, locale)}
                </dd>
              </div>
            )}
            {profile.race && (
              <div>
                <dt className="text-slate-500 dark:text-slate-400">{t.detail.race}</dt>
                <dd className="mt-0.5 font-semibold text-slate-800 dark:text-slate-100">
                  {resolveLocalizedText(profile.race, locale)}
                </dd>
              </div>
            )}
            {profile.cv && (
              <div className="sm:col-span-2">
                <dt className="text-slate-500 dark:text-slate-400">{t.detail.voiceActors}</dt>
                <dd className="mt-1 flex flex-wrap gap-2 text-slate-700 dark:text-slate-200">
                  {profile.cv.zh && <TagPill label={`CN: ${profile.cv.zh}`} />}
                  {profile.cv.ja && <TagPill label={`JP: ${profile.cv.ja}`} />}
                  {profile.cv.en && <TagPill label={`EN: ${profile.cv.en}`} />}
                  {profile.cv.kr && <TagPill label={`KR: ${profile.cv.kr}`} />}
                </dd>
              </div>
            )}
          </dl>
          {profile.introduction && (
            <div className="mt-3 border-t border-slate-200/70 pt-3 dark:border-slate-800">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t.detail.characterIntro}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed whitespace-pre-line text-slate-600 dark:text-slate-300">
                {resolveLocalizedText(profile.introduction, locale)}
              </p>
            </div>
          )}
        </section>
      )}

      {favoriteGiftIds.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {t.detail.favoriteGifts}
          </h3>
          <div className="flex flex-wrap gap-2">
            {favoriteGiftIds.map((giftId) => {
              const gift = ITEM_BY_ID.get(giftId)
              if (!gift) return null
              const giftName = resolveLocalizedText(gift.name, locale)
              return (
                <Link
                  key={giftId}
                  to={localePath(`items/${gift.slug}`)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-celestial-300 hover:text-celestial-600 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-200 dark:hover:border-celestial-500/40 dark:hover:text-celestial-300"
                >
                  {gift.iconUrl && (
                    <img
                      src={gift.iconUrl}
                      alt={giftName}
                      loading="lazy"
                      className="h-5 w-5 shrink-0 object-contain"
                    />
                  )}
                  <span>{giftName}</span>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {favorability.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {t.detail.favorabilityTitle}
          </h3>
          <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-950/40">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200/80 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="px-3.5 py-2 font-semibold">{t.detail.level}</th>
                  <th className="px-3.5 py-2 font-semibold">{t.detail.statBonuses}</th>
                  <th className="px-3.5 py-2 font-semibold">{t.detail.rewards}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/80">
                {favorability.map((fav) => (
                  <tr key={fav.level}>
                    <td className="px-3.5 py-2 font-mono font-semibold whitespace-nowrap text-slate-800 dark:text-slate-100">
                      {formatMessage(t.detail.favorabilityLevel, { level: fav.level })}
                    </td>
                    <td className="px-3.5 py-2">
                      <div className="space-y-1">
                        {fav.statBonuses && fav.statBonuses.length > 0 && (
                          <StatBonusPills bonuses={fav.statBonuses} />
                        )}
                        {fav.info && (
                          <div className="text-[11px] text-slate-600 dark:text-slate-300">
                            {resolveLocalizedText(fav.info, locale)}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-3.5 py-2">
                      {fav.rewards && fav.rewards.length > 0 ? (
                        <CompactItemStacks items={fav.rewards} />
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {plots.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {t.detail.plotsTitle}
          </h3>
          <div className="space-y-2.5">
            {plots.map((plot) => (
              <div
                key={plot.id}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/40"
              >
                <div className="flex flex-wrap items-center gap-2">
                  {plot.code && <TagPill label={plot.code} tone="accent" />}
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    {resolveLocalizedText(plot.title, locale)}
                  </h4>
                </div>
                <p className="mt-2 text-xs leading-relaxed whitespace-pre-line text-slate-600 dark:text-slate-300">
                  {resolveLocalizedText(plot.text, locale)}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {stories.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {t.detail.storiesTitle}
          </h3>
          <div className="space-y-2">
            {stories.map((story) => (
              <details
                key={story.id}
                className="group rounded-2xl border border-slate-200/80 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-950/40"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 text-xs font-semibold text-slate-800 transition hover:text-celestial-600 dark:text-slate-100 dark:hover:text-celestial-300">
                  <div className="flex flex-wrap items-center gap-2">
                    <span>{resolveLocalizedText(story.title, locale)}</span>
                    {story.unlockCondition && (
                      <TagPill label={resolveLocalizedText(story.unlockCondition, locale)} />
                    )}
                  </div>
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
                </summary>
                <div className="border-t border-slate-200/70 px-4 py-3 text-xs leading-relaxed whitespace-pre-line text-slate-600 dark:border-slate-800 dark:text-slate-300">
                  {resolveLocalizedText(story.text, locale)}
                </div>
              </details>
            ))}
          </div>
        </section>
      )}

      {voiceLines.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {t.detail.voiceLinesTitle}
          </h3>
          <div className="space-y-2">
            {voiceLines.map((voice) => (
              <div
                key={voice.id}
                className="rounded-xl border border-slate-200/80 bg-slate-50/60 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/40"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    {resolveLocalizedText(voice.title, locale)}
                  </span>
                  {voice.unlockCondition && (
                    <TagPill label={resolveLocalizedText(voice.unlockCondition, locale)} />
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed whitespace-pre-line text-slate-600 dark:text-slate-300">
                  {resolveLocalizedText(voice.text, locale)}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export function CharacterOutfitsTab({ entry }: CharacterSectionProps) {
  const { locale, t } = useI18n()
  const outfits = entry.outfits ?? []
  const [selectedIdx, setSelectedIdx] = useState(0)

  if (outfits.length === 0) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">{t.detail.noExtraData}</p>
  }

  const active = outfits[selectedIdx] ?? outfits[0]
  const activeName = active.name ? resolveLocalizedText(active.name, locale) : t.detail.defaultOutfit
  const activeSplash = active.splashUrl ?? entry.splashUrl ?? active.iconUrl

  return (
    <div className="space-y-4">
      {outfits.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {outfits.map((outfit, idx) => {
            const label = outfit.name
              ? resolveLocalizedText(outfit.name, locale)
              : t.detail.defaultOutfit
            return (
              <button
                key={outfit.clothingId}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  idx === selectedIdx
                    ? 'border-celestial-500 bg-celestial-600 text-white shadow-xs'
                    : 'border-slate-200/80 bg-slate-50/80 text-slate-700 hover:border-celestial-300 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200'
                }`}
              >
                {label}
              </button>
            )
          })}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-celestial-50/80 via-white to-astral-50/80 dark:border-slate-800 dark:from-slate-900 dark:via-slate-950 dark:to-celestial-950/40">
        {activeSplash && (
          <div className="flex items-center justify-center p-4">
            <img
              src={activeSplash}
              alt={activeName}
              loading="lazy"
              className="max-h-[28rem] w-auto object-contain"
            />
          </div>
        )}
        <div className="border-t border-slate-200/70 bg-white/80 p-4 dark:border-slate-800 dark:bg-slate-900/70">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{activeName}</h3>
            {active.rarity !== undefined && <RarityBadge rarity={active.rarity} />}
          </div>
          {active.description && (
            <p className="mt-2 text-xs leading-relaxed whitespace-pre-line text-slate-600 dark:text-slate-300">
              {resolveLocalizedText(active.description, locale)}
            </p>
          )}
          {active.gachaQuote && (
            <div className="mt-3 rounded-xl border border-celestial-200/60 bg-celestial-50/50 px-3 py-2 dark:border-celestial-500/20 dark:bg-celestial-500/10">
              <div className="text-[11px] font-semibold text-celestial-700 dark:text-celestial-300">
                {t.detail.gachaQuote}
              </div>
              <p className="mt-0.5 text-xs italic text-slate-700 dark:text-slate-200">
                “{resolveLocalizedText(active.gachaQuote, locale)}”
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
