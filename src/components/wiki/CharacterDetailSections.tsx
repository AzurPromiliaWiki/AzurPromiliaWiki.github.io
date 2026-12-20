import { ChevronDown, Sparkles } from 'lucide-react'
import { ButtonGroup, ButtonGroupItem, Divider } from 'material/react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { EQUIPMENT_LIST, ITEMS_LIST, KIBO_LIST, SOULESSENCES_LIST } from '@/data'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { CharacterEntry, CharacterStatBonus } from '@/types/wiki'
import { ModuleIcon } from './ModuleIcon'
import { ElementBadge, ItemStackList, RarityBadge, TagPill } from './WikiBadges'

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
  return bonus.isRatio
    ? `+${Number((bonus.value / 100).toFixed(2))}%`
    : `+${bonus.value.toLocaleString()}`
}

function StatBonusPills({ bonuses }: { bonuses: CharacterStatBonus[] }) {
  const { locale } = useI18n()
  return (
    <div className="row" style={{ gap: 6 }}>
      {bonuses.map((bonus) => (
        <span key={`${bonus.attrId}-${bonus.value}`} className="md-pill accent">
          <span>{resolveLocalizedText(bonus.name, locale)}</span>
          <span className="mono">{formatStatValue(bonus)}</span>
        </span>
      ))}
    </div>
  )
}

interface CharacterSectionProps {
  entry: CharacterEntry
}

