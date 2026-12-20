import { Divider } from 'material/react'
import { useI18n } from '@/contexts/I18nContext'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import { stripUnityRichText } from '@/components/wiki/detailTextUtils'
import { ItemPill, ItemStackList, TagPill } from '@/components/wiki/WikiBadges'
import { ITEM_BY_ID } from '@/data/indexes'
import { StatBonusPills, type CharacterSectionProps } from './shared'

export function CharacterProgressionTab({ entry }: CharacterSectionProps) {
  const { locale, t } = useI18n()
  const grades = entry.grades ?? []
  const ascensions = entry.ascensions ?? []
  const talentRanks = entry.talentRanks ?? []
  const skills = entry.skills ?? []

  if (grades.length === 0 && ascensions.length === 0 && talentRanks.length === 0) {
    return <p className="muted">{t.detail.noExtraData}</p>
  }

  const talentSlotLabels = t.talentSkillSlots as Record<number, string>
  const skillByTalentSlot = new Map<number, (typeof skills)[number]>()
  for (const sk of skills) {
    if (sk.slot === 1) skillByTalentSlot.set(0, sk)
    else if (sk.slot === 3) skillByTalentSlot.set(1, sk)
    else if (sk.slot === 4) skillByTalentSlot.set(2, sk)
    else if (sk.slot === 201 || sk.slot === 203) skillByTalentSlot.set(3, sk)
  }

  function formatTalentSkillBonus(skillSlot: number | undefined, bonus: number): string {
    if (skillSlot === undefined) {
      return formatMessage(t.detail.skillLevelBonus, { bonus })
    }
    const typeLabel = talentSlotLabels[skillSlot]
    const matchedSkill = skillByTalentSlot.get(skillSlot)
    const skillName = matchedSkill ? resolveLocalizedText(matchedSkill.name, locale) : ''
    const target = typeLabel && skillName
      ? `${typeLabel} · ${skillName}`
      : skillName || typeLabel
    if (!target) {
      return formatMessage(t.detail.skillLevelBonus, { bonus })
    }
    return formatMessage(t.detail.skillLevelBonusNamed, { skill: target, bonus })
  }

  return (
    <div className="stack-lg">
      {talentRanks.length > 0 && (
        <section className="stack-sm">
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.talentRankTitle}</h3>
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
                          <ItemPill item={runeItem} />
                        ) : (
                          <strong style={{ fontSize: 12 }}>{runeLabel}</strong>
                        )}
                        {node.skillLevelBonus !== undefined && (
                          <TagPill label={formatTalentSkillBonus(node.skillSlot, node.skillLevelBonus)} tone="accent" />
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
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.resonanceTitle}</h3>
          {grades.map((grade) => (
            <div key={grade.grade} className="surface-sub stack-sm">
              <div className="row">
                <TagPill label={formatMessage(t.detail.resonanceTier, { tier: grade.grade })} tone="accent" />
                <h4 style={{ fontSize: 14 }}>{resolveLocalizedText(grade.title, locale)}</h4>
              </div>
              <p className="muted pre-line" style={{ fontSize: 14, lineHeight: '20px' }}>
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
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.ascensionTitle}</h3>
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
