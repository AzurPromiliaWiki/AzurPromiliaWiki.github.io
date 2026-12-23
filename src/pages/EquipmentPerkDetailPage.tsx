import { ArrowLeft, Layers, Sparkles } from 'lucide-react'
import { Button, Chip, Chips } from 'material/react'
import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { DataTable } from '@/components/wiki/DataTable'
import { DetailHeader } from '@/components/wiki/DetailHeader'
import { InteractiveCard, SectionCard } from '@/components/wiki/SectionCard'
import { InlineEmpty, StatePanel } from '@/components/wiki/StatePanel'
import { RarityPill, RarityThumb, TagPill } from '@/components/wiki/WikiBadges'
import { WikiSection } from '@/components/wiki/WikiSection'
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
      <StatePanel
        icon={<Layers size={28} />}
        title={t.detail.notFoundTitle}
        description={`${t.detail.notFoundDescription}${perkId ? ` (${perkId})` : ''}`}
        action={
          <Button variant="filled" onClick={() => navigate(localePath('equipment/perks'))}>
            <span className="row-nowrap" style={{ gap: 6 }}>
              <ArrowLeft size={16} />
              <span>{t.detail.equipmentPerksTitle}</span>
            </span>
          </Button>
        }
      />
    )
  }

  const maxLevel = perk.levels[perk.levels.length - 1]?.level ?? 1

  return (
    <div className="stack-lg">
      <DetailHeader
        breadcrumbs={[
          { label: t.nav.home, to: localePath() },
          { label: t.modules.equipment.title, to: localePath('equipment') },
          { label: t.detail.equipmentPerksTitle, to: localePath('equipment/perks') },
          { label: title },
        ]}
        leading={
          perk.iconUrl ? (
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
          )
        }
        eyebrow={`${t.modules.equipment.title} / ${t.detail.equipmentPerksTitle}`}
        badges={
          <>
            <TagPill label={`Lv.1–${maxLevel}`} tone="accent" />
            <TagPill
              label={formatMessage(t.detail.equipmentPerksEquipmentCount, { count: matches.length })}
            />
          </>
        }
        title={title}
        subtitle={commonDesc ?? undefined}
      />

      <SectionCard tone="subtle">
        <span className="muted t-body-md">{t.detail.equipmentPerksStackingHint}</span>
      </SectionCard>

      <WikiSection title={`${t.detail.equipmentSkillAllLevels} (Lv.1–${maxLevel})`}>
        <DataTable>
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
                  <td className="mono num" style={{ fontWeight: 500, whiteSpace: 'nowrap' }}>
                    Lv.{lvl.level}
                  </td>
                  <td className="t-body-md">{formattedDesc}</td>
                </tr>
              )
            })}
          </tbody>
        </DataTable>
      </WikiSection>

      <WikiSection
        title={t.detail.equipmentPerksSourcesTitle}
        meta={<span className="md-pill num">{filteredMatches.length}</span>}
        actions={
          availableSlots.length > 1 ? (
            <Chips
              selection="single"
              selectionRequired
              aria-label={t.filters.slot}
              value={selectedSlot}
              onChange={(e) => {
                if (typeof e.detail.value === 'string') setSelectedSlot(e.detail.value)
              }}
              style={{ width: 'auto', maxWidth: '100%', minWidth: 0 }}
            >
              <Chip
                variant="filter"
                value="all"
                label={`${t.filters.filterAll} (${matches.length})`}
              />
              {availableSlots.map((slot) => {
                const cnt = matches.filter((m) => m.equipment.slot === slot).length
                return (
                  <Chip
                    key={slot}
                    variant="filter"
                    value={slot}
                    label={`${t.equipmentSlots[slot]} (${cnt})`}
                  />
                )
              })}
            </Chips>
          ) : undefined
        }
      >
        {filteredMatches.length === 0 ? (
          <InlineEmpty />
        ) : (
          <div className="grid-2" style={{ gap: 12 }}>
            {filteredMatches.map(({ equipment, upgrades }) => {
              const eqName = resolveLocalizedText(equipment.name, locale)
              const setName = equipment.setName
                ? resolveLocalizedText(equipment.setName, locale)
                : undefined
              return (
                <InteractiveCard
                  key={equipment.id}
                  to={localePath(`equipment/${equipment.slug}`)}
                >
                  <div className="row-nowrap" style={{ gap: 12, minWidth: 0 }}>
                    {equipment.iconUrl && <RarityThumb entry={equipment} size={48} />}
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="row" style={{ gap: 6, alignItems: 'center' }}>
                        <h3 className="truncate t-title-sm">{eqName}</h3>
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
                      <span key={`${up.star}:${up.skillLv}`} className="md-pill">
                        <span
                          className="mono num"
                          style={{ fontWeight: 600, color: 'var(--mtrl-sys-color-warning)' }}
                        >
                          {formatMessage(t.detail.equipmentSkillStar, { star: up.star })}
                        </span>
                        <span className="muted">→</span>
                        <span className="mono num" style={{ fontWeight: 500 }}>
                          Lv.{up.skillLv}
                        </span>
                      </span>
                    ))}
                  </div>
                </InteractiveCard>
              )
            })}
          </div>
        )}
      </WikiSection>
    </div>
  )
}
