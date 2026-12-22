import { ChevronRight } from 'lucide-react'
import { Divider, TextField } from 'material/react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/wiki/PageHeader'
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
  const [query, setQuery] = useState('')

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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return perks
    return perks.filter((perk) => {
      const name = resolveLocalizedText(perk.name, locale).toLowerCase()
      const common = perk.commonDesc
        ? resolveLocalizedText(perk.commonDesc, locale).toLowerCase()
        : ''
      const firstLv = perk.levels[0]
      const firstDesc = firstLv
        ? interpolateParams(resolveLocalizedText(firstLv.description, locale), firstLv.params).toLowerCase()
        : ''
      return name.includes(q) || common.includes(q) || firstDesc.includes(q)
    })
  }, [locale, perks, query])

  return (
    <div className="stack-lg">
      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <Link to={localePath()}>{t.nav.home}</Link>
        <ChevronRight size={14} />
        <Link to={localePath('equipment')}>{t.modules.equipment.title}</Link>
        <ChevronRight size={14} />
        <span>{t.detail.equipmentPerksTitle}</span>
      </nav>

      <PageHeader
        category={t.modules.equipment.category}
        title={t.detail.equipmentPerksTitle}
        description={t.detail.equipmentPerksDescription}
        module="equipment"
      />

      <div style={{ maxWidth: 360 }}>
        <TextField
          variant="outlined"
          label={t.detail.equipmentPerksSearchPlaceholder}
          value={query}
          onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
        />
      </div>

      <Divider />

      <div className="grid-2" style={{ gap: 12 }}>
        {filtered.map((perk) => {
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
              ? interpolateParams(resolveLocalizedText(firstLv.description, locale), firstLv.params)
              : undefined)

          return (
            <Link
              key={perk.skillEntryId}
              to={localePath(`equipment/perks/${perk.skillEntryId}`)}
              className="card-link"
              style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
            >
              <div className="row-between" style={{ gap: 8, alignItems: 'flex-start' }}>
                <div className="row-nowrap" style={{ gap: 10, minWidth: 0 }}>
                  {perk.iconUrl && (
                    <img
                      src={perk.iconUrl}
                      alt={name}
                      loading="lazy"
                      style={{ width: 36, height: 36, objectFit: 'contain', flexShrink: 0 }}
                    />
                  )}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 15, fontWeight: 600 }}>{name}</div>
                    {previewText && (
                      <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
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
                <div className="row muted" style={{ gap: 8, fontSize: 12 }}>
                  <span>
                    <strong className="mono">Lv.{firstLv.level}</strong>:{' '}
                    {interpolateParams(resolveLocalizedText(firstLv.description, locale), firstLv.params)}
                  </span>
                  <span>→</span>
                  <span>
                    <strong className="mono">Lv.{lastLv.level}</strong>:{' '}
                    {interpolateParams(resolveLocalizedText(lastLv.description, locale), lastLv.params)}
                  </span>
                </div>
              )}
            </Link>
          )
        })}
      </div>
    </div>
  )
}
