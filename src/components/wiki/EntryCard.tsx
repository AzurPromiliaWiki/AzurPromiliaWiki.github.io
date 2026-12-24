import { Link } from 'react-router-dom'
import { getModulePath } from '@/data/modulesMeta'
import { useI18n } from '@/contexts/I18nContext'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { AnyWikiEntry } from '@/types/wiki'
import { EntityLink } from './EntityLink'
import { resolveSoulessenceObtainWayLink } from './detail/obtainWayLinks'
import { formatDuration } from './kibo-detail/shared'
import { ElementBadge, RarityThumb, StatIcon, TagPill } from './WikiBadges'

interface EntryCardProps {
  entry: AnyWikiEntry
}

export function EntryCard({ entry }: EntryCardProps) {
  const { locale, t, localePath } = useI18n()
  const title = resolveLocalizedText(entry.name, locale)
  const summary = resolveLocalizedText(entry.summary, locale)
  const to = localePath(`${getModulePath(entry.module)}/${entry.slug}`)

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

    if (entry.module === 'eggs') {
      const isDedicated = entry.hatchPool.length === 1
      return (
        <div className="row" style={{ gap: 6 }}>
          {entry.element && <ElementBadge element={entry.element} />}
          <TagPill
            label={isDedicated ? t.detail.eggDedicatedBadge : t.detail.eggPoolBadge}
            tone={isDedicated ? 'accent' : 'neutral'}
          />
          {entry.hatchSeconds !== undefined && (
            <TagPill label={formatDuration(entry.hatchSeconds, t)} />
          )}
          {!isDedicated && entry.hatchPool.length > 0 && (
            <TagPill label={formatMessage(t.detail.eggHatchCount, { count: entry.hatchPool.length })} />
          )}
        </div>
      )
    }

    if (entry.module === 'soulessences') {
      const uniqueSubstat = entry.stats?.[entry.stats.length - 1]?.bonuses.find(
        (b) => b.attrId !== 1 && b.attrId !== 3 && b.attrId !== 5,
      )
      const obtainLink = entry.obtainWay
        ? resolveSoulessenceObtainWayLink(entry.obtainWay, locale)
        : undefined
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
          {entry.obtainWay && (
            obtainLink ? (
              <EntityLink
                kind={obtainLink.kind}
                id={obtainLink.id}
                label={obtainLink.label}
                suffix={obtainLink.suffix}
                link={false}
                compact
              />
            ) : (
              <TagPill label={resolveLocalizedText(entry.obtainWay, locale)} />
            )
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

    if (entry.module === 'homestead') {
      const gatheringLocation = resolveLocalizedText(entry.gatheringLocation, locale)
      return (
        <div className="row" style={{ gap: 6 }}>
          <TagPill label={t.homesteadBuildingTypes[entry.buildingType]} tone="accent" />
          {gatheringLocation && (
            <EntityLink
              kind="map"
              id={gatheringLocation}
              link={false}
              compact
            />
          )}
          {entry.tierLabel && (
            <TagPill label={t.detail[entry.tierLabel === 'advanced' ? 'homesteadTierAdvanced' : 'homesteadTierBasic']} />
          )}
          {entry.laborRoles.map((role) => (
            <span key={role} className="md-pill">
              {entry.laborRoleIcons?.[role] && (
                <img
                  src={entry.laborRoleIcons[role]}
                  alt=""
                  style={{ width: 13, height: 13, objectFit: 'contain' }}
                />
              )}
              <span>{t.homesteadRoles[role]}</span>
            </span>
          ))}
          {entry.recipes.length > 0 && (
            <TagPill label={formatMessage(t.detail.homesteadRecipeCount, { count: entry.recipes.length })} />
          )}
          {entry.gatheringDrops && entry.gatheringDrops.length > 0 && (
            <TagPill label={formatMessage(t.detail.homesteadGatheringDropCount, { count: entry.gatheringDrops.length })} />
          )}
          {entry.worldBuffs && entry.worldBuffs.length > 0 && (
            <TagPill label={formatMessage(t.detail.homesteadWorldBuffCount, { count: entry.worldBuffs.length })} />
          )}
        </div>
      )
    }

    return null
  }

  const renderExtraPreview = () => {
    if (entry.module === 'eggs' && entry.hatchPool.length > 0) {
      return (
        <div className="row" style={{ gap: 6, marginTop: 8 }}>
          {entry.hatchPool.map((item) => (
            <EntityLink
              key={item.kiboId}
              kind="kibo"
              id={item.kiboId}
              link={false}
              compact
            />
          ))}
        </div>
      )
    }
    if (entry.module === 'dungeons' && entry.featuredDrops?.length) {
      return (
        <div className="row" style={{ gap: 6, marginTop: 8 }}>
          {entry.featuredDrops.map((drop) => (
            <EntityLink
              key={`${drop.kind}:${drop.refId}`}
              kind={drop.kind}
              id={drop.refId}
              link={false}
              compact
            />
          ))}
        </div>
      )
    }
    if (entry.module === 'gacha' && entry.featuredTargets.length > 0) {
      return (
        <div className="row" style={{ gap: 6, marginTop: 8 }}>
          {entry.featuredTargets.map((target) => (
            <EntityLink
              key={target.id}
              kind={target.kind}
              id={target.id}
              link={false}
              compact
            />
          ))}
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
