import { ChevronRight } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { StatBonusPills } from '@/components/wiki/character-detail/shared'
import { EntityLink } from '@/components/wiki/EntityLink'
import { SectionCard } from '@/components/wiki/SectionCard'
import { InlineEmpty } from '@/components/wiki/StatePanel'
import { ElementBadge, ItemStackList, TagPill } from '@/components/wiki/WikiBadges'
import { FieldGroup, WikiSection } from '@/components/wiki/WikiSection'
import { useI18n } from '@/contexts/I18nContext'
import { CHARACTER_BY_ID, ITEM_BY_ID, SOULESSENCE_BY_ID } from '@/data/indexes'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { DungeonCategoryKey, DungeonEntry, DungeonStage, ItemEntry } from '@/types/wiki'
import { resolveObtainWayRoute } from './obtainWayLinks'
import {
  DROP_SOURCES_BY_REF,
  getDropSourceKindLabel,
  GIFT_BAG_SOURCES_BY_ITEM,
  ITEM_USAGES_BY_ID,
} from './reverseIndexes'
import { DungeonDropList, ItemUsageSourcesBlock } from './SourceBlocks'

interface DungeonStagesSectionProps {
  entry: DungeonEntry
}

export function DungeonStagesSection({ entry }: DungeonStagesSectionProps) {
  const { locale, t } = useI18n()
  const { hash } = useLocation()
  const targetStageId = hash.startsWith('#stage-') ? hash.slice('#stage-'.length) : undefined

  useEffect(() => {
    if (!targetStageId) return
    const el = document.getElementById(`stage-${targetStageId}`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [targetStageId, entry.id])

  if (entry.stages.length === 0) return <InlineEmpty />

  const showEquipmentRecommendedChars =
    entry.category === 'equipmentDomain' || entry.category === 'crisisCrusade'
  const orderedStages = [...entry.stages].reverse()
  const hasSurprise = orderedStages.some((s) => s.isSurprise)
  const hasMixed = hasSurprise && orderedStages.some((s) => !s.isSurprise)
  const renderStageCard = (stage: DungeonStage) => {
    const isTargeted = targetStageId === stage.id
    const stageName = stage.name ? resolveLocalizedText(stage.name, locale) : undefined
    const targetText = stage.target ? resolveLocalizedText(stage.target, locale) : undefined
    const descText = stage.description ? resolveLocalizedText(stage.description, locale) : undefined
    const npcText = stage.entrustNpc ? resolveLocalizedText(stage.entrustNpc, locale) : undefined
    const unlockLabel = stage.unlockText ? resolveLocalizedText(stage.unlockText, locale) : undefined
    const headerLabel = stage.code
      ? stageName
        ? `${stage.code} · ${stageName}`
        : `${resolveLocalizedText(entry.name, locale)} ${stage.code}`
      : (stageName ?? resolveLocalizedText(entry.name, locale))
    const hasStarRewards = Boolean(stage.starRewards?.some((rewards) => rewards.length > 0))
    const starCount = Math.max(
      stage.challengeDescriptions?.length ?? 0,
      stage.starRewards?.length ?? 0,
    )

    return (
      <SectionCard
        key={stage.id}
        id={`stage-${stage.id}`}
        title={headerLabel ?? undefined}
        highlighted={isTargeted}
        badges={
          <>
            {stage.isSurprise && <TagPill label={t.detail.surpriseStage} tone="accent" />}
            {stage.tags?.map((tag, idx) => (
              <TagPill key={`${stage.id}-tag-${idx}`} label={resolveLocalizedText(tag, locale)} />
            ))}
            {stage.mountAvailable && <TagPill label={t.detail.mountAvailable} />}
            {stage.recommendedElements?.map((el) => <ElementBadge key={el} element={el} />)}
          </>
        }
        actions={
          <>
            {unlockLabel && <TagPill label={`${t.detail.unlockRequirement}: ${unlockLabel}`} />}
            {stage.recommendedLevel !== undefined && (
              <span className="mono num t-label-md">Lv.{stage.recommendedLevel}</span>
            )}
            {stage.monsterLevel !== undefined && stage.monsterLevel !== stage.recommendedLevel && (
              <TagPill label={`${t.detail.monsterLevel} Lv.${stage.monsterLevel}`} />
            )}
            {stage.staminaCost && <ItemStackList items={[stage.staminaCost]} />}
          </>
        }
      >
        {(npcText || targetText || stage.contributionValue !== undefined) && (
          <div className="row muted t-body-sm" style={{ gap: 12 }}>
            {npcText && (
              <span>
                {t.detail.entrustNpc}: <strong>{npcText}</strong>
              </span>
            )}
            {targetText && (
              <span>
                {t.detail.objective}: {targetText}
              </span>
            )}
            {stage.contributionValue !== undefined && (
              <span className="mono num">
                {t.detail.contributionValue}: {stage.contributionValue}
              </span>
            )}
          </div>
        )}

        {descText && <p className="muted t-body-md pre-line">{descText}</p>}

        {stage.timeScores && stage.timeScores.length > 0 && (
          <FieldGroup label={t.detail.timeBonus} layout="inline">
            {stage.timeScores.map((ts) => (
              <span key={ts.seconds} className="md-pill mono num t-label-sm">
                ≤{ts.seconds}s · {ts.percent}%
              </span>
            ))}
          </FieldGroup>
        )}

        {stage.buffs && stage.buffs.length > 0 && (
          <FieldGroup label={t.detail.stageBuffs}>
            {stage.buffs.map((buff) => (
              <SectionCard key={buff.id} sub compact>
                <div className="t-body-sm">
                  <strong>{resolveLocalizedText(buff.name, locale)}</strong>
                  {buff.description && (
                    <span className="muted"> — {resolveLocalizedText(buff.description, locale)}</span>
                  )}
                </div>
              </SectionCard>
            ))}
          </FieldGroup>
        )}

        {stage.enemies && stage.enemies.length > 0 && (
          <FieldGroup label={t.detail.dungeonEnemies}>
            <div className="row" style={{ gap: 6 }}>
              {stage.enemies.map((enemy) => {
                const enemyName = resolveLocalizedText(enemy.name, locale)
                return (
                  <span
                    key={enemy.enemyId}
                    className="md-pill"
                    style={{ paddingLeft: enemy.iconUrl ? 4 : undefined }}
                  >
                    {enemy.iconUrl && (
                      <img
                        src={enemy.iconUrl}
                        alt={enemyName ?? ''}
                        loading="lazy"
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: 6,
                          objectFit: 'cover',
                          flexShrink: 0,
                        }}
                      />
                    )}
                    <span>{enemyName}</span>
                    <span className="mono num muted">×{enemy.count}</span>
                  </span>
                )
              })}
            </div>
          </FieldGroup>
        )}

        {stage.subStages && stage.subStages.length > 0 && (
          <div className="stack-sm">
            {stage.subStages.map((sub, idx) => (
              <SectionCard key={`${stage.id}-sub-${sub.dungeonId}`} sub compact>
                <div className="row" style={{ gap: 6 }}>
                  <span className="t-label-md">
                    {formatMessage(t.detail.teamLabel, { index: idx + 1 })}
                  </span>
                  {sub.monsterLevel !== undefined && (
                    <span className="mono num muted t-label-sm">Lv.{sub.monsterLevel}</span>
                  )}
                  {sub.recommendedElement && <ElementBadge element={sub.recommendedElement} />}
                  {sub.enemies?.map((enemy) => {
                    const enemyName = resolveLocalizedText(enemy.name, locale)
                    return (
                      <span
                        key={enemy.enemyId}
                        className="md-pill"
                        style={{ paddingLeft: enemy.iconUrl ? 4 : undefined }}
                      >
                        {enemy.iconUrl && (
                          <img
                            src={enemy.iconUrl}
                            alt={enemyName ?? ''}
                            loading="lazy"
                            style={{
                              width: 22,
                              height: 22,
                              borderRadius: 6,
                              objectFit: 'cover',
                              flexShrink: 0,
                            }}
                          />
                        )}
                        <span>{enemyName}</span>
                        <span className="mono num muted">×{enemy.count}</span>
                      </span>
                    )
                  })}
                </div>
              </SectionCard>
            ))}
          </div>
        )}

        {starCount > 0 && (
          <FieldGroup
            label={
              hasStarRewards ? t.detail.starObjectivesAndRewards : t.detail.challengeObjectives
            }
          >
            <div className="stack-sm">
              {Array.from({ length: starCount }, (_, idx) => {
                const challenge = stage.challengeDescriptions?.[idx]
                const rewards = stage.starRewards?.[idx]
                return (
                  <SectionCard key={`${stage.id}-star-${idx + 1}`} sub compact>
                    <div className="row-between">
                      <div className="row" style={{ gap: 8 }}>
                        <span
                          className="mono num t-label-md"
                          style={{ color: 'var(--mtrl-sys-color-warning)' }}
                        >
                          {formatMessage(t.detail.starsUnit, { count: idx + 1 })}
                        </span>
                        {challenge && (
                          <span className="t-body-sm">
                            {resolveLocalizedText(challenge, locale)}
                          </span>
                        )}
                      </div>
                      {rewards && rewards.length > 0 && <DungeonDropList drops={rewards} />}
                    </div>
                  </SectionCard>
                )
              })}
            </div>
          </FieldGroup>
        )}

        {stage.drops.length > 0 && (
          <FieldGroup label={t.detail.clearDrops}>
            <DungeonDropList
              drops={stage.drops}
              showRecommendedCharacters={showEquipmentRecommendedChars}
            />
          </FieldGroup>
        )}

        {stage.firstClearDrops && stage.firstClearDrops.length > 0 && (
          <FieldGroup label={t.detail.firstClearDrops}>
            <DungeonDropList
              drops={stage.firstClearDrops}
              showRecommendedCharacters={showEquipmentRecommendedChars}
            />
          </FieldGroup>
        )}

        {stage.extraDrops && stage.extraDrops.length > 0 && (
          <FieldGroup
            label={
              stage.extraDropLimit
                ? formatMessage(t.detail.extraDropsWithLimit, { count: stage.extraDropLimit })
                : t.detail.extraDrops
            }
          >
            <DungeonDropList
              drops={stage.extraDrops}
              showRecommendedCharacters={showEquipmentRecommendedChars}
            />
          </FieldGroup>
        )}
      </SectionCard>
    )
  }

  const extrasBlock =
    entry.schedules?.length || entry.milestoneRewards?.length ? (
      <div className="stack-lg">
        {entry.schedules && entry.schedules.length > 0 && (
          <WikiSection title={t.detail.scheduleWindow}>
            <div className="stack">
              {entry.schedules.map((sc) => (
                <SectionCard
                  key={sc.id}
                  title={`${sc.startTime} ~ ${sc.endTime}`}
                >
                  {sc.buff && (
                    <p className="t-body-md">
                      <strong>{resolveLocalizedText(sc.buff.name, locale)}</strong>
                      {sc.buff.description && (
                        <span className="muted">
                          {' '}
                          — {resolveLocalizedText(sc.buff.description, locale)}
                        </span>
                      )}
                    </p>
                  )}
                </SectionCard>
              ))}
            </div>
          </WikiSection>
        )}

        {entry.milestoneRewards && entry.milestoneRewards.length > 0 && (
          <WikiSection title={t.detail.milestoneRewards}>
            <SectionCard>
              <div className="row" style={{ gap: 8 }}>
                {entry.milestoneRewards.map((ms) => (
                  <SectionCard key={ms.stars} sub compact>
                    <div className="row" style={{ gap: 6 }}>
                      <span
                        className="mono num t-label-md"
                        style={{ color: 'var(--mtrl-sys-color-warning)' }}
                      >
                        {formatMessage(t.detail.starsUnit, { count: ms.stars })}
                      </span>
                      <DungeonDropList drops={ms.drops} />
                    </div>
                  </SectionCard>
                ))}
              </div>
            </SectionCard>
          </WikiSection>
        )}
      </div>
    ) : null

  if (hasMixed) {
    const regular = orderedStages.filter((s) => !s.isSurprise)
    const surprise = orderedStages.filter((s) => s.isSurprise)
    const groups = [
      { key: 'regular', label: t.detail.regularStages, items: regular },
      { key: 'surprise', label: t.detail.surpriseStages, items: surprise },
    ].filter((g) => g.items.length > 0)

    return (
      <div className="stack-lg">
        {extrasBlock}
        {groups.map((group) => (
          <WikiSection key={group.key} title={group.label}>
            <div className="stack">{group.items.map(renderStageCard)}</div>
          </WikiSection>
        ))}
      </div>
    )
  }

  return (
    <div className="stack-lg">
      {extrasBlock}
      <div className="stack">{orderedStages.map(renderStageCard)}</div>
    </div>
  )
}

