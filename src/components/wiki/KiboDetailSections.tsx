import { ChevronDown, Sparkles, Swords } from 'lucide-react'
import { Divider } from 'material/react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { CHARACTERS, ITEMS_LIST, KIBO_LIST } from '@/data'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type {
  CharacterStatBonus,
  KiboDnaEntry,
  KiboEntry,
  KiboStarsoulNode,
} from '@/types/wiki'
import {
  ElementBadge,
  ItemPill,
  ItemStackList,
  RarityPill,
  StatIcon,
  TagPill,
} from './WikiBadges'

const CHARACTER_BY_ID = new Map(CHARACTERS.map((item) => [item.id, item]))
const KIBO_BY_ID = new Map(KIBO_LIST.map((item) => [item.id, item]))
const ITEM_BY_ID = new Map(ITEMS_LIST.map((item) => [item.id, item]))

function stripUnityRichText(text: string): string {
  return text
    .replace(/<img\b[^>]*\/?>/gi, '')
    .replace(/<\/?(?:color|link|size|b|i)(?:=[^>]*)?>/gi, '')
    .trim()
}

function formatStatValue(bonus: CharacterStatBonus): string {
  return bonus.isRatio
    ? `${Number((bonus.value / 100).toFixed(2))}%`
    : bonus.value.toLocaleString()
}

function formatDuration(seconds: number, t: ReturnType<typeof useI18n>['t']): string {
  if (seconds >= 3600 && seconds % 3600 === 0) {
    return formatMessage(t.detail.kiboHoursUnit, { value: seconds / 3600 })
  }
  if (seconds >= 60) {
    return formatMessage(t.detail.kiboMinutesUnit, { value: Number((seconds / 60).toFixed(1)) })
  }
  return formatMessage(t.detail.secondsUnit, { value: seconds })
}

interface KiboSectionProps {
  entry: KiboEntry
}

