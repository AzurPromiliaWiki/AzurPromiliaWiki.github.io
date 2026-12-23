import { useMemo } from 'react'
import { PageHeader } from '@/components/wiki/PageHeader'
import { InteractiveCard } from '@/components/wiki/SectionCard'
import { TagPill } from '@/components/wiki/WikiBadges'
import { useI18n } from '@/contexts/I18nContext'
import { EQUIPMENT_LIST, EQUIPMENT_SYSTEM } from '@/data'
import { usePageSeo } from '@/hooks/usePageSeo'
import { formatMessage, resolveLocalizedText } from '@/i18n'

function interpolateParams(template: string, params: string[]): string {
  return template.replace(/\{(\d+)\}/g, (_match, idxStr: string) => {
    const idx = Number(idxStr)
    return params[idx] ?? `{${idxStr}}`
  })
}

const EQUIPMENT_COUNT_BY_PERK_ID: ReadonlyMap<number, number> = (() => {
  const map = new Map<number, number>()
  for (const eq of EQUIPMENT_LIST) {
    const seen = new Set<number>()
    for (const se of eq.skillEntries ?? []) {
      if (seen.has(se.skillEntryId)) continue
      seen.add(se.skillEntryId)
      map.set(se.skillEntryId, (map.get(se.skillEntryId) ?? 0) + 1)
    }
  }
  return map
})()

export function EquipmentPerksPage() {
  const { locale, t, localePath } = useI18n()

  const perks = EQUIPMENT_SYSTEM.skillEntryDefinitions

  const breadcrumbs = useMemo(
    () => [
      { name: t.site.name, path: '' },
      { name: t.modules.equipment.title, path: 'equipment' },
      { name: t.detail.equipmentPerksTitle, path: 'equipment/perks' },
    ],
    [t.detail.equipmentPerksTitle, t.modules.equipment.title, t.site.name],
  )

  usePageSeo({
    title: `${t.detail.equipmentPerksTitle} · ${t.modules.equipment.title}`,
    description: t.detail.equipmentPerksDescription,
    path: 'equipment/perks',
    breadcrumbs,
  })

  return (
    <div>
      <PageHeader
        module="equipment"
        category={t.modules.equipment.category}
        title={t.detail.equipmentPerksTitle}
        description={t.detail.equipmentPerksDescription}
        breadcrumbs={[
          { label: t.nav.home, to: localePath() },
          { label: t.modules.equipment.title, to: localePath('equipment') },
          { label: t.detail.equipmentPerksTitle },
        ]}
      />

      <div className="grid-2" style={{ gap: 12 }}>
        {perks.map((perk) => {
          const name = resolveLocalizedText(perk.name, locale)
          const commonDesc = perk.commonDesc
            ? resolveLocalizedText(perk.commonDesc, locale)
            : undefined
          const maxLv = perk.levels[perk.levels.length - 1]?.level ?? 1
          const eqCount = EQUIPMENT_COUNT_BY_PERK_ID.get(perk.skillEntryId) ?? 0
          const firstLv = perk.levels[0]
          const lastLv = perk.levels[perk.levels.length - 1]
          const previewText =
            commonDesc ??
            (firstLv
              ? interpolateParams(
                  resolveLocalizedText(firstLv.description, locale) ?? '',
                  firstLv.params,
                )
              : undefined)

          return (
            <InteractiveCard
              key={perk.skillEntryId}
              to={localePath(`equipment/perks/${perk.skillEntryId}`)}
            >
              <div className="row-between" style={{ gap: 8, alignItems: 'flex-start' }}>
                <div className="row-nowrap" style={{ gap: 10, minWidth: 0 }}>
                  {perk.iconUrl && (
                    <img
                      src={perk.iconUrl}
                      alt={name ?? ''}
                      loading="lazy"
                      style={{ width: 36, height: 36, objectFit: 'contain', flexShrink: 0 }}
                    />
                  )}
                  <div style={{ minWidth: 0 }}>
                    <h2 className="t-title-sm">{name}</h2>
                    {previewText && (
                      <div className="muted t-body-sm" style={{ marginTop: 2 }}>
                        {previewText}
                      </div>
                    )}
                  </div>
                </div>
                <div className="row" style={{ gap: 4, flexShrink: 0 }}>
                  <TagPill label={`Lv.1–${maxLv}`} tone="accent" />
                  <TagPill
                    label={formatMessage(t.detail.equipmentPerksEquipmentCount, { count: eqCount })}
                  />
                </div>
              </div>

              {firstLv && lastLv && firstLv.level !== lastLv.level && (
                <div className="row muted t-body-sm" style={{ gap: 8 }}>
                  <span>
                    <strong className="mono num">Lv.{firstLv.level}</strong>:{' '}
                    {interpolateParams(
                      resolveLocalizedText(firstLv.description, locale) ?? '',
                      firstLv.params,
                    )}
                  </span>
                  <span>→</span>
                  <span>
                    <strong className="mono num">Lv.{lastLv.level}</strong>:{' '}
                    {interpolateParams(
                      resolveLocalizedText(lastLv.description, locale) ?? '',
                      lastLv.params,
                    )}
                  </span>
                </div>
              )}
            </InteractiveCard>
          )
        })}
      </div>
    </div>
  )
}