const REDUNDANT_COMPOSE_LINES = new Set([
  '星赐合成',
  '星賜合成',
  '星祝の合成',
  '[AI]Star Blessing Synthesis',
])

const REDUNDANT_GIFT_BAG_LINES = new Set([
  '开启星赐礼盒',
  '開啟星賜禮盒',
  '星祝ボックスを開ける',
  '[AI]Open Pack',
])

const ITEM_DROP_CATEGORY_ORDER: Record<DungeonCategoryKey, number> = {
  mainCommission: 0,
  bossChallenge: 1,
  weeklyBoss: 2,
  basicMaterial: 3,
  equipmentDomain: 4,
  crisisCrusade: 5,
  abyss: 6,
  training: 7,
  repeatEvent: 8,
}

export function hasItemSources(entry: ItemEntry): boolean {
  if ((DROP_SOURCES_BY_REF.get(entry.id)?.length ?? 0) > 0) return true
  if ((GIFT_BAG_SOURCES_BY_ITEM.get(entry.id)?.length ?? 0) > 0) return true
  if (entry.obtainWay && Object.values(entry.obtainWay).some((v) => v && v.trim())) return true
  return Boolean(entry.starGift?.compose)
}

export function hasItemUsages(entry: ItemEntry): boolean {
  if ((ITEM_USAGES_BY_ID.get(entry.id)?.length ?? 0) > 0) return true
  return Boolean(entry.starGift)
}