export function CharacterSkillsTab({ entry }: CharacterSectionProps) {
  const { locale, t } = useI18n()
  const skills = entry.skills ?? []
  if (skills.length === 0) return <p className="muted">{t.detail.noExtraData}</p>

  const skillRoleMap = t.skillRoles as Record<string, string>

  return (
    <div className="stack">
      {skills.map((skill) => {
        const roleLabel = skillRoleMap[skill.role] ?? skill.role
        const description = skill.description
          ? stripUnityRichText(resolveLocalizedText(skill.description, locale))
          : ''
        const levelsWithData = (skill.levels ?? []).filter(
          (lv) => (lv.values && lv.values.length > 0) || lv.goldCost || (lv.items && lv.items.length > 0),
        )

        return (
          <div key={skill.id} className="surface-sub stack-sm">
            <div className="row-between">
              <div className="row">
                {skill.iconUrl && (
                  <div className="thumb" style={{ width: 40, height: 40, padding: 4, background: '#18181b' }}>
                    <img src={skill.iconUrl} alt={resolveLocalizedText(skill.name, locale)} loading="lazy" style={{ objectFit: 'contain' }} />
                  </div>
                )}
                <h3 style={{ fontSize: 14 }}>{resolveLocalizedText(skill.name, locale)}</h3>
                <TagPill label={roleLabel} tone="accent" />
                {skill.element && <ElementBadge element={skill.element} />}
              </div>
              <div className="row muted" style={{ fontSize: 12 }}>
                {skill.cooldownMs !== undefined && skill.cooldownMs > 0 && (
                  <span>
                    {t.detail.cooldown}:{' '}
                    {formatMessage(t.detail.secondsUnit, { value: Number((skill.cooldownMs / 1000).toFixed(1)) })}
                  </span>
                )}
                {skill.spCost !== undefined && skill.spCost > 0 && (
                  <span>{t.detail.spCost}: {skill.spCost}</span>
                )}
                {skill.maxLevel !== undefined && (
                  <span>{t.detail.maxSkillLevel}: Lv.{skill.maxLevel}</span>
                )}
              </div>
            </div>

            {description && (
              <p className="muted pre-line" style={{ fontSize: 13 }}>{description}</p>
            )}

            {levelsWithData.length > 0 && (
              <details className="md-accordion">
                <summary>
                  <span>
                    {t.detail.skillScaling} (Lv.1–{levelsWithData[levelsWithData.length - 1]?.level})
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
                          <th>{t.detail.cost}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {levelsWithData.map((lv) => (
                          <tr key={lv.level}>
                            <td className="mono" style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>Lv.{lv.level}</td>
                            <td className="mono" style={{ fontSize: 12 }}>
                              {lv.values && lv.values.length > 0 ? lv.values.join(' / ') : '—'}
                            </td>
                            <td>
                              <ItemStackList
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
    return <p className="muted">{t.detail.noExtraData}</p>
  }

  return (
    <div className="stack-lg">
      {talentRanks.length > 0 && (
        <section className="stack-sm">
          <h3 style={{ fontSize: 15 }}>{t.detail.talentRankTitle}</h3>
          {talentRanks.map((tr) => (
            <div key={tr.rank} className="surface-sub stack">
              <div className="stack-sm">
                <div className="row">
                  <TagPill label={formatMessage(t.detail.talentRankTier, { rank: tr.rank })} tone="accent" />
                  {tr.levelLimit > 1 && (
                    <TagPill label={formatMessage(t.detail.requiredLevel, { level: tr.levelLimit })} />
                  )}
                  {tr.statBonuses && tr.statBonuses.length > 0 && <StatBonusPills bonuses={tr.statBonuses} />}
                </div>
                {tr.breakthroughCosts && tr.breakthroughCosts.length > 0 && (
                  <div className="row">
                    <span className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
                      {t.detail.talentBreakthroughCost}:
                    </span>
                    <ItemStackList items={tr.breakthroughCosts} />
                  </div>
                )}
              </div>

              <Divider />

              <div className="grid-2">
                {tr.nodes.map((node, idx) => {
                  const runeItem = ITEM_BY_ID.get(node.runeItemId)
                  const runeLabel = runeItem ? resolveLocalizedText(runeItem.name, locale) : node.runeItemId
                  return (
                    <div key={`${tr.rank}-${node.runeId}-${idx}`} className="surface stack-sm" style={{ padding: 12 }}>
                      <div className="row-between">
                        {runeItem ? (
                          <Link to={localePath(`items/${runeItem.slug}`)} className="md-pill">
                            {runeItem.iconUrl && (
                              <img src={runeItem.iconUrl} alt={runeLabel} loading="lazy" style={{ width: 18, height: 18, objectFit: 'contain' }} />
                            )}
                            <span>{runeLabel}</span>
                          </Link>
                        ) : (
                          <strong style={{ fontSize: 12 }}>{runeLabel}</strong>
                        )}
                        {node.skillLevelBonus !== undefined && (
                          <TagPill label={formatMessage(t.detail.skillLevelBonus, { bonus: node.skillLevelBonus })} tone="accent" />
                        )}
                      </div>
                      {node.statBonuses && node.statBonuses.length > 0 && <StatBonusPills bonuses={node.statBonuses} />}
                      {((node.particleCosts && node.particleCosts.length > 0) ||
                        (node.coinCost !== undefined && node.coinCost > 0)) && (
                        <ItemStackList
                          items={[
                            ...(node.particleCosts ?? []),
                            ...(node.coinCost !== undefined && node.coinCost > 0
                              ? [{ itemId: 'currency-2', amount: node.coinCost }]
                              : []),
                          ]}
                        />
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </section>
      )}

      {grades.length > 0 && (
        <section className="stack-sm">
          <h3 style={{ fontSize: 15 }}>{t.detail.resonanceTitle}</h3>
          {grades.map((grade) => (
            <div key={grade.grade} className="surface-sub stack-sm">
              <div className="row">
                <TagPill label={formatMessage(t.detail.resonanceTier, { tier: grade.grade })} tone="accent" />
                <h4 style={{ fontSize: 14 }}>{resolveLocalizedText(grade.title, locale)}</h4>
              </div>
              <p className="muted pre-line" style={{ fontSize: 13 }}>
                {stripUnityRichText(resolveLocalizedText(grade.description, locale))}
              </p>
              {grade.statBonuses && grade.statBonuses.length > 0 && <StatBonusPills bonuses={grade.statBonuses} />}
              {grade.quoteBody && (
                <blockquote className="quote-block">{resolveLocalizedText(grade.quoteBody, locale)}</blockquote>
              )}
            </div>
          ))}
        </section>
      )}

      {ascensions.length > 0 && (
        <section className="stack-sm">
          <h3 style={{ fontSize: 15 }}>{t.detail.ascensionTitle}</h3>
          <div className="table-wrap">
            <table className="md-table">
              <thead>
                <tr>
                  <th>{t.detail.ascensionTitle}</th>
                  <th>{t.detail.levelCap}</th>
                  <th>{t.detail.statBonuses}</th>
                  <th>{t.detail.cost}</th>
                </tr>
              </thead>
              <tbody>
                {ascensions.map((asc) => (
                  <tr key={asc.rank}>
                    <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {formatMessage(t.detail.ascensionRank, { rank: asc.rank })}
                    </td>
                    <td className="mono" style={{ whiteSpace: 'nowrap' }}>Lv.{asc.levelLimit}</td>
                    <td>
                      {asc.statBonuses && asc.statBonuses.length > 0 ? <StatBonusPills bonuses={asc.statBonuses} /> : '—'}
                    </td>
                    <td>
                      {(asc.coinCost !== undefined && asc.coinCost > 0) || (asc.items && asc.items.length > 0) ? (
                        <ItemStackList
                          items={[
                            ...(asc.coinCost !== undefined && asc.coinCost > 0
                              ? [{ itemId: 'currency-2', amount: asc.coinCost }]
                              : []),
                            ...(asc.items ?? []),
                          ]}
                        />
                      ) : (
                        '—'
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
    return <p className="muted">{t.detail.noExtraData}</p>
  }

  return (
    <div className="stack-lg">
      {builds.length > 0 && (
        <section className="stack">
          <h3 style={{ fontSize: 15 }}>{t.detail.recommendedEquipmentTab}</h3>
          {builds.map((build) => (
            <div key={build.caseId} className="surface-sub stack-sm">
              <div className="row-between">
                <h4 style={{ fontSize: 14 }}>{resolveLocalizedText(build.name, locale)}</h4>
                <TagPill
                  label={formatMessage(t.detail.recommendedStarSenseLevel, { level: build.recommendedLevel })}
                  tone="accent"
                />
              </div>
              <div className="grid-2">
                {build.equipmentIds.map((eqId) => {
                  const eq = EQUIPMENT_BY_ID.get(eqId)
                  if (!eq) return <div key={eqId} className="surface muted" style={{ padding: 10, fontSize: 12 }}>{eqId}</div>
                  const eqName = resolveLocalizedText(eq.name, locale)
                  return (
                    <Link key={eqId} to={localePath(`equipment/${eq.slug}`)} className="card-link row-nowrap" style={{ padding: 10 }}>
                      <div className="thumb" style={{ width: 44, height: 44, padding: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {eq.iconUrl ? (
                          <img src={eq.iconUrl} alt={eqName} loading="lazy" style={{ objectFit: 'contain' }} />
                        ) : (
                          <ModuleIcon module="equipment" size={20} />
                        )}
                      </div>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div className="truncate" style={{ fontSize: 13, fontWeight: 600 }}>{eqName}</div>
                        <div className="row" style={{ gap: 6, marginTop: 4 }}>
                          {eq.slot && <TagPill label={t.equipmentSlots[eq.slot]} />}
                          {eq.rarity !== undefined && <RarityBadge rarity={eq.rarity} />}
                        </div>
                        {eq.setName && (
                          <div className="muted truncate" style={{ fontSize: 11, marginTop: 4 }}>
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
        <section className="stack-sm">
          <h3 style={{ fontSize: 15 }}>{t.detail.recommendedSoulessences}</h3>
          <div className="grid-2">
            {soulessences.map((se) => {
              const linked = SOULESSENCE_BY_ID.get(se.id)
              const iconUrl = linked?.iconUrl ?? se.iconUrl
              const label = resolveLocalizedText(linked?.name ?? se.name, locale)
              const inner = (
                <div className="row-between">
                  <div className="row-nowrap" style={{ minWidth: 0 }}>
                    {iconUrl ? (
                      <div className="thumb" style={{ width: 36, height: 36 }}>
                        <img src={iconUrl} alt={label} loading="lazy" style={{ objectFit: 'cover' }} />
                      </div>
                    ) : (
                      <Sparkles size={16} />
                    )}
                    <span className="truncate" style={{ fontSize: 13, fontWeight: 600 }}>{label}</span>
                  </div>
                  <div className="row" style={{ gap: 6 }}>
                    {se.isPrimary && <TagPill label={t.detail.primaryRecommendation} tone="accent" />}
                    {se.rarity !== undefined && <RarityBadge rarity={se.rarity} />}
                  </div>
                </div>
              )
              return linked ? (
                <Link key={se.id} to={localePath(`soulessences/${linked.slug}`)} className="card-link" style={{ padding: 10 }}>
                  {inner}
                </Link>
              ) : (
                <div key={se.id} className="surface-sub" style={{ padding: 10 }}>{inner}</div>
              )
            })}
          </div>
        </section>
      )}

      {kiboIds.length > 0 && (
        <section className="stack-sm">
          <h3 style={{ fontSize: 15 }}>{t.detail.recommendedKibo}</h3>
          <div className="grid-2">
            {kiboIds.map((kiboId) => {
              const kibo = KIBO_BY_ID.get(kiboId)
              if (!kibo) return <div key={kiboId} className="surface-sub mono muted" style={{ fontSize: 12 }}>{kiboId}</div>
              const kiboName = resolveLocalizedText(kibo.name, locale)
              const codexLabel =
                kibo.codexNumber !== undefined
                  ? `#${String(kibo.codexNumber).padStart(3, '0')}${kibo.codexSuffix ?? ''}`
                  : undefined
              return (
                <Link key={kiboId} to={localePath(`kibo/${kibo.slug}`)} className="card-link row-nowrap" style={{ padding: 10 }}>
                  <div className="thumb" style={{ width: 44, height: 44, padding: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {kibo.iconUrl ? (
                      <img src={kibo.iconUrl} alt={kiboName} loading="lazy" style={{ objectFit: 'contain' }} />
                    ) : (
                      <ModuleIcon module="kibo" size={20} />
                    )}
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="row" style={{ gap: 6 }}>
                      {codexLabel && <span className="mono muted" style={{ fontSize: 11 }}>{codexLabel}</span>}
                      <strong className="truncate" style={{ fontSize: 13 }}>{kiboName}</strong>
                    </div>
                    {kibo.elements && kibo.elements.length > 0 && (
                      <div className="row" style={{ gap: 4, marginTop: 4 }}>
                        {kibo.elements.map((el) => <ElementBadge key={el} element={el} />)}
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

  if (!profile && stories.length === 0 && plots.length === 0 && voiceLines.length === 0 && favorability.length === 0) {
    return <p className="muted">{t.detail.noExtraData}</p>
  }

  return (
    <div className="stack-lg">
      {profile && (
        <section className="surface-sub stack">
          <div className="grid-2" style={{ fontSize: 13 }}>
            {profile.birthday && (
              <div>
                <div className="muted" style={{ fontSize: 12 }}>{t.detail.birthday}</div>
                <strong>{resolveLocalizedText(profile.birthday, locale)}</strong>
              </div>
            )}
            {profile.race && (
              <div>
                <div className="muted" style={{ fontSize: 12 }}>{t.detail.race}</div>
                <strong>{resolveLocalizedText(profile.race, locale)}</strong>
              </div>
            )}
          </div>
          {profile.cv && (
            <div className="stack-sm" style={{ gap: 6 }}>
              <div className="muted" style={{ fontSize: 12 }}>{t.detail.voiceActors}</div>
              <div className="row" style={{ gap: 6 }}>
                {profile.cv.zh && <TagPill label={`CN: ${profile.cv.zh}`} />}
                {profile.cv.ja && <TagPill label={`JP: ${profile.cv.ja}`} />}
                {profile.cv.en && <TagPill label={`EN: ${profile.cv.en}`} />}
                {profile.cv.kr && <TagPill label={`KR: ${profile.cv.kr}`} />}
              </div>
            </div>
          )}
          {profile.introduction && (
            <>
              <Divider />
              <div className="stack-sm" style={{ gap: 4 }}>
                <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.characterIntro}</div>
                <p className="muted pre-line" style={{ fontSize: 13 }}>
                  {resolveLocalizedText(profile.introduction, locale)}
                </p>
              </div>
            </>
          )}
        </section>
      )}

      {favoriteGiftIds.length > 0 && (
        <section className="stack-sm">
          <h3 style={{ fontSize: 15 }}>{t.detail.favoriteGifts}</h3>
          <div className="row">
            {favoriteGiftIds.map((giftId) => {
              const gift = ITEM_BY_ID.get(giftId)
              if (!gift) return null
              const giftName = resolveLocalizedText(gift.name, locale)
              return (
                <Link key={giftId} to={localePath(`items/${gift.slug}`)} className="md-pill">
                  {gift.iconUrl && <img src={gift.iconUrl} alt={giftName} loading="lazy" style={{ width: 18, height: 18, objectFit: 'contain' }} />}
                  <span>{giftName}</span>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {favorability.length > 0 && (
        <section className="stack-sm">
          <h3 style={{ fontSize: 15 }}>{t.detail.favorabilityTitle}</h3>
          <div className="table-wrap">
            <table className="md-table">
              <thead>
                <tr>
                  <th>{t.detail.level}</th>
                  <th>{t.detail.statBonuses}</th>
                  <th>{t.detail.rewards}</th>
                </tr>
              </thead>
              <tbody>
                {favorability.map((fav) => (
                  <tr key={fav.level}>
                    <td className="mono" style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {formatMessage(t.detail.favorabilityLevel, { level: fav.level })}
                    </td>
                    <td>
                      <div className="stack-sm" style={{ gap: 4 }}>
                        {fav.statBonuses && fav.statBonuses.length > 0 && <StatBonusPills bonuses={fav.statBonuses} />}
                        {fav.info && <div className="muted" style={{ fontSize: 12 }}>{resolveLocalizedText(fav.info, locale)}</div>}
                      </div>
                    </td>
                    <td>
                      {fav.rewards && fav.rewards.length > 0 ? <ItemStackList items={fav.rewards} /> : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {plots.length > 0 && (
        <section className="stack-sm">
          <h3 style={{ fontSize: 15 }}>{t.detail.plotsTitle}</h3>
          {plots.map((plot) => (
            <div key={plot.id} className="surface-sub stack-sm">
              <div className="row">
                {plot.code && <TagPill label={plot.code} tone="accent" />}
                <strong style={{ fontSize: 13 }}>{resolveLocalizedText(plot.title, locale)}</strong>
              </div>
              <p className="muted pre-line" style={{ fontSize: 13 }}>{resolveLocalizedText(plot.text, locale)}</p>
            </div>
          ))}
        </section>
      )}

      {stories.length > 0 && (
        <section className="stack-sm">
          <h3 style={{ fontSize: 15 }}>{t.detail.storiesTitle}</h3>
          {stories.map((story) => (
            <details key={story.id} className="md-accordion">
              <summary>
                <div className="row">
                  <span>{resolveLocalizedText(story.title, locale)}</span>
                  {story.unlockCondition && <TagPill label={resolveLocalizedText(story.unlockCondition, locale)} />}
                </div>
                <ChevronDown size={16} />
              </summary>
              <div className="md-accordion-body muted pre-line" style={{ fontSize: 13 }}>
                {resolveLocalizedText(story.text, locale)}
              </div>
            </details>
          ))}
        </section>
      )}

      {voiceLines.length > 0 && (
        <section className="stack-sm">
          <h3 style={{ fontSize: 15 }}>{t.detail.voiceLinesTitle}</h3>
          {voiceLines.map((voice) => (
            <div key={voice.id} className="surface-sub stack-sm" style={{ gap: 6 }}>
              <div className="row">
                <strong style={{ fontSize: 13 }}>{resolveLocalizedText(voice.title, locale)}</strong>
                {voice.unlockCondition && <TagPill label={resolveLocalizedText(voice.unlockCondition, locale)} />}
              </div>
              <p className="muted pre-line" style={{ fontSize: 13 }}>{resolveLocalizedText(voice.text, locale)}</p>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}

export function CharacterOutfitsTab({ entry }: CharacterSectionProps) {
  const { locale, t } = useI18n()
  const outfits = entry.outfits ?? []
  const [selectedIdx, setSelectedIdx] = useState(0)

  if (outfits.length === 0) return <p className="muted">{t.detail.noExtraData}</p>

  const active = outfits[selectedIdx] ?? outfits[0]
  const activeName = active.name ? resolveLocalizedText(active.name, locale) : t.detail.defaultOutfit
  const activeSplash = active.splashUrl ?? entry.splashUrl ?? active.iconUrl

  return (
    <div className="stack">
      {outfits.length > 1 && (
        <ButtonGroup
          variant="outlined"
          size="xs"
          selection="single"
          required
          value={String(selectedIdx)}
          onChange={(e) => {
            if (typeof e.detail.value === 'string') setSelectedIdx(Number(e.detail.value))
          }}
        >
          {outfits.map((outfit, idx) => (
            <ButtonGroupItem
              key={outfit.clothingId}
              value={String(idx)}
              label={outfit.name ? resolveLocalizedText(outfit.name, locale) : t.detail.defaultOutfit}
            />
          ))}
        </ButtonGroup>
      )}

      <div className="surface" style={{ padding: 0, overflow: 'hidden' }}>
        {activeSplash && (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 16, background: 'var(--mtrl-sys-color-surface-container)' }}>
            <img src={activeSplash} alt={activeName} loading="lazy" style={{ maxHeight: 440, maxWidth: '100%', objectFit: 'contain' }} />
          </div>
        )}
        <div className="stack-sm" style={{ padding: 16 }}>
          <div className="row">
            <h3 style={{ fontSize: 15 }}>{activeName}</h3>
            {active.rarity !== undefined && <RarityBadge rarity={active.rarity} />}
          </div>
          {active.description && (
            <p className="muted pre-line" style={{ fontSize: 13 }}>{resolveLocalizedText(active.description, locale)}</p>
          )}
          {active.gachaQuote && (
            <blockquote className="quote-block">
              <strong className="primary-text" style={{ display: 'block', fontStyle: 'normal', marginBottom: 2 }}>
                {t.detail.gachaQuote}
              </strong>
              “{resolveLocalizedText(active.gachaQuote, locale)}”
            </blockquote>
          )}
        </div>
      </div>
    </div>
  )
}
