import { ArrowLeft, ChevronRight, Layers, Sparkles } from 'lucide-react'
import { Button, ButtonGroup, ButtonGroupItem, Divider } from 'material/react'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { RarityPill, RarityThumb, TagPill } from '@/components/wiki/WikiBadges'
import { useI18n } from '@/contexts/I18nContext'
import { EQUIPMENT_LIST, EQUIPMENT_SYSTEM } from '@/data'
import { usePageSeo } from '@/hooks/usePageSeo'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { EquipmentEntry, EquipmentSkillEntryUpgrade, EquipmentSlotKey } from '@/types/wiki'

function interpolateParams(template: string, params: string[]): string {
  return template.replace(/\{(\d+)\}/g, (_match, idxStr: string) => {
    const idx = Number(idxStr)
    return params[idx] ?? `{${idxStr}}`
  })
}

interface EquipmentPerkMatch {
  equipment: EquipmentEntry
  upgrades: EquipmentSkillEntryUpgrade[]
  maxSkillLv: number
}

export function EquipmentPerkDetailPage() {
  const { perkId } = useParams<{ perkId: string }>()
  const { locale, t, localePath } = useI18n()
  const navigate = useNavigate()
  const [selectedSlot, setSelectedSlot] = useState<string>('all')

  const numericId = Number(perkId)
  const perk = useMemo(
    () =>
      Number.isFinite(numericId)
        ? EQUIPMENT_SYSTEM.skillEntryDefinitions.find((d) => d.skillEntryId === numericId)
        : undefined,
    [numericId],
  )

  const matches = useMemo<EquipmentPerkMatch[]>(() => {
    if (!perk) return []
    const list: EquipmentPerkMatch[] = []
    for (const eq of EQUIPMENT_LIST) {
      const upgrades: EquipmentSkillEntryUpgrade[] = []
      for (const se of eq.skillEntries ?? []) {
        if (se.skillEntryId === perk.skillEntryId) {
          upgrades.push(...se.upgrades)
        }
      }
      if (upgrades.length === 0) continue
      upgrades.sort((a, b) => a.star - b.star || a.skillLv - b.skillLv)
      const maxSkillLv = upgrades[upgrades.length - 1]?.skillLv ?? 1
      list.push({ equipment: eq, upgrades, maxSkillLv })
    }
    return list.sort(
      (a, b) =>
        (b.equipment.rarity ?? 0) - (a.equipment.rarity ?? 0) ||
        b.maxSkillLv - a.maxSkillLv ||
        (a.equipment.gameId ?? 0) - (b.equipment.gameId ?? 0),
    )
  }, [perk])

  const availableSlots = useMemo<EquipmentSlotKey[]>(() => {
    const set = new Set<EquipmentSlotKey>()
    for (const m of matches) {
      if (m.equipment.slot) set.add(m.equipment.slot)
    }
    return [...set]
  }, [matches])

  const filteredMatches = useMemo(() => {
    if (selectedSlot === 'all') return matches
    return matches.filter((m) => m.equipment.slot === selectedSlot)
  }, [matches, selectedSlot])

  const title = (perk ? resolveLocalizedText(perk.name, locale) : null) ?? t.detail.notFoundTitle
  const commonDesc = perk?.commonDesc ? resolveLocalizedText(perk.commonDesc, locale) : undefined

  const breadcrumbs = useMemo(
    () => [
      { name: t.site.name, path: '' },
      { name: t.modules.equipment.title, path: 'equipment' },
      { name: t.detail.equipmentPerksTitle, path: 'equipment/perks' },
      ...(perk ? [{ name: title, path: `equipment/perks/${perk.skillEntryId}` }] : []),
    ],
    [perk, t.detail.equipmentPerksTitle, t.modules.equipment.title, t.site.name, title],
  )

  usePageSeo({
    title: `${title} · ${t.detail.equipmentPerksTitle}`,
    description: commonDesc || t.detail.equipmentPerksDescription,
    path: perk ? `equipment/perks/${perk.skillEntryId}` : 'equipment/perks',
    image: perk?.iconUrl,
    breadcrumbs,
    noindex: !perk,
  })

  if (!perk) {
    return (
      <div className="stack" style={{ alignItems: 'center', textAlign: 'center', padding: '56px 16px' }}>
        <span className="icon-box" style={{ width: 56, height: 56 }}>
          <Layers size={28} />
        </span>
        <h1 style={{ fontSize: 22, lineHeight: '28px', fontWeight: 400 }}>{t.detail.notFoundTitle}</h1>
        <p className="muted" style={{ fontSize: 14, lineHeight: '20px', maxWidth: 440 }}>
          {t.detail.notFoundDescription}
          {perkId ? ` (${perkId})` : ''}
        </p>
        <Button variant="filled" onClick={() => navigate(localePath('equipment/perks'))}>
          <span className="row-nowrap" style={{ gap: 6 }}>
            <ArrowLeft size={16} />
            <span>{t.detail.equipmentPerksTitle}</span>
          </span>
        </Button>
      </div>
    )
  }

  const maxLevel = perk.levels[perk.levels.length - 1]?.level ?? 1

  return (
    <div className="stack-lg">
      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <Link to={localePath()}>{t.nav.home}</Link>
        <ChevronRight size={14} />
        <Link to={localePath('equipment')}>{t.modules.equipment.title}</Link>
        <ChevronRight size={14} />
        <Link to={localePath('equipment/perks')}>{t.detail.equipmentPerksTitle}</Link>
        <ChevronRight size={14} />
        <span>{title}</span>
      </nav>

      <div>
        <div className="row-nowrap" style={{ paddingBottom: 16, alignItems: 'flex-start', gap: 16 }}>
          {perk.iconUrl ? (
            <span className="icon-box" style={{ width: 56, height: 56, padding: 8 }}>
              <img
                src={perk.iconUrl}
                alt={title}
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            </span>
          ) : (
            <span className="icon-box" style={{ width: 56, height: 56 }}>
              <Sparkles size={24} />
            </span>
          )}
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="row" style={{ gap: 8 }}>
              <span
                className="primary-text"
                style={{ fontSize: 12, lineHeight: '16px', fontWeight: 500, letterSpacing: '0.5px' }}
              >
                {t.modules.equipment.title} / {t.detail.equipmentPerksTitle}
              </span>
              <TagPill label={`Lv.1–${maxLevel}`} tone="accent" />
              <TagPill
                label={formatMessage(t.detail.equipmentPerksEquipmentCount, { count: matches.length })}
              />
            </div>
            <h1 style={{ fontSize: 28, lineHeight: '36px', fontWeight: 400, marginTop: 4 }}>{title}</h1>
            {commonDesc && (
              <p className="muted" style={{ fontSize: 14, marginTop: 6 }}>
                {commonDesc}
              </p>
            )}
          </div>
        </div>
        <Divider />
      </div>

      <div className="surface-sub" style={{ fontSize: 13, lineHeight: 1.6 }}>
        <span className="muted">{t.detail.equipmentPerksStackingHint}</span>
      </div>

      <section className="stack-sm">
        <h2 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 600 }}>
          {t.detail.equipmentSkillAllLevels} (Lv.1–{maxLevel})
        </h2>
        <div className="table-wrap">
          <table className="md-table">
            <thead>
              <tr>
                <th style={{ width: 88 }}>{t.detail.level}</th>
                <th>{t.detail.equipmentSkillEffect}</th>
              </tr>
            </thead>
            <tbody>
              {perk.levels.map((lvl) => {
                const rawDesc = resolveLocalizedText(lvl.description, locale)
                const formattedDesc = rawDesc
                  ? interpolateParams(rawDesc, lvl.params)
                  : lvl.params.join(' / ')
                return (
                  <tr key={lvl.level}>
                    <td className="mono" style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                      Lv.{lvl.level}
                    </td>
                    <td style={{ fontSize: 13 }}>{formattedDesc}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      <Divider />

      <section className="stack">
        <div className="row-between" style={{ gap: 12, flexWrap: 'wrap' }}>
          <h2 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 600 }}>
            {t.detail.equipmentPerksSourcesTitle} ({filteredMatches.length})
          </h2>

          {availableSlots.length > 1 && (
            <ButtonGroup
              variant="outlined"
              selection="single"
              required
              value={selectedSlot}
              onChange={(e) => {
                if (typeof e.detail.value === 'string') setSelectedSlot(e.detail.value)
              }}
            >
              <ButtonGroupItem value="all" label={`${t.filters.filterAll} (${matches.length})`} />
              {availableSlots.map((slot) => {
                const cnt = matches.filter((m) => m.equipment.slot === slot).length
                return (
                  <ButtonGroupItem
                    key={slot}
                    value={slot}
                    label={`${t.equipmentSlots[slot]} (${cnt})`}
                  />
                )
              })}
            </ButtonGroup>
          )}
        </div>

        {filteredMatches.length === 0 ? (
          <p className="muted">{t.detail.noExtraData}</p>
        ) : (
          <div className="grid-2" style={{ gap: 12 }}>
            {filteredMatches.map(({ equipment, upgrades }) => {
              const eqName = resolveLocalizedText(equipment.name, locale)
              const setName = equipment.setName
                ? resolveLocalizedText(equipment.setName, locale)
                : undefined
              return (
                <Link
                  key={equipment.id}
                  to={localePath(`equipment/${equipment.slug}`)}
                  className="card-link"
                  style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
                >
                  <div className="row-nowrap" style={{ gap: 12, minWidth: 0 }}>
                    {equipment.iconUrl && <RarityThumb entry={equipment} size={48} />}
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="row" style={{ gap: 6, alignItems: 'center' }}>
                        <span className="truncate" style={{ fontSize: 14, fontWeight: 600 }}>
                          {eqName}
                        </span>
                        {equipment.rarity !== undefined && <RarityPill rarity={equipment.rarity} />}
                      </div>
                      <div className="row" style={{ gap: 6, marginTop: 4 }}>
                        {equipment.slot && (
                          <TagPill label={t.equipmentSlots[equipment.slot]} tone="accent" />
                        )}
                        {setName && <TagPill label={setName} />}
                      </div>
                    </div>
                  </div>

                  <div className="row" style={{ gap: 6 }}>
                    {upgrades.map((up) => (
                      <span
                        key={`${up.star}:${up.skillLv}`}
                        className="md-pill"
                        style={{ fontSize: 12 }}
                      >
                        <span
                          className="mono"
                          style={{ fontWeight: 700, color: 'var(--mtrl-sys-color-warning)' }}
                        >
                          {formatMessage(t.detail.equipmentSkillStar, { star: up.star })}
                        </span>
                        <span className="muted">→</span>
                        <span className="mono" style={{ fontWeight: 600 }}>
                          Lv.{up.skillLv}
                        </span>
                      </span>
                    ))}
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
