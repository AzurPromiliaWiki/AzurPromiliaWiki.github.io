import { Divider } from 'material/react'
import { DataTable } from '@/components/wiki/DataTable'
import { EntityLink } from '@/components/wiki/EntityLink'
import { SectionCard } from '@/components/wiki/SectionCard'
import { InlineEmpty } from '@/components/wiki/StatePanel'
import { ItemStackList, TagPill } from '@/components/wiki/WikiBadges'
import { FieldGroup, WikiSection } from '@/components/wiki/WikiSection'
import { useI18n } from '@/contexts/I18nContext'
import { ITEM_BY_ID } from '@/data/indexes'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import { StatBonusPills, type CharacterSectionProps } from './shared'

export function CharacterAscensionTab({ entry }: CharacterSectionProps) {
  const { locale, t } = useI18n()
  const ascensions = entry.ascensions ?? []
  const talentRanks = entry.talentRanks ?? []
  const skills = entry.skills ?? []

  if (ascensions.length === 0 && talentRanks.length === 0) {
    return <InlineEmpty />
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
    const target =
      typeLabel && skillName ? `${typeLabel} · ${skillName}` : skillName || typeLabel
    if (!target) {
      return formatMessage(t.detail.skillLevelBonus, { bonus })
    }
    return formatMessage(t.detail.skillLevelBonusNamed, { skill: target, bonus })
  }

  return (
    <div className="stack-lg">
      {talentRanks.length > 0 && (
        <WikiSection title={t.detail.talentRankTitle}>
          <div className="stack">
            {talentRanks.map((tr) => (
              <SectionCard
                key={tr.rank}
                badges={
                  <>
                    <TagPill
                      label={formatMessage(t.detail.talentRankTier, { rank: tr.rank })}
                      tone="accent"
                    />
                    {tr.levelLimit > 1 && (
                      <TagPill label={formatMessage(t.detail.requiredLevel, { level: tr.levelLimit })} />
                    )}
                    {tr.statBonuses && tr.statBonuses.length > 0 && (
                      <StatBonusPills bonuses={tr.statBonuses} />
                    )}
                  </>
                }
              >
                {tr.breakthroughCosts && tr.breakthroughCosts.length > 0 && (
                  <FieldGroup label={t.detail.talentBreakthroughCost} layout="inline">
                    <ItemStackList items={tr.breakthroughCosts} />
                  </FieldGroup>
                )}

                <Divider />

                <div className="grid-2">
                  {tr.nodes.map((node, idx) => {
                    const runeItem = ITEM_BY_ID.get(node.runeItemId)
                    const runeLabel = runeItem
                      ? resolveLocalizedText(runeItem.name, locale)
                      : node.runeItemId
                    return (
                      <SectionCard key={`${tr.rank}-${node.runeId}-${idx}`} sub>
                        <div className="row-between">
                          {runeItem ? (
                            <EntityLink kind="item" id={node.runeItemId} />
                          ) : (
                            <strong className="t-label-md">{runeLabel}</strong>
                          )}
                          {node.skillLevelBonus !== undefined && (
                            <TagPill
                              label={formatTalentSkillBonus(node.skillSlot, node.skillLevelBonus)}
                              tone="accent"
                            />
                          )}
                        </div>
                        {node.statBonuses && node.statBonuses.length > 0 && (
                          <StatBonusPills bonuses={node.statBonuses} />
                        )}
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
                      </SectionCard>
                    )
                  })}
                </div>
              </SectionCard>
            ))}
          </div>
        </WikiSection>
      )}

      {ascensions.length > 0 && (
        <WikiSection title={t.detail.ascensionTitle}>
          <DataTable>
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
                  <td style={{ fontWeight: 500, whiteSpace: 'nowrap' }}>
                    {formatMessage(t.detail.ascensionRank, { rank: asc.rank })}
                  </td>
                  <td className="mono num" style={{ whiteSpace: 'nowrap' }}>
                    Lv.{asc.levelLimit}
                  </td>
                  <td>
                    {asc.statBonuses && asc.statBonuses.length > 0 ? (
                      <StatBonusPills bonuses={asc.statBonuses} />
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>
                    {(asc.coinCost !== undefined && asc.coinCost > 0) ||
                    (asc.items && asc.items.length > 0) ? (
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
          </DataTable>
        </WikiSection>
      )}
    </div>
  )
}
