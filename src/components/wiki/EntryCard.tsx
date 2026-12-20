import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { CHARACTER_BY_ID, EQUIPMENT_BY_ID, ITEM_BY_ID, SOULESSENCE_BY_ID } from '@/data/indexes'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { AnyWikiEntry } from '@/types/wiki'
import { ElementBadge, ItemPill, RarityThumb, StatIcon, TagPill } from './WikiBadges'

interface EntryCardProps {
  entry: AnyWikiEntry
}

export function EntryCard({ entry }: EntryCardProps) {
  const { locale, t, localePath } = useI18n()
  const title = resolveLocalizedText(entry.name, locale)
  const summary = resolveLocalizedText(entry.summary, locale)
  const to = localePath(`${entry.module}/${entry.slug}`)

  const previewText = (() => {
    if (entry.module === 'soulessences' && entry.skill) {
      const desc = resolveLocalizedText(entry.skill.description, locale)
      if (desc) {
        const params = entry.skill.ranks[0]?.params ?? []
        return desc.replace(/\{(\d+)\}/g, (match, idxStr: string) => params[Number(idxStr)] ?? match)
      }
    }
    return summary
  })()

  const renderBadges = () => {
    if (entry.module === 'characters') {
      return (
        <div className="row" style={{ gap: 6 }}>
          {entry.elements?.map((el) => <ElementBadge key={el} element={el} />)}
          {entry.profession && <TagPill label={t.professions[entry.profession]} tone="accent" />}
          {entry.weaponType && <TagPill label={t.weaponTypes[entry.weaponType]} />}
          {entry.faction && <TagPill label={resolveLocalizedText(entry.faction, locale)} />}
        </div>
      )
    }

    if (entry.module === 'kibo') {
      return (
        <div className="row" style={{ gap: 6 }}>
          {entry.codexNumber !== undefined && (
            <span className="mono muted" style={{ fontSize: 11, fontWeight: 600 }}>
              #{String(entry.codexNumber).padStart(3, '0')}{entry.codexSuffix ?? ''}
            </span>
          )}
          {entry.elements?.map((el) => <ElementBadge key={el} element={el} />)}
          {entry.stage && <TagPill label={t.kiboStages[entry.stage]} tone="accent" />}
          {entry.tier !== undefined && <TagPill label={`T${entry.tier}`} />}
          {entry.homesteadRoles?.slice(0, 2).map((role) => (
            <TagPill key={role} label={t.homesteadRoles[role]} />
          ))}
        </div>
      )
    }

    if (entry.module === 'soulessences') {
      const uniqueSubstat = entry.stats?.[entry.stats.length - 1]?.bonuses.find(
        (b) => b.attrId !== 1 && b.attrId !== 3 && b.attrId !== 5,
      )
      return (
        <div className="row" style={{ gap: 6 }}>
          <TagPill
            label={entry.profession ? t.professions[entry.profession] : t.detail.soulessenceProfessionAll}
            tone={entry.profession ? 'accent' : 'neutral'}
          />
          {uniqueSubstat && (
            <span className="md-pill">
              <StatIcon attrId={uniqueSubstat.attrId} size={12} />
              <span>
                {resolveLocalizedText(uniqueSubstat.name, locale)}{' '}
                {uniqueSubstat.isRatio
                  ? `${Number((uniqueSubstat.value / 100).toFixed(2))}%`
                  : uniqueSubstat.value.toLocaleString()}
              </span>
            </span>
          )}
        </div>
      )
    }

    if (entry.module === 'equipment') {
      return (
        <div className="row" style={{ gap: 6 }}>
          {entry.slot && <TagPill label={t.equipmentSlots[entry.slot]} tone="accent" />}
          {entry.quality && <TagPill label={t.equipmentQualities[entry.quality]} />}
          {entry.setName && <TagPill label={resolveLocalizedText(entry.setName, locale)} />}
        </div>
      )
    }

    if (entry.module === 'items') {
      return (
        <div className="row" style={{ gap: 6 }}>
          {entry.category && <TagPill label={t.itemCategories[entry.category]} tone="accent" />}
          {entry.sourceTable === 'currency' && <TagPill label={t.itemSourceTables.currency} />}
        </div>
      )
    }

    if (entry.module === 'dungeons') {
      const levelText =
        entry.minLevel !== undefined
          ? entry.maxLevel !== undefined && entry.maxLevel !== entry.minLevel
            ? `Lv.${entry.minLevel}–${entry.maxLevel}`
            : `Lv.${entry.minLevel}`
          : undefined
      const singleStage = entry.stages.length === 1 ? entry.stages[0] : undefined
      const isSurpriseEntry = entry.stages.length > 0 && entry.stages.every((s) => s.isSurprise)
      return (
        <div className="row" style={{ gap: 6 }}>
          <TagPill label={t.dungeonCategories[entry.category]} tone="accent" />
          {entry.groupName && <TagPill label={resolveLocalizedText(entry.groupName, locale)} />}
          {singleStage?.code && <TagPill label={singleStage.code} />}
          {isSurpriseEntry && <TagPill label={t.detail.surpriseStage} tone="accent" />}
          {entry.recommendedElements?.slice(0, 3).map((el) => <ElementBadge key={el} element={el} />)}
          {levelText && <TagPill label={levelText} />}
          {entry.stages.length > 1 && (
            <TagPill label={formatMessage(t.detail.stageCountUnit, { count: entry.stages.length })} />
          )}
        </div>
      )
    }

    if (entry.module === 'gacha') {
      const mainPity = entry.guarantees.find((g) => g.count >= 30)?.count
      return (
        <div className="row" style={{ gap: 6 }}>
          <TagPill label={t.gachaCategories[entry.category]} tone="accent" />
          {mainPity !== undefined && (
            <TagPill label={formatMessage(t.detail.gachaPityCount, { count: mainPity })} />
          )}
          {entry.pullLimit !== undefined && (
            <TagPill label={formatMessage(t.detail.gachaPullLimitValue, { count: entry.pullLimit })} />
          )}
        </div>
      )
    }

    return null
  }

  const renderExtraPreview = () => {
    const maxShown = 4
    if (entry.module === 'dungeons' && entry.featuredDrops?.length) {
      const shown = entry.featuredDrops.slice(0, maxShown)
      const extra = entry.featuredDrops.length - shown.length
      return (
        <div className="row" style={{ gap: 6, marginTop: 8 }}>
          {shown.map((drop) => (
            <ItemPill
              key={`${drop.kind}:${drop.refId}`}
              item={drop.kind === 'item' ? ITEM_BY_ID.get(drop.refId) : EQUIPMENT_BY_ID.get(drop.refId)}
              fallbackLabel={drop.refId}
              link={false}
              compact
            />
          ))}
          {extra > 0 && <span className="muted" style={{ fontSize: 11 }}>+{extra}</span>}
        </div>
      )
    }
    if (entry.module === 'gacha' && entry.featuredTargets.length > 0) {
      const shown = entry.featuredTargets.slice(0, maxShown)
      const extra = entry.featuredTargets.length - shown.length
      return (
        <div className="row" style={{ gap: 6, marginTop: 8 }}>
          {shown.map((target) => (
            <ItemPill
              key={target.id}
              item={target.kind === 'character' ? CHARACTER_BY_ID.get(target.id) : SOULESSENCE_BY_ID.get(target.id)}
              fallbackLabel={target.id}
              link={false}
              compact
            />
          ))}
          {extra > 0 && <span className="muted" style={{ fontSize: 11 }}>+{extra}</span>}
        </div>
      )
    }
    return null
  }

  return (
    <Link to={to} className="list-row">
      {entry.iconUrl && <RarityThumb entry={entry} size={44} />}
      <div style={{ minWidth: 0, flex: 1 }}>
        <div className="row" style={{ gap: 8 }}>
          <strong style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500, letterSpacing: '0.1px' }}>{title}</strong>
          {renderBadges()}
        </div>
        {previewText && (
          <p className="muted truncate" style={{ fontSize: 12, lineHeight: '16px', letterSpacing: '0.4px', marginTop: 4 }}>
            {previewText}
          </p>
        )}
        {renderExtraPreview()}
      </div>
    </Link>
  )
}
