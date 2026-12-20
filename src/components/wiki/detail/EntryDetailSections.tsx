import { Divider } from 'material/react'
import { useI18n } from '@/contexts/I18nContext'
import { resolveLocalizedText } from '@/i18n'
import type { DungeonEntry, EquipmentEntry, ItemEntry } from '@/types/wiki'
import { ItemStackList, TagPill } from '@/components/wiki/WikiBadges'
import { DROP_SOURCES_BY_REF } from './reverseIndexes'
import { DropSourcesBlock, DungeonDropList } from './SourceBlocks'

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
  if (entry.stages.length === 0) return <p className="muted">{t.detail.noExtraData}</p>

  return (
    <div className="stack">
      {entry.stages.map((stage) => {
        const stageName = stage.name ? resolveLocalizedText(stage.name, locale) : undefined
        const targetText = stage.target ? resolveLocalizedText(stage.target, locale) : undefined
        const headerLabel = stage.code
          ? stageName
            ? `${stage.code} · ${stageName}`
            : `${resolveLocalizedText(entry.name, locale)} ${stage.code}`
          : (stageName ?? stage.id)

        return (
          <div key={stage.id} className="surface-sub stack-sm">
            <div className="row-between">
              <div className="row">
                <h3 style={{ fontSize: 14 }}>{headerLabel}</h3>
                {stage.isSurprise && <TagPill label={t.detail.surpriseStage} tone="accent" />}
              </div>
              <div className="row">
                {stage.recommendedLevel !== undefined && (
                  <span className="mono" style={{ fontSize: 12, fontWeight: 600 }}>Lv.{stage.recommendedLevel}</span>
                )}
                {stage.staminaCost && <ItemStackList items={[stage.staminaCost]} />}
              </div>
            </div>

            {targetText && <p className="muted" style={{ fontSize: 12 }}>{t.detail.objective}: {targetText}</p>}

            {stage.drops.length > 0 && (
              <div className="stack-sm" style={{ gap: 4 }}>
                <div className="nav-group-label" style={{ padding: 0 }}>{t.detail.clearDrops}</div>
                <DungeonDropList drops={stage.drops} />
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
      })}
    </div>
  )
}

interface ItemLoreSectionProps {
  entry: ItemEntry
}

export function ItemLoreSection({ entry }: ItemLoreSectionProps) {
  const { locale, t } = useI18n()
  const hasDropSources = (DROP_SOURCES_BY_REF.get(entry.id)?.length ?? 0) > 0
  if (!entry.specialDesc && !entry.obtainWay && !hasDropSources) {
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
      {entry.obtainWay && (
        <div className="surface-sub stack-sm" style={{ gap: 4 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.obtainWay}</div>
          <p className="pre-line" style={{ fontSize: 14 }}>{resolveLocalizedText(entry.obtainWay, locale)}</p>
        </div>
      )}
      <DropSourcesBlock refId={entry.id} />
    </div>
  )
}