export function KiboSkillsTab({ entry }: KiboSectionProps) {
  const { locale, t } = useI18n()
  const skills = entry.skills ?? []
  const duel = entry.duel
  const hasCombat = skills.length > 0
  const hasDuel = Boolean(duel && (duel.tags?.length || duel.skills?.length || duel.baseStats?.length))

  if (!hasCombat && !hasDuel) return <p className="muted">{t.detail.noExtraData}</p>

  const roleLabels = t.detail.kiboSkillRoles

  return (
    <div className="stack-lg">
      {hasCombat && (
        <section className="stack">
          <div className="row" style={{ gap: 8 }}>
            <Sparkles size={16} />
            <h2 style={{ fontSize: 16 }}>{t.detail.kiboCombatSkills}</h2>
          </div>

          <div className="stack">
            {skills.map((skill) => {
              const desc = skill.description
                ? stripUnityRichText(resolveLocalizedText(skill.description, locale))
                : ''
              const levels = skill.levels ?? []
              const showLevels = levels.some((lv) => lv.values?.length || lv.petLevel !== undefined)

              return (
                <div key={`${skill.role}-${skill.id}`} className="surface-sub stack-sm">
                  <div className="row-between">
                    <div className="row">
                      {skill.iconUrl && (
                        <div className="thumb" style={{ width: 40, height: 40, padding: 4, background: '#18181b' }}>
                          <img
                            src={skill.iconUrl}
                            alt={resolveLocalizedText(skill.name, locale)}
                            loading="lazy"
                            style={{ objectFit: 'contain' }}
                          />
                        </div>
                      )}
                      <h3 style={{ fontSize: 14 }}>{resolveLocalizedText(skill.name, locale)}</h3>
                      <TagPill label={roleLabels[skill.role] ?? skill.role} tone="accent" />
                      {skill.element && <ElementBadge element={skill.element} />}
                    </div>
                  </div>

                  {desc && <p className="muted pre-line" style={{ fontSize: 14, lineHeight: '20px' }}>{desc}</p>}

                  {showLevels && (
                    <details className="md-accordion">
                      <summary>
                        <span>
                          {t.detail.skillScaling} (Lv.1–{levels[levels.length - 1]?.level})
                        </span>
                        <ChevronDown size={15} />
                      </summary>
                      <div className="md-accordion-body" style={{ padding: 0 }}>
                        <div className="table-wrap" style={{ border: 'none', borderRadius: 0 }}>
                          <table className="md-table">
                            <thead>
                              <tr>
                                <th>{t.detail.level}</th>
                                <th>{t.detail.skillScaling}</th>
                              </tr>
                            </thead>
                            <tbody>
                              {levels.map((lv) => (
                                <tr key={lv.level}>
                                  <td className="mono" style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                                    Lv.{lv.level}
                                    {lv.petLevel !== undefined && (
                                      <span className="muted" style={{ fontWeight: 400, marginLeft: 8, fontSize: 11 }}>
                                        {formatMessage(t.detail.kiboPetLevelUnlock, { level: lv.petLevel })}
                                      </span>
                                    )}
                                  </td>
                                  <td className="mono" style={{ fontSize: 12 }}>
                                    {lv.values && lv.values.length > 0 ? lv.values.join(' / ') : '—'}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </details>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      )}

      {hasDuel && duel && (
        <section className="stack">
          <Divider />
          <div className="row-between">
            <div className="row" style={{ gap: 8 }}>
              <Swords size={16} />
              <h2 style={{ fontSize: 16 }}>{t.detail.kiboDuelSection}</h2>
              {duel.kiboType !== undefined && (
                <TagPill label={`${t.detail.kiboDuelUnitType}: ${duel.kiboType}`} />
              )}
            </div>
            {duel.deployTimeMs !== undefined && duel.deployTimeMs > 0 && (
              <span className="muted mono" style={{ fontSize: 12 }}>
                {t.detail.kiboDuelDeployTime}:{' '}
                {formatMessage(t.detail.secondsUnit, { value: Number((duel.deployTimeMs / 1000).toFixed(2)) })}
              </span>
            )}
          </div>

          {(duel.tags?.length || duel.baseStats?.length) && (
            <div className="surface-sub stack-sm">
              {duel.tags && duel.tags.length > 0 && (
                <div className="stack-sm" style={{ gap: 6 }}>
                  <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.kiboDuelTags}</div>
                  <div className="row" style={{ gap: 8 }}>
                    {duel.tags.map((tag) => (
                      <div
                        key={tag.id}
                        className="md-pill accent"
                        title={tag.description ? resolveLocalizedText(tag.description, locale) : undefined}
                      >
                        {tag.iconUrl && (
                          <img
                            src={tag.iconUrl}
                            alt={resolveLocalizedText(tag.name, locale)}
                            loading="lazy"
                            style={{ width: 16, height: 16, objectFit: 'contain' }}
                          />
                        )}
                        <span>{resolveLocalizedText(tag.name, locale)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {duel.baseStats && duel.baseStats.length > 0 && (
                <div className="stack-sm" style={{ gap: 6 }}>
                  <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.kiboDuelBaseStats}</div>
                  <div className="row" style={{ gap: 6 }}>
                    {duel.baseStats.map((stat) => (
                      <span key={stat.attrId} className="md-pill">
                        <StatIcon attrId={stat.attrId} size={13} />
                        <span>{resolveLocalizedText(stat.name, locale)}</span>
                        <span className="mono">{formatStatValue(stat)}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {duel.skills && duel.skills.length > 0 && (
            <div className="stack">
              {duel.skills.map((skill) => {
                const desc = skill.description
                  ? stripUnityRichText(resolveLocalizedText(skill.description, locale))
                  : ''
                return (
                  <div key={`duel-${skill.role}-${skill.id}`} className="surface-sub stack-sm">
                    <div className="row">
                      {skill.iconUrl && (
                        <div className="thumb" style={{ width: 36, height: 36, padding: 4, background: '#18181b' }}>
                          <img
                            src={skill.iconUrl}
                            alt={resolveLocalizedText(skill.name, locale)}
                            loading="lazy"
                            style={{ objectFit: 'contain' }}
                          />
                        </div>
                      )}
                      <h3 style={{ fontSize: 14 }}>{resolveLocalizedText(skill.name, locale)}</h3>
                      <TagPill label={roleLabels[skill.role] ?? skill.role} tone="accent" />
                      {skill.element && <ElementBadge element={skill.element} />}
                    </div>
                    {desc && <p className="muted pre-line" style={{ fontSize: 14, lineHeight: '20px' }}>{desc}</p>}
                    {skill.values && skill.values.length > 0 && (
                      <div className="mono muted" style={{ fontSize: 12 }}>
                        {skill.values.join(' / ')}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </section>
      )}
    </div>
  )
}

function DnaGroupSection({
  title,
  items,
  dnaNameById,
}: {
  title: string
  items: KiboDnaEntry[]
  dnaNameById: Map<number, KiboDnaEntry>
}) {
  const { locale, t } = useI18n()
  if (items.length === 0) return null

  return (
    <section className="stack-sm">
      <div className="row-between">
        <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{title}</h3>
        <span className="muted mono" style={{ fontSize: 12 }}>
          {formatMessage(t.detail.dnaCount, { count: items.length })}
        </span>
      </div>
      <div className="grid-2" style={{ gap: 10 }}>
        {items.map((dna) => {
          const fruitItem = dna.fruitItemId ? ITEM_BY_ID.get(dna.fruitItemId) : undefined
          const evoTarget = dna.evoDnaId ? dnaNameById.get(dna.evoDnaId) : undefined
          const desc = dna.description
            ? stripUnityRichText(resolveLocalizedText(dna.description, locale))
            : ''
          return (
            <div key={dna.id} className="surface-sub stack-sm" style={{ gap: 6 }}>
              <div className="row-between" style={{ gap: 6 }}>
                <div className="row" style={{ gap: 6, minWidth: 0 }}>
                  {dna.typeIconUrl && (
                    <img
                      src={dna.typeIconUrl}
                      alt={dna.typeName ? resolveLocalizedText(dna.typeName, locale) : ''}
                      loading="lazy"
                      style={{ width: 20, height: 20, objectFit: 'contain', flexShrink: 0 }}
                    />
                  )}
                  <strong style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500 }}>{resolveLocalizedText(dna.name, locale)}</strong>
                  {dna.element && <ElementBadge element={dna.element} />}
                </div>
                <div className="row" style={{ gap: 4, flexShrink: 0 }}>
                  {dna.isRarity && <TagPill label={t.detail.kiboDnaRarityTag} tone="accent" />}
                  {dna.rarity !== undefined && <RarityPill rarity={dna.rarity} />}
                  {dna.gradeScore !== undefined && (
                    <span className="md-pill mono" style={{ fontSize: 11 }}>
                      {t.detail.kiboGradeScore} {dna.gradeScore}
                    </span>
                  )}
                </div>
              </div>
              <div className="row" style={{ gap: 6 }}>
                {dna.typeName && <TagPill label={resolveLocalizedText(dna.typeName, locale)} />}
                {dna.talentDnaType !== undefined && (
                  <span className="muted mono" style={{ fontSize: 11 }}>#{dna.talentDnaType}</span>
                )}
                {dna.evoDnaId !== undefined && (
                  <span className="muted" style={{ fontSize: 12, lineHeight: '16px' }}>
                    {t.detail.kiboDnaEvolvesTo}:{' '}
                    <strong>{evoTarget ? resolveLocalizedText(evoTarget.name, locale) : `#${dna.evoDnaId}`}</strong>
                  </span>
                )}
              </div>
              {desc && <p className="muted pre-line" style={{ fontSize: 12, lineHeight: 1.55 }}>{desc}</p>}
              {fruitItem && (
                <div className="row" style={{ gap: 6 }}>
                  <span className="muted" style={{ fontSize: 12, lineHeight: '16px' }}>{t.detail.kiboDnaFruit}:</span>
                  <ItemPill item={fruitItem} />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

export function KiboDnaStarsoulTab({ entry }: KiboSectionProps) {
  const { locale, t } = useI18n()
  const innate = entry.innateDnas ?? []
  const special = entry.specialDnas ?? []
  const recommended = entry.recommendedDnas ?? []
  const dnaNameById = new Map<number, KiboDnaEntry>()
  for (const d of [...innate, ...special, ...recommended]) dnaNameById.set(d.id, d)
  const starsoulNodes = entry.starsoulNodes ?? []
  const starsoulItem = entry.starsoulItemId ? ITEM_BY_ID.get(entry.starsoulItemId) : undefined

  const hasDna = innate.length > 0 || special.length > 0 || recommended.length > 0
  const hasStarsoul = starsoulNodes.length > 0 || Boolean(starsoulItem)

  if (!hasDna && !hasStarsoul) return <p className="muted">{t.detail.noExtraData}</p>

  const groups = new Map<number, KiboStarsoulNode[]>()
  for (const node of starsoulNodes) {
    const list = groups.get(node.group) ?? []
    list.push(node)
    groups.set(node.group, list)
  }

  return (
    <div className="stack-lg">
      {innate.length > 0 && <DnaGroupSection title={t.detail.innateDna} items={innate} dnaNameById={dnaNameById} />}
      {special.length > 0 && <DnaGroupSection title={t.detail.specialDna} items={special} dnaNameById={dnaNameById} />}
      {recommended.length > 0 && <DnaGroupSection title={t.detail.recommendedDna} items={recommended} dnaNameById={dnaNameById} />}

      {hasStarsoul && (
        <section className="stack">
          {hasDna && <Divider />}
          <div className="row-between">
            <div className="row" style={{ gap: 8 }}>
              <h2 style={{ fontSize: 16 }}>{t.detail.kiboStarsoulTree}</h2>
              {entry.starsoulId !== undefined && (
                <TagPill label={`${t.detail.starsoul}: #${entry.starsoulId}`} />
              )}
            </div>
            {starsoulItem && (
              <div className="row" style={{ gap: 6 }}>
                <span className="muted" style={{ fontSize: 12 }}>{t.detail.starsoulItem}:</span>
                <ItemPill item={starsoulItem} />
              </div>
            )}
          </div>

          <div className="stack">
            {[...groups.entries()].map(([groupId, nodes]) => {
              const unlockLv = nodes[0]?.unlockLevel ?? 0
              return (
                <details key={groupId} className="md-accordion" open={groupId <= 2}>
                  <summary>
                    <span className="row" style={{ gap: 8 }}>
                      <strong>{formatMessage(t.detail.kiboStarsoulStage, { group: groupId })}</strong>
                      {unlockLv > 0 && (
                        <TagPill label={formatMessage(t.detail.kiboStarsoulUnlock, { level: unlockLv })} />
                      )}
                    </span>
                    <ChevronDown size={15} />
                  </summary>
                  <div className="md-accordion-body" style={{ padding: 0 }}>
                    <div className="table-wrap" style={{ border: 'none', borderRadius: 0 }}>
                      <table className="md-table">
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>{t.detail.kiboGrowthStats}</th>
                            <th>{t.detail.cost}</th>
                            <th>{t.detail.kiboStarsoulRefund}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {nodes.map((node) => {
                            const costItems = [
                              ...(node.costs ?? []),
                              ...(node.echoCost && entry.starsoulItemId
                                ? [{ itemId: entry.starsoulItemId, amount: node.echoCost }]
                                : []),
                            ]
                            const refundItems = [
                              ...(node.returnItems ?? []),
                              ...(node.returnEcho && entry.starsoulItemId
                                ? [{ itemId: entry.starsoulItemId, amount: node.returnEcho }]
                                : []),
                            ]
                            return (
                              <tr key={node.id}>
                                <td className="mono" style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>
                                  {formatMessage(t.detail.kiboStarsoulNode, { node: node.node })}
                                </td>
                                <td>
                                  <div className="row" style={{ gap: 4 }}>
                                    {node.statBonuses?.map((b) => (
                                      <span key={`${node.id}-${b.attrId}`} className="md-pill accent">
                                        <StatIcon attrId={b.attrId} size={12} />
                                        <span>{resolveLocalizedText(b.name, locale)}</span>
                                        <span className="mono">+{formatStatValue(b)}</span>
                                      </span>
                                    ))}
                                    {node.skillGain !== undefined && node.skillGain > 0 && (
                                      <TagPill
                                        label={formatMessage(t.detail.kiboStarsoulSkillGain, { count: node.skillGain })}
                                        tone="accent"
                                      />
                                    )}
                                    {!node.statBonuses?.length && !node.skillGain && <span className="muted">—</span>}
                                  </div>
                                </td>
                                <td>
                                  {costItems.length > 0 ? <ItemStackList items={costItems} /> : <span className="muted">—</span>}
                                </td>
                                <td>
                                  {refundItems.length > 0 ? <ItemStackList items={refundItems} /> : <span className="muted">—</span>}
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </details>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}

export function KiboEvolutionTab({ entry }: KiboSectionProps) {
  const { locale, t, localePath } = useI18n()
  const evo = entry.evolution
  const fromKibo = evo?.fromId ? KIBO_BY_ID.get(evo.fromId) : undefined
  const nextKibos = (evo?.nextIds ?? [])
    .map((id) => ({ id, kibo: KIBO_BY_ID.get(id) }))
    .filter((item) => item.id)

  const codexDropItems = (entry.codexDrops ?? []).map((id) => ({ id, item: ITEM_BY_ID.get(id) }))

  return (
    <div className="stack">
      {entry.howToGet && (
        <div className="surface-sub stack-sm" style={{ gap: 4 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.howToGet}</div>
          <p style={{ fontSize: 14 }}>{resolveLocalizedText(entry.howToGet, locale)}</p>
        </div>
      )}

      {entry.obtainedFromCharacters && entry.obtainedFromCharacters.length > 0 && (
        <div className="surface-sub stack-sm" style={{ gap: 6 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.kiboBondGiftFrom}</div>
          <div className="row" style={{ gap: 8 }}>
            {entry.obtainedFromCharacters.map((link) => {
              const character = CHARACTER_BY_ID.get(link.characterId)
              const content = (
                <>
                  <strong>{resolveLocalizedText(link.characterName, locale)}</strong>
                  {link.unlockDesc && (
                    <span className="muted" style={{ fontSize: 12, lineHeight: '16px' }}>
                      · {resolveLocalizedText(link.unlockDesc, locale)}
                    </span>
                  )}
                </>
              )
              return character ? (
                <Link
                  key={link.characterId}
                  to={localePath(`characters/${character.slug}`)}
                  className="md-pill accent"
                >
                  {content}
                </Link>
              ) : (
                <span key={link.characterId} className="md-pill">
                  {content}
                </span>
              )
            })}
          </div>
        </div>
      )}

      {entry.sourceSummary && (
        <div className="surface-sub stack-sm" style={{ gap: 6 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.kiboSourceCounts}</div>
          <div className="grid-4" style={{ fontSize: 14, lineHeight: '20px' }}>
            <div>
              <div className="muted" style={{ fontSize: 12 }}>{t.detail.kiboWildSpawns}</div>
              <strong className="mono">{entry.sourceSummary.wildCount}</strong>
            </div>
            <div>
              <div className="muted" style={{ fontSize: 12 }}>{t.detail.kiboBossSpawns}</div>
              <strong className="mono">{entry.sourceSummary.bossCount}</strong>
            </div>
            <div>
              <div className="muted" style={{ fontSize: 12 }}>{t.detail.kiboFightSpawns}</div>
              <strong className="mono">{entry.sourceSummary.fightCount}</strong>
            </div>
          </div>
        </div>
      )}

      {entry.habitats && entry.habitats.length > 0 && (
        <div className="surface-sub stack-sm" style={{ gap: 6 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.kiboHabitats}</div>
          <div className="row" style={{ gap: 6 }}>
            {entry.habitats.map((spot) => (
              <TagPill
                key={spot.id}
                label={
                  spot.cityId
                    ? `${resolveLocalizedText(spot.name, locale)} (${formatMessage(t.detail.kiboCityId, { id: spot.cityId })})`
                    : resolveLocalizedText(spot.name, locale)
                }
              />
            ))}
          </div>
        </div>
      )}

      {(entry.codexResearch?.dailyRefreshProb?.length || entry.codexResearch?.onceRefreshProb?.length) && (
        <div className="surface-sub stack-sm" style={{ gap: 8 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.kiboRefreshProb}</div>
          <div className="grid-2" style={{ gap: 10 }}>
            {entry.codexResearch?.dailyRefreshProb && entry.codexResearch.dailyRefreshProb.length > 0 && (
              <RefreshProbList label={t.detail.kiboDailyRefresh} list={entry.codexResearch.dailyRefreshProb} />
            )}
            {entry.codexResearch?.onceRefreshProb && entry.codexResearch.onceRefreshProb.length > 0 && (
              <RefreshProbList label={t.detail.kiboOnceRefresh} list={entry.codexResearch.onceRefreshProb} />
            )}
          </div>
        </div>
      )}

      {codexDropItems.length > 0 && (
        <div className="surface-sub stack-sm" style={{ gap: 6 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.kiboCodexDrops}</div>
          <div className="row" style={{ gap: 6 }}>
            {codexDropItems.map(({ id, item }) => (
              <ItemPill key={id} item={item} fallbackLabel={id} />
            ))}
          </div>
        </div>
      )}

      {entry.eggs && entry.eggs.length > 0 && (
        <div className="surface-sub stack-sm" style={{ gap: 8 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.kiboEggs}</div>
          <div className="row" style={{ gap: 8 }}>
            {entry.eggs.map((egg) => (
              <div key={egg.id} className="surface row" style={{ padding: '6px 10px', gap: 8 }}>
                {egg.iconUrl && (
                  <img
                    src={egg.iconUrl}
                    alt={resolveLocalizedText(egg.name, locale)}
                    loading="lazy"
                    style={{ width: 28, height: 28, objectFit: 'contain' }}
                  />
                )}
                <div className="stack-sm" style={{ gap: 2 }}>
                  <strong style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500 }}>{resolveLocalizedText(egg.name, locale)}</strong>
                  <div className="row muted" style={{ gap: 6, fontSize: 12, lineHeight: '16px' }}>
                    {egg.rarity !== undefined && <RarityPill rarity={egg.rarity} />}
                    {egg.hatchSeconds !== undefined && (
                      <span>{t.detail.kiboHatchTime}: {formatDuration(egg.hatchSeconds, t)}</span>
                    )}
                  </div>
                  {egg.specialDesc && (
                    <span className="muted" style={{ fontSize: 12, lineHeight: '16px' }}>
                      {resolveLocalizedText(egg.specialDesc, locale)}
                    </span>
                  )}
                  {egg.probWeights && egg.probWeights.length > 0 && (() => {
                    const totalWeight = egg.probWeights.reduce((sum, pw) => sum + pw.weight, 0) || 1
                    const qLabels = t.detail.kiboQualityLabels as Record<string, string>
                    return (
                      <div className="row" style={{ gap: 4, flexWrap: 'wrap' }}>
                        {egg.probWeights.map((pw) => {
                          const qLabel = qLabels[String(pw.tier)] ?? formatMessage(t.detail.kiboTierLabel, { tier: pw.tier })
                          return (
                            <span key={pw.tier} className="md-pill" style={{ fontSize: 11, lineHeight: '16px' }}>
                              <span>{qLabel}</span>
                              <span className="mono">{Number(((pw.weight / totalWeight) * 100).toFixed(3))}%</span>
                            </span>
                          )
                        })}
                      </div>
                    )
                  })()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {evo && (
        <div className="surface-sub stack">
          <div className="grid-2" style={{ fontSize: 14, lineHeight: '20px' }}>
            {evo.groupName && (
              <div>
                <div className="muted" style={{ fontSize: 12 }}>{t.detail.evolutionFamily}</div>
                <strong>{resolveLocalizedText(evo.groupName, locale)}</strong>
              </div>
            )}
            {evo.levelNeed !== undefined && (
              <div>
                <div className="muted" style={{ fontSize: 12 }}>{t.detail.evolutionLevel}</div>
                <strong className="mono">Lv.{evo.levelNeed}</strong>
              </div>
            )}
            {evo.fromId && (
              <div>
                <div className="muted" style={{ fontSize: 12, marginBottom: 4 }}>{t.detail.evolvesFrom}</div>
                {fromKibo ? (
                  <Link to={localePath(`kibo/${fromKibo.slug}`)} className="md-pill accent">
                    {resolveLocalizedText(fromKibo.name, locale)}
                  </Link>
                ) : (
                  <span className="muted">{evo.fromId}</span>
                )}
              </div>
            )}
            {nextKibos.length > 0 && (
              <div>
                <div className="muted" style={{ fontSize: 12, marginBottom: 4 }}>{t.detail.evolvesTo}</div>
                <div className="row" style={{ gap: 6 }}>
                  {nextKibos.map(({ id, kibo }) =>
                    kibo ? (
                      <Link key={id} to={localePath(`kibo/${kibo.slug}`)} className="md-pill accent">
                        {resolveLocalizedText(kibo.name, locale)}
                      </Link>
                    ) : (
                      <span key={id} className="muted">{id}</span>
                    ),
                  )}
                </div>
              </div>
            )}
          </div>
          {evo.items && evo.items.length > 0 && (
            <>
              <Divider />
              <div className="stack-sm" style={{ gap: 6 }}>
                <div className="muted" style={{ fontSize: 12 }}>{t.detail.evolutionItems}</div>
                <ItemStackList items={evo.items} />
              </div>
            </>
          )}
        </div>
      )}

      {entry.catchInfo && (
        <div className="surface-sub stack-sm">
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.kiboCatchParams}</div>
          <div className="grid-4" style={{ fontSize: 14, lineHeight: '20px' }}>
            {entry.catchInfo.hp !== undefined && (
              <div>
                <div className="muted" style={{ fontSize: 12 }}>{t.detail.kiboCatchHp}</div>
                <strong className="mono">{entry.catchInfo.hp.toLocaleString()}</strong>
              </div>
            )}
            {entry.catchInfo.modulus !== undefined && (
              <div>
                <div className="muted" style={{ fontSize: 12 }}>{t.detail.kiboCatchModulus}</div>
                <strong className="mono">{entry.catchInfo.modulus.toLocaleString()}</strong>
              </div>
            )}
            {entry.catchInfo.radianModulus !== undefined && (
              <div>
                <div className="muted" style={{ fontSize: 12 }}>{t.detail.kiboCatchRadian}</div>
                <strong className="mono">{entry.catchInfo.radianModulus.toLocaleString()}</strong>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function RefreshProbList({ label, list }: { label: string; list: Array<{ quality: number; weight: number }> }) {
  const { t } = useI18n()
  const total = list.reduce((sum, item) => sum + item.weight, 0) || 1
  const qLabels = t.detail.kiboQualityLabels as Record<string, string>
  return (
    <div className="surface stack-sm" style={{ gap: 6, padding: 10 }}>
      <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{label}</div>
      <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
        {list.map((item) => {
          const qLabel = qLabels[String(item.quality)] ?? formatMessage(t.detail.kiboTierLabel, { tier: item.quality })
          return (
            <span key={item.quality} className="md-pill" style={{ fontSize: 11 }}>
              <span>{qLabel}</span>
              <span className="mono">{Number(((item.weight / total) * 100).toFixed(3))}%</span>
            </span>
          )
        })}
      </div>
    </div>
  )
}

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

export function KiboAppearanceTab({ entry }: KiboSectionProps) {
  const { locale, t } = useI18n()
  const skins = entry.skins ?? []
  const assets: Array<{ label: string; url: string; pixelated?: boolean }> = []

  if (entry.variant?.shinyIconUrl) {
    assets.push({
      label: entry.variant.shinyName
        ? resolveLocalizedText(entry.variant.shinyName, locale)
        : t.detail.kiboShinyForm,
      url: entry.variant.shinyIconUrl,
    })
  }
  if (entry.talkIconUrl) {
    assets.push({ label: t.detail.kiboTalkIcon, url: entry.talkIconUrl })
  }
  if (entry.variant?.shinyTalkIconUrl) {
    assets.push({ label: t.detail.kiboShinyTalkIcon, url: entry.variant.shinyTalkIconUrl })
  }
  if (entry.pixelIconUrl) {
    assets.push({ label: t.detail.kiboPixelIcon, url: entry.pixelIconUrl, pixelated: true })
  }
  if (entry.variant?.shinyPixelIconUrl) {
    assets.push({ label: t.detail.kiboShinyPixelIcon, url: entry.variant.shinyPixelIconUrl, pixelated: true })
  }
  if (entry.duelCardIconUrl) {
    assets.push({ label: t.detail.kiboDuelCard, url: entry.duelCardIconUrl })
  }
  if (entry.boxCardIconUrl) {
    assets.push({ label: t.detail.kiboBoxCard, url: entry.boxCardIconUrl })
  }
  if (entry.variant?.shinyBoxCardIconUrl) {
    assets.push({ label: t.detail.kiboShinyBoxCard, url: entry.variant.shinyBoxCardIconUrl })
  }
  if (entry.puzzleIconUrl) {
    assets.push({ label: `${t.detail.kiboPuzzleType} #${entry.puzzleType ?? ''}`, url: entry.puzzleIconUrl })
  }

  if (skins.length === 0 && assets.length === 0) {
    return <p className="muted">{t.detail.noExtraData}</p>
  }

  return (
    <div className="stack-lg">
      {skins.length > 0 && (
        <section className="stack">
          <h2 style={{ fontSize: 16 }}>{t.detail.kiboSkins}</h2>
          <div className="grid-2" style={{ gap: 12 }}>
            {skins.map((skin) => (
              <div key={skin.id} className="surface-sub stack-sm">
                {skin.splashUrl && (
                  <div className="thumb" style={{ borderRadius: 10, background: '#111' }}>
                    <img
                      src={skin.splashUrl}
                      alt={resolveLocalizedText(skin.name, locale)}
                      loading="lazy"
                      style={{ maxHeight: 220, objectFit: 'contain' }}
                    />
                  </div>
                )}
                <div className="row-between">
                  <div className="row" style={{ gap: 8 }}>
                    {skin.iconUrl && (
                      <img
                        src={skin.iconUrl}
                        alt={resolveLocalizedText(skin.name, locale)}
                        loading="lazy"
                        style={{ width: 32, height: 32, objectFit: 'contain' }}
                      />
                    )}
                    <strong style={{ fontSize: 14 }}>{resolveLocalizedText(skin.name, locale)}</strong>
                  </div>
                  {skin.rarity !== undefined && <RarityPill rarity={skin.rarity} />}
                </div>
                {skin.description && (
                  <p className="muted pre-line" style={{ fontSize: 12 }}>
                    {resolveLocalizedText(skin.description, locale)}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {assets.length > 0 && (
        <section className="stack">
          {skins.length > 0 && <Divider />}
          <h2 style={{ fontSize: 16 }}>{t.detail.kiboVariantAssets}</h2>
          <div className="grid-4" style={{ gap: 12 }}>
            {assets.map((asset) => (
              <div key={asset.url} className="surface-sub stack-sm" style={{ alignItems: 'center', textAlign: 'center' }}>
                <div className="thumb" style={{ width: 96, height: 96, padding: 8 }}>
                  <img
                    src={asset.url}
                    alt={asset.label}
                    loading="lazy"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      imageRendering: asset.pixelated ? 'pixelated' : undefined,
                    }}
                  />
                </div>
                <span className="muted" style={{ fontSize: 12 }}>{asset.label}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}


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
