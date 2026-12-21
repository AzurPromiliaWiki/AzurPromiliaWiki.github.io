import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Divider } from 'material/react'
import { useI18n } from '@/contexts/I18nContext'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { DungeonEntry, DungeonStage, EquipmentEntry, ItemEntry } from '@/types/wiki'
import { ElementBadge, ItemStackList, TagPill } from '@/components/wiki/WikiBadges'
import { EntityLink } from '@/components/wiki/EntityLink'
import { CHARACTER_BY_ID, ITEM_BY_ID, SOULESSENCE_BY_ID } from '@/data/indexes'
import { resolveObtainWayRoute } from './obtainWayLinks'
import { DROP_SOURCES_BY_REF, ITEM_USAGES_BY_ID } from './reverseIndexes'
import { DropSourcesBlock, DropSourcesList, DungeonDropList, ItemUsageSourcesBlock } from './SourceBlocks'

interface EquipmentProgressionSectionProps {
  entry: EquipmentEntry
}

export function EquipmentProgressionSection({ entry }: EquipmentProgressionSectionProps) {
  const { locale, t } = useI18n()
  const levels = entry.upgradeLevels ?? []

  return (
    <div className="stack">
      {entry.obtainWay && (
        <div className="surface-sub stack-sm" style={{ gap: 4 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.obtainWay}</div>
          <p style={{ fontSize: 14 }}>{resolveLocalizedText(entry.obtainWay, locale)}</p>
        </div>
      )}

      {levels.length > 0 ? (
        <div className="table-wrap">
          <table className="md-table">
            <thead>
              <tr>
                <th>{t.detail.level}</th>
                <th>{t.detail.substats}</th>
                <th>{t.detail.smeltPoint}</th>
                <th>{t.detail.cost}</th>
              </tr>
            </thead>
            <tbody>
              {levels.map((lvl) => (
                <tr key={lvl.level}>
                  <td className="mono" style={{ fontWeight: 600 }}>+{lvl.level}</td>
                  <td className="mono">{lvl.entries}</td>
                  <td className="mono">{lvl.smeltPoint}</td>
                  <td>{lvl.cost && lvl.cost.length > 0 ? <ItemStackList items={lvl.cost} /> : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="muted">{t.detail.noExtraData}</p>
      )}
      <DropSourcesBlock refId={entry.id} />
    </div>
  )
}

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

  if (entry.stages.length === 0) return <p className="muted">{t.detail.noExtraData}</p>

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
      <div
        key={stage.id}
        id={`stage-${stage.id}`}
        className="surface-sub stack-sm"
        style={{
          scrollMarginTop: 72,
          ...(isTargeted ? { borderColor: 'var(--mtrl-sys-color-primary)', boxShadow: '0 0 0 1px var(--mtrl-sys-color-primary)' } : undefined),
        }}
      >
        <div className="row-between">
          <div className="row" style={{ gap: 6 }}>
            <h3 style={{ fontSize: 14 }}>{headerLabel}</h3>
            {stage.isSurprise && <TagPill label={t.detail.surpriseStage} tone="accent" />}
            {stage.tags?.map((tag, idx) => (
              <TagPill key={`${stage.id}-tag-${idx}`} label={resolveLocalizedText(tag, locale)} />
            ))}
            {stage.mountAvailable && <TagPill label={t.detail.mountAvailable} />}
            {stage.recommendedElements?.map((el) => <ElementBadge key={el} element={el} />)}
          </div>
          <div className="row" style={{ gap: 6 }}>
            {unlockLabel && <TagPill label={`${t.detail.unlockRequirement}: ${unlockLabel}`} />}
            {stage.recommendedLevel !== undefined && (
              <span className="mono" style={{ fontSize: 12, fontWeight: 600 }}>Lv.{stage.recommendedLevel}</span>
            )}
            {stage.monsterLevel !== undefined && stage.monsterLevel !== stage.recommendedLevel && (
              <TagPill label={`${t.detail.monsterLevel} Lv.${stage.monsterLevel}`} />
            )}
            {stage.staminaCost && <ItemStackList items={[stage.staminaCost]} />}
          </div>
        </div>

        {(npcText || targetText || stage.contributionValue !== undefined) && (
          <div className="row muted" style={{ fontSize: 12, gap: 12 }}>
            {npcText && <span>{t.detail.entrustNpc}: <strong>{npcText}</strong></span>}
            {targetText && <span>{t.detail.objective}: {targetText}</span>}
            {stage.contributionValue !== undefined && (
              <span className="mono">{t.detail.contributionValue}: {stage.contributionValue}</span>
            )}
          </div>
        )}

        {descText && <p className="muted pre-line" style={{ fontSize: 12, lineHeight: 1.6 }}>{descText}</p>}

        {stage.timeScores && stage.timeScores.length > 0 && (
          <div className="row" style={{ gap: 6 }}>
            <span className="nav-group-label" style={{ padding: 0 }}>{t.detail.timeBonus}</span>
            {stage.timeScores.map((ts) => (
              <span key={ts.seconds} className="md-pill mono" style={{ fontSize: 11 }}>
                ≤{ts.seconds}s · {ts.percent}%
              </span>
            ))}
          </div>
        )}

        {stage.buffs && stage.buffs.length > 0 && (
          <div className="stack-sm" style={{ gap: 4 }}>
            <div className="nav-group-label" style={{ padding: 0 }}>{t.detail.stageBuffs}</div>
            {stage.buffs.map((buff) => (
              <div key={buff.id} className="surface" style={{ padding: '6px 10px', fontSize: 12 }}>
                <strong>{resolveLocalizedText(buff.name, locale)}</strong>
                {buff.description && <span className="muted"> — {resolveLocalizedText(buff.description, locale)}</span>}
              </div>
            ))}
          </div>
        )}

        {stage.enemies && stage.enemies.length > 0 && (
          <div className="stack-sm" style={{ gap: 4 }}>
            <div className="nav-group-label" style={{ padding: 0 }}>{t.detail.dungeonEnemies}</div>
            <div className="row" style={{ gap: 6 }}>
              {stage.enemies.map((enemy) => {
                const enemyName = resolveLocalizedText(enemy.name, locale)
                return (
                  <span key={enemy.enemyId} className="md-pill" style={{ fontSize: 12, paddingLeft: enemy.iconUrl ? 4 : undefined }}>
                    {enemy.iconUrl && (
                      <img
                        src={enemy.iconUrl}
                        alt={enemyName}
                        loading="lazy"
                        style={{ width: 22, height: 22, borderRadius: 6, objectFit: 'cover', flexShrink: 0 }}
                      />
                    )}
                    <span>{enemyName}</span>
                    <span className="mono muted">×{enemy.count}</span>
                  </span>
                )
              })}
            </div>
          </div>
        )}

        {stage.subStages && stage.subStages.length > 0 && (
          <div className="stack-sm" style={{ gap: 6 }}>
            {stage.subStages.map((sub, idx) => (
              <div key={`${stage.id}-sub-${sub.dungeonId}`} className="surface row" style={{ padding: '6px 10px', gap: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 600 }}>
                  {formatMessage(t.detail.teamLabel, { index: idx + 1 })}
                </span>
                {sub.monsterLevel !== undefined && (
                  <span className="mono muted" style={{ fontSize: 11 }}>Lv.{sub.monsterLevel}</span>
                )}
                {sub.recommendedElement && <ElementBadge element={sub.recommendedElement} />}
                {sub.enemies?.map((enemy) => {
                  const enemyName = resolveLocalizedText(enemy.name, locale)
                  return (
                    <span key={enemy.enemyId} className="md-pill" style={{ fontSize: 12, paddingLeft: enemy.iconUrl ? 4 : undefined }}>
                      {enemy.iconUrl && (
                        <img
                          src={enemy.iconUrl}
                          alt={enemyName}
                          loading="lazy"
                          style={{ width: 22, height: 22, borderRadius: 6, objectFit: 'cover', flexShrink: 0 }}
                        />
                      )}
                      <span>{enemyName}</span>
                      <span className="mono muted">×{enemy.count}</span>
                    </span>
                  )
                })}
              </div>
            ))}
          </div>
        )}

        {stage.challengeDescriptions && stage.challengeDescriptions.length > 0 && (
          <div className="stack-sm" style={{ gap: 4 }}>
            <div className="nav-group-label" style={{ padding: 0 }}>{t.detail.challengeObjectives}</div>
            <div className="row" style={{ gap: 6 }}>
              {stage.challengeDescriptions.map((ch, idx) => (
                <span key={`${stage.id}-ch-${idx}`} className="md-pill" style={{ fontSize: 12 }}>
                  <span className="mono" style={{ fontWeight: 700, color: 'var(--mtrl-sys-color-warning)' }}>
                    {formatMessage(t.detail.starsUnit, { count: idx + 1 })}
                  </span>
                  <span>{resolveLocalizedText(ch, locale)}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {stage.drops.length > 0 && (
          <div className="stack-sm" style={{ gap: 4 }}>
            <div className="nav-group-label" style={{ padding: 0 }}>{t.detail.clearDrops}</div>
            <DungeonDropList drops={stage.drops} />
          </div>
        )}

        {stage.firstClearDrops && stage.firstClearDrops.length > 0 && (
          <div className="stack-sm" style={{ gap: 4 }}>
            <div className="nav-group-label" style={{ padding: 0 }}>{t.detail.firstClearDrops}</div>
            <DungeonDropList drops={stage.firstClearDrops} />
          </div>
        )}

        {stage.extraDrops && stage.extraDrops.length > 0 && (
          <div className="stack-sm" style={{ gap: 4 }}>
            <div className="nav-group-label" style={{ padding: 0 }}>
              {stage.extraDropLimit
                ? formatMessage(t.detail.extraDropsWithLimit, { count: stage.extraDropLimit })
                : t.detail.extraDrops}
            </div>
            <DungeonDropList drops={stage.extraDrops} />
          </div>
        )}

        {stage.starRewards && stage.starRewards.length > 0 && (
          <>
            <Divider />
            <div className="stack-sm" style={{ gap: 6 }}>
              <div className="nav-group-label" style={{ padding: 0 }}>{t.detail.firstClearStars}</div>
              <div className="row">
                {stage.starRewards.map((rewards, idx) => (
                  <div key={`${stage.id}-star-${idx + 1}`} className="surface row" style={{ padding: '6px 10px' }}>
                    <span className="mono" style={{ fontSize: 12, fontWeight: 700, color: 'var(--mtrl-sys-color-warning)' }}>
                      {idx + 1}★
                    </span>
                    <DungeonDropList drops={rewards} />
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    )
  }

  const extrasBlock = (entry.schedules?.length || entry.milestoneRewards?.length || entry.worldLevels?.length) ? (
    <div className="stack">
      {entry.schedules?.map((sc) => (
        <div key={sc.id} className="surface-sub stack-sm">
          <div className="row-between">
            <div className="nav-group-label" style={{ padding: 0 }}>{t.detail.scheduleWindow}</div>
            <span className="mono" style={{ fontSize: 12 }}>{sc.startTime} ~ {sc.endTime}</span>
          </div>
          {sc.buff && (
            <div style={{ fontSize: 12 }}>
              <strong>{resolveLocalizedText(sc.buff.name, locale)}</strong>
              {sc.buff.description && <span className="muted"> — {resolveLocalizedText(sc.buff.description, locale)}</span>}
            </div>
          )}
        </div>
      ))}

      {entry.worldLevels && entry.worldLevels.length > 0 && (
        <div className="surface-sub stack-sm">
          <div className="nav-group-label" style={{ padding: 0 }}>{t.detail.worldLevelScaling}</div>
          <div className="row" style={{ gap: 6 }}>
            {entry.worldLevels.map((wl) => (
              <span key={wl.worldLevel} className="md-pill" style={{ fontSize: 12 }}>
                <span>{formatMessage(t.detail.worldLevelLabel, { level: wl.worldLevel })}</span>
                <span className="mono" style={{ fontWeight: 600 }}>Lv.{wl.level}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {entry.milestoneRewards && entry.milestoneRewards.length > 0 && (
        <div className="surface-sub stack-sm">
          <div className="nav-group-label" style={{ padding: 0 }}>{t.detail.milestoneRewards}</div>
          <div className="row" style={{ gap: 6 }}>
            {entry.milestoneRewards.map((ms) => (
              <div key={ms.stars} className="surface row" style={{ padding: '6px 10px' }}>
                <span className="mono" style={{ fontSize: 12, fontWeight: 700, color: 'var(--mtrl-sys-color-warning)' }}>
                  {formatMessage(t.detail.starsUnit, { count: ms.stars })}
                </span>
                <DungeonDropList drops={ms.drops} />
              </div>
            ))}
          </div>
        </div>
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
          <div key={group.key} className="stack-sm">
            <div className="nav-group-label" style={{ padding: 0 }}>{group.label}</div>
            <div className="stack">{group.items.map(renderStageCard)}</div>
          </div>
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
    const lines = resolveLocalizedText(entry.obtainWay, locale).split('\n')
    const zhLines = entry.obtainWay.zh ? entry.obtainWay.zh.split('\n') : []
    const canAlignZh = zhLines.length === lines.length
    const result: Array<{ key: string; text: string; route?: string }> = []
    for (let idx = 0; idx < lines.length; idx++) {
      const text = lines[idx].trim()
      if (!text) continue
      const route = resolveObtainWayRoute(text, canAlignZh ? zhLines[idx] : undefined)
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
    return <p className="muted">{t.detail.noExtraData}</p>
  }

  return (
    <div className="stack">
      {entry.specialDesc && (
        <div className="surface-sub stack-sm" style={{ gap: 4 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.specialDesc}</div>
          <p className="pre-line" style={{ fontSize: 14 }}>{resolveLocalizedText(entry.specialDesc, locale)}</p>
        </div>
      )}
      {hasObtainSection && (
        <div className="surface-sub stack-sm" style={{ gap: 8 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.obtainWay}</div>
          {hasDropSources && <DropSourcesList refId={entry.id} />}
          {obtainEntries.length > 0 && (
            <div className="stack-sm" style={{ gap: 4, fontSize: 14 }}>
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
        </div>
      )}
      {hasRewards && entry.giftBagRewards && (
        <div className="surface-sub stack-sm">
          <div>
            <div className="muted" style={{ fontSize: 12, lineHeight: '16px', fontWeight: 600 }}>{t.detail.itemGiftBagRewards}</div>
            <div className="muted" style={{ fontSize: 12, lineHeight: '16px' }}>{t.detail.itemGiftBagRewardsHint}</div>
          </div>
          <div className="row" style={{ gap: 6 }}>
            {entry.giftBagRewards.map((reward) => {
              if (ITEM_BY_ID.has(reward.itemId)) {
                return <EntityLink key={reward.itemId} kind="item" id={reward.itemId} count={reward.amount} />
              }
              if (SOULESSENCE_BY_ID.has(reward.itemId)) {
                return <EntityLink key={reward.itemId} kind="soulessence" id={reward.itemId} count={reward.amount} />
              }
              if (CHARACTER_BY_ID.has(reward.itemId)) {
                return <EntityLink key={reward.itemId} kind="character" id={reward.itemId} count={reward.amount} />
              }
              return (
                <span key={reward.itemId} className="md-pill">
                  <span className="mono">{reward.itemId}</span>
                  <span className="mono muted">×{reward.amount}</span>
                </span>
              )
            })}
          </div>
        </div>
      )}
      <ItemUsageSourcesBlock itemId={entry.id} />
    </div>
  )
}
