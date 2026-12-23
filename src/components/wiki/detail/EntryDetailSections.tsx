import { ChevronRight } from 'lucide-react'
import { Divider } from 'material/react'
import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { EntityLink } from '@/components/wiki/EntityLink'
import { SectionCard } from '@/components/wiki/SectionCard'
import { InlineEmpty } from '@/components/wiki/StatePanel'
import { ElementBadge, ItemStackList, TagPill } from '@/components/wiki/WikiBadges'
import { FieldGroup, WikiSection } from '@/components/wiki/WikiSection'
import { useI18n } from '@/contexts/I18nContext'
import { CHARACTER_BY_ID, ITEM_BY_ID, SOULESSENCE_BY_ID } from '@/data/indexes'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { DungeonEntry, DungeonStage, ItemEntry } from '@/types/wiki'
import { resolveObtainWayRoute } from './obtainWayLinks'
import { DROP_SOURCES_BY_REF, ITEM_USAGES_BY_ID } from './reverseIndexes'
import { DropSourcesList, DungeonDropList, ItemUsageSourcesBlock } from './SourceBlocks'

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

  const hasSurprise = entry.stages.some((s) => s.isSurprise)
  const hasMixed = hasSurprise && entry.stages.some((s) => !s.isSurprise)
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

        {stage.challengeDescriptions && stage.challengeDescriptions.length > 0 && (
          <FieldGroup label={t.detail.challengeObjectives}>
            <div className="row" style={{ gap: 6 }}>
              {stage.challengeDescriptions.map((ch, idx) => (
                <span key={`${stage.id}-ch-${idx}`} className="md-pill">
                  <span
                    className="mono num"
                    style={{ fontWeight: 600, color: 'var(--mtrl-sys-color-warning)' }}
                  >
                    {formatMessage(t.detail.starsUnit, { count: idx + 1 })}
                  </span>
                  <span>{resolveLocalizedText(ch, locale)}</span>
                </span>
              ))}
            </div>
          </FieldGroup>
        )}

        {stage.drops.length > 0 && (
          <FieldGroup label={t.detail.clearDrops}>
            <DungeonDropList drops={stage.drops} />
          </FieldGroup>
        )}

        {stage.firstClearDrops && stage.firstClearDrops.length > 0 && (
          <FieldGroup label={t.detail.firstClearDrops}>
            <DungeonDropList drops={stage.firstClearDrops} />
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
            <DungeonDropList drops={stage.extraDrops} />
          </FieldGroup>
        )}

        {stage.starRewards && stage.starRewards.length > 0 && (
          <>
            <Divider />
            <FieldGroup label={t.detail.firstClearStars}>
              <div className="row" style={{ gap: 6 }}>
                {stage.starRewards.map((rewards, idx) => (
                  <SectionCard key={`${stage.id}-star-${idx + 1}`} sub compact>
                    <div className="row" style={{ gap: 6 }}>
                      <span
                        className="mono num t-label-md"
                        style={{ color: 'var(--mtrl-sys-color-warning)' }}
                      >
                        {idx + 1}★
                      </span>
                      <DungeonDropList drops={rewards} />
                    </div>
                  </SectionCard>
                ))}
              </div>
            </FieldGroup>
          </>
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
    const regular = entry.stages.filter((s) => !s.isSurprise)
    const surprise = entry.stages.filter((s) => s.isSurprise)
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
      <div className="stack">{entry.stages.map(renderStageCard)}</div>
    </div>
  )
}

interface ItemLoreSectionProps {
  entry: ItemEntry
}

export function ItemLoreSection({ entry }: ItemLoreSectionProps) {
  const { locale, t, localePath } = useI18n()
  const dropSources = DROP_SOURCES_BY_REF.get(entry.id) ?? []
  const hasDropSources = dropSources.length > 0
  const hasUsages = (ITEM_USAGES_BY_ID.get(entry.id)?.length ?? 0) > 0
  const hasRewards = Boolean(entry.giftBagRewards && entry.giftBagRewards.length > 0)

  const dropDungeonSlugs = new Set(dropSources.map((s) => s.dungeon.slug))
  const obtainEntries = (() => {
    if (!entry.obtainWay) return []
    const lines = (resolveLocalizedText(entry.obtainWay, locale) ?? '').split('\n')
    const result: Array<{ key: string; text: string; route?: string }> = []
    for (let idx = 0; idx < lines.length; idx++) {
      const text = lines[idx].trim()
      if (!text) continue
      const route = resolveObtainWayRoute(text, locale)
      if (route) {
        const slug = route.split('#')[0].replace(/^dungeons\//, '')
        if (dropDungeonSlugs.has(slug)) continue
      }
      result.push({ key: `${idx}-${text}`, text, route })
    }
    return result
  })()

  const hasObtainSection = hasDropSources || obtainEntries.length > 0
  if (!entry.specialDesc && !hasObtainSection && !hasRewards && !hasUsages) {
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

      {hasObtainSection && (
        <WikiSection title={t.detail.obtainWay}>
          <SectionCard>
            {hasDropSources && <DropSourcesList refId={entry.id} />}
            {obtainEntries.length > 0 && (
              <div className="stack-sm t-body-md" style={{ gap: 4 }}>
                {obtainEntries.map(({ key, text, route }) =>
                  route ? (
                    <div key={key}>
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
                    </div>
                  ) : (
                    <div key={key}>{text}</div>
                  ),
                )}
              </div>
            )}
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

      <ItemUsageSourcesBlock itemId={entry.id} />
    </div>
  )
}
