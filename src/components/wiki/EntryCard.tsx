import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { CHARACTERS, EQUIPMENT_LIST, ITEMS_LIST, SOULESSENCES_LIST } from '@/data'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { AnyWikiEntry } from '@/types/wiki'
import { ElementBadge, RarityBadge, TagPill } from './WikiBadges'

const ITEM_BY_ID = new Map(ITEMS_LIST.map((item) => [item.id, item]))
const EQUIPMENT_BY_ID = new Map(EQUIPMENT_LIST.map((eq) => [eq.id, eq]))
const CHARACTER_BY_ID = new Map(CHARACTERS.map((char) => [char.id, char]))
const SOULESSENCE_BY_ID = new Map(SOULESSENCES_LIST.map((se) => [se.id, se]))

interface EntryCardProps {
  entry: AnyWikiEntry
}

export function EntryCard({ entry }: EntryCardProps) {
  const { locale, t, localePath } = useI18n()
  const title = resolveLocalizedText(entry.name, locale)
  const summary = resolveLocalizedText(entry.summary, locale)
  const to = localePath(`${entry.module}/${entry.slug}`)
  const isCharacter = entry.module === 'characters'
  const isSoulessence = entry.module === 'soulessences'
  const isGacha = entry.module === 'gacha'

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

  const renderThumbnail = (size: number) => {
    if (!entry.iconUrl) return null
    const cover = isCharacter || isSoulessence || isGacha
    return (
      <div className="thumb" style={{ width: size, height: size, padding: cover ? 0 : 6 }}>
        <img
          src={entry.iconUrl}
          alt={title}
          loading="lazy"
          style={{
            objectFit: cover ? 'cover' : 'contain',
            objectPosition: isCharacter ? 'top' : 'center',
          }}
        />
      </div>
    )
  }

  const renderBadges = () => {
    if (entry.module === 'characters') {
      return (
        <div className="row" style={{ gap: 6 }}>
          {entry.rarity !== undefined && <RarityBadge rarity={entry.rarity} />}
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
          {entry.rarity !== undefined && <RarityBadge rarity={entry.rarity} />}
          <TagPill
            label={entry.profession ? t.professions[entry.profession] : t.detail.soulessenceProfessionAll}
            tone={entry.profession ? 'accent' : 'neutral'}
          />
          {uniqueSubstat && (
            <TagPill
              label={`${resolveLocalizedText(uniqueSubstat.name, locale)} ${
                uniqueSubstat.isRatio
                  ? `${Number((uniqueSubstat.value / 100).toFixed(2))}%`
                  : uniqueSubstat.value.toLocaleString()
              }`}
            />
          )}
        </div>
      )
    }

    if (entry.module === 'equipment') {
      return (
        <div className="row" style={{ gap: 6 }}>
          {entry.rarity !== undefined && <RarityBadge rarity={entry.rarity} />}
          {entry.slot && <TagPill label={t.equipmentSlots[entry.slot]} tone="accent" />}
          {entry.quality && <TagPill label={t.equipmentQualities[entry.quality]} />}
          {entry.setName && <TagPill label={resolveLocalizedText(entry.setName, locale)} />}
        </div>
      )
    }

    if (entry.module === 'items') {
      return (
        <div className="row" style={{ gap: 6 }}>
          {entry.rarity !== undefined && <RarityBadge rarity={entry.rarity} />}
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
      return (
        <div className="row" style={{ gap: 6 }}>
          <TagPill label={t.dungeonCategories[entry.category]} tone="accent" />
          {levelText && <TagPill label={levelText} />}
          <TagPill label={formatMessage(t.detail.stageCountUnit, { count: entry.stages.length })} />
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
          {shown.map((drop) => {
            const linked = drop.kind === 'item' ? ITEM_BY_ID.get(drop.refId) : EQUIPMENT_BY_ID.get(drop.refId)
            const label = linked ? resolveLocalizedText(linked.name, locale) : drop.refId
            return (
              <span key={`${drop.kind}:${drop.refId}`} className="md-pill" style={{ maxWidth: 160 }}>
                {linked?.iconUrl && <img src={linked.iconUrl} alt={label} loading="lazy" style={{ width: 14, height: 14, objectFit: 'contain' }} />}
                <span className="truncate">{label}</span>
              </span>
            )
          })}
          {extra > 0 && <span className="muted" style={{ fontSize: 11 }}>+{extra}</span>}
        </div>
      )
    }
    if (entry.module === 'gacha' && entry.featuredTargets.length > 0) {
      const shown = entry.featuredTargets.slice(0, maxShown)
      const extra = entry.featuredTargets.length - shown.length
      return (
        <div className="row" style={{ gap: 6, marginTop: 8 }}>
          {shown.map((target) => {
            const linked = target.kind === 'character' ? CHARACTER_BY_ID.get(target.id) : SOULESSENCE_BY_ID.get(target.id)
            const label = linked ? resolveLocalizedText(linked.name, locale) : target.id
            return (
              <span key={target.id} className="md-pill" style={{ maxWidth: 160 }}>
                {linked?.iconUrl && <img src={linked.iconUrl} alt={label} loading="lazy" style={{ width: 14, height: 14, objectFit: 'cover', borderRadius: 3 }} />}
                <span className="truncate">★{target.rarity} {label}</span>
              </span>
            )
          })}
          {extra > 0 && <span className="muted" style={{ fontSize: 11 }}>+{extra}</span>}
        </div>
      )
    }
    return null
  }

  return (
    <Link to={to} className="list-row">
      {renderThumbnail(44)}
      <div style={{ minWidth: 0, flex: 1 }}>
        <div className="row" style={{ gap: 8 }}>
          <strong style={{ fontSize: 14 }}>{title}</strong>
          {renderBadges()}
        </div>
        {previewText && (
          <p className="muted truncate" style={{ fontSize: 12, marginTop: 4 }}>
            {previewText}
          </p>
        )}
        {renderExtraPreview()}
      </div>
    </Link>
  )
}