export function hasItemLore(entry: ItemEntry): boolean {
  if (entry.specialDesc && Object.values(entry.specialDesc).some((v) => v && v.trim())) return true
  return Boolean(entry.giftBagRewards && entry.giftBagRewards.length > 0)
}

interface ItemSectionProps {
  entry: ItemEntry
}

export function ItemSourcesSection({ entry }: ItemSectionProps) {
  const { locale, t, localePath } = useI18n()
  const dropSources = DROP_SOURCES_BY_REF.get(entry.id) ?? []
  const giftBagSources = GIFT_BAG_SOURCES_BY_ITEM.get(entry.id) ?? []
  const compose = entry.starGift?.compose

  const groupedDrops = (() => {
    const groups: Array<{ category: DungeonCategoryKey; items: typeof dropSources }> = []
    const sorted = [...dropSources].sort(
      (a, b) =>
        (ITEM_DROP_CATEGORY_ORDER[a.dungeon.category] ?? 99) -
          (ITEM_DROP_CATEGORY_ORDER[b.dungeon.category] ?? 99) ||
        a.dungeon.id.localeCompare(b.dungeon.id),
    )
    for (const src of sorted) {
      const existing = groups.find((g) => g.category === src.dungeon.category)
      if (existing) {
        existing.items.push(src)
      } else {
        groups.push({ category: src.dungeon.category, items: [src] })
      }
    }
    return groups
  })()

  const dropDungeonSlugs = new Set(dropSources.map((s) => s.dungeon.slug))
  const otherObtainEntries = (() => {
    if (!entry.obtainWay) return []
    const lines = (resolveLocalizedText(entry.obtainWay, locale) ?? '').split('\n')
    const result: Array<{ key: string; text: string; route?: string }> = []
    for (let idx = 0; idx < lines.length; idx++) {
      const text = lines[idx].trim()
      if (!text) continue
      if (compose && REDUNDANT_COMPOSE_LINES.has(text)) continue
      if (giftBagSources.length > 0 && REDUNDANT_GIFT_BAG_LINES.has(text)) continue
      const route = resolveObtainWayRoute(text, locale)
      if (route) {
        const slug = route.split('#')[0].replace(/^dungeons\//, '')
        if (dropDungeonSlugs.has(slug)) continue
      }
      result.push({ key: `${idx}-${text}`, text, route })
    }
    return result
  })()

  if (!compose && groupedDrops.length === 0 && giftBagSources.length === 0 && otherObtainEntries.length === 0) {
    return <InlineEmpty />
  }

  return (
    <div className="stack-lg">
      {compose && (
        <WikiSection title={t.detail.itemStarGiftCompose}>
          <SectionCard>
            <div className="stack">
              <FieldGroup label={t.detail.itemStarGiftComposeMaterials} layout="inline">
                <ItemStackList items={compose.materials} />
              </FieldGroup>
              <FieldGroup label={t.detail.itemStarGiftComposeUnlock} layout="inline">
                {compose.unlock ? (
                  <EntityLink
                    kind="dungeon"
                    id={compose.unlock.dungeonId}
                    label={[
                      compose.unlock.code,
                      compose.unlock.name
                        ? resolveLocalizedText(compose.unlock.name, locale)
                        : undefined,
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  />
                ) : (
                  <TagPill label={t.detail.itemStarGiftComposeNoCondition} />
                )}
              </FieldGroup>
            </div>
          </SectionCard>
        </WikiSection>
      )}

      {groupedDrops.length > 0 && (
        <WikiSection title={t.detail.itemDropSourcesTitle}>
          <SectionCard>
            <div className="stack">
              {groupedDrops.map((group) => (
                <FieldGroup
                  key={group.category}
                  label={`${t.dungeonCategories[group.category]} (${group.items.length})`}
                >
                  <div className="row" style={{ gap: 6 }}>
                    {group.items.map(({ dungeon, stageCodes, kinds }) => {
                      const codes = stageCodes.length > 0 ? ` (${stageCodes.join(' / ')})` : ''
                      const kindText = kinds.map((kind) => getDropSourceKindLabel(kind, t)).join(' / ')
                      return (
                        <EntityLink
                          key={dungeon.id}
                          kind="dungeon"
                          id={dungeon.id}
                          suffix={`${kindText}${codes}`}
                        />
                      )
                    })}
                  </div>
                </FieldGroup>
              ))}
            </div>
          </SectionCard>
        </WikiSection>
      )}

      {giftBagSources.length > 0 && (
        <WikiSection title={t.detail.itemGiftBagSources}>
          <SectionCard>
            <div className="row" style={{ gap: 6 }}>
              {giftBagSources.map((bag) => (
                <EntityLink key={bag.id} kind="item" id={bag.id} />
              ))}
            </div>
          </SectionCard>
        </WikiSection>
      )}

      {otherObtainEntries.length > 0 && (
        <WikiSection title={t.detail.itemOtherObtainWays}>
          <div className="static-list">
            {otherObtainEntries.map(({ key, text, route }) => (
              <div key={key} className="static-row inline t-body-md">
                {route ? (
                  <Link
                    to={localePath(route)}
                    className="row-nowrap"
                    style={{
                      display: 'inline-flex',
                      gap: 4,
                      color: 'var(--mtrl-sys-color-primary)',
                      textDecoration: 'underline',
                      textUnderlineOffset: 3,
                    }}
                  >
                    <span>{text}</span>
                    <ChevronRight size={14} style={{ flexShrink: 0 }} />
                  </Link>
                ) : (
                  <span>{text}</span>
                )}
              </div>
            ))}
          </div>
        </WikiSection>
      )}
    </div>
  )
}

export function ItemUsagesSection({ entry }: ItemSectionProps) {
  const { locale, t } = useI18n()
  const hasUsages = (ITEM_USAGES_BY_ID.get(entry.id)?.length ?? 0) > 0
  const starGift = entry.starGift

  if (!hasUsages && !starGift) {
    return <InlineEmpty />
  }

  const talentSlotLabels = t.talentSkillSlots as Record<number, string>
  const skillBonusLabel =
    starGift?.skillLevelBonus !== undefined
      ? (() => {
          const slotLabel =
            starGift.skillSlot !== undefined ? talentSlotLabels[starGift.skillSlot] : undefined
          return slotLabel
            ? `${slotLabel} +${starGift.skillLevelBonus}`
            : formatMessage(t.detail.skillLevelBonus, { bonus: starGift.skillLevelBonus })
        })()
      : undefined

  return (
    <div className="stack-lg">
      {starGift && (
        <WikiSection title={t.detail.itemStarGiftTitle}>
          <SectionCard>
            <div className="stack">
              {(starGift.runeTypeName || skillBonusLabel) && (
                <div className="row" style={{ gap: 8 }}>
                  {starGift.runeTypeName && (
                    <TagPill
                      label={resolveLocalizedText(starGift.runeTypeName, locale)}
                      tone="accent"
                    />
                  )}
                  {skillBonusLabel && <TagPill label={skillBonusLabel} tone="accent" />}
                </div>
              )}

              {starGift.statBonuses && starGift.statBonuses.length > 0 && (
                <StatBonusPills bonuses={starGift.statBonuses} />
              )}

              {(starGift.coinCost !== undefined ||
                (starGift.particleCosts && starGift.particleCosts.length > 0) ||
                (starGift.equipCosts && starGift.equipCosts.length > 0)) && (
                <FieldGroup label={t.detail.itemStarGiftEquipCost} layout="inline">
                  <ItemStackList
                    items={[
                      ...(starGift.coinCost
                        ? [{ itemId: 'currency-2', amount: starGift.coinCost }]
                        : []),
                      ...(starGift.particleCosts ?? []),
                      ...(starGift.equipCosts ?? []),
                    ]}
                  />
                </FieldGroup>
              )}
            </div>
          </SectionCard>
        </WikiSection>
      )}

      <ItemUsageSourcesBlock itemId={entry.id} />
    </div>
  )
}

export function ItemLoreSection({ entry }: ItemSectionProps) {
  const { locale, t } = useI18n()
  const hasRewards = Boolean(entry.giftBagRewards && entry.giftBagRewards.length > 0)

  if (!entry.specialDesc && !hasRewards) {
    return <InlineEmpty />
  }

  return (
    <div className="stack-lg">
      {entry.specialDesc && (
        <WikiSection title={t.detail.specialDesc}>
          <SectionCard>
            <p className="t-body-md pre-line">{resolveLocalizedText(entry.specialDesc, locale)}</p>
          </SectionCard>
        </WikiSection>
      )}

      {hasRewards && entry.giftBagRewards && (
        <WikiSection
          title={t.detail.itemGiftBagRewards}
          description={t.detail.itemGiftBagRewardsHint}
        >
          <SectionCard>
            <div className="row" style={{ gap: 6 }}>
              {entry.giftBagRewards.map((reward) => {
                if (ITEM_BY_ID.has(reward.itemId)) {
                  return (
                    <EntityLink
                      key={reward.itemId}
                      kind="item"
                      id={reward.itemId}
                      count={reward.amount}
                    />
                  )
                }
                if (SOULESSENCE_BY_ID.has(reward.itemId)) {
                  return (
                    <EntityLink
                      key={reward.itemId}
                      kind="soulessence"
                      id={reward.itemId}
                      count={reward.amount}
                    />
                  )
                }
                if (CHARACTER_BY_ID.has(reward.itemId)) {
                  return (
                    <EntityLink
                      key={reward.itemId}
                      kind="character"
                      id={reward.itemId}
                      count={reward.amount}
                    />
                  )
                }
                return (
                  <span key={reward.itemId} className="md-pill">
                    <span className="mono">{reward.itemId}</span>
                    <span className="mono num muted">×{reward.amount}</span>
                  </span>
                )
              })}
            </div>
          </SectionCard>
        </WikiSection>
      )}
    </div>
  )
}
