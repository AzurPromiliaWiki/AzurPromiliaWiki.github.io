import { Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import { ModuleIcon } from '@/components/wiki/ModuleIcon'
import { ElementBadge, RarityThumb, TagPill } from '@/components/wiki/WikiBadges'
import { EQUIPMENT_BY_ID, KIBO_BY_ID, SOULESSENCE_BY_ID } from '@/data/indexes'
import type { CharacterSectionProps } from './shared'

export function CharacterBuildsTab({ entry }: CharacterSectionProps) {
  const { locale, localePath, t } = useI18n()
  const builds = entry.recommendedEquipment ?? []
  const soulessences = entry.recommendedSoulessences ?? []
  const kiboIds = entry.recommendedKiboIds ?? []

  if (builds.length === 0 && soulessences.length === 0 && kiboIds.length === 0) {
    return <p className="muted">{t.detail.noExtraData}</p>
  }

  return (
    <div className="stack-lg">
      {soulessences.length > 0 && (
        <section className="stack-sm">
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.recommendedSoulessences}</h3>
          <div className="grid-2">
            {soulessences.map((se) => {
              const linked = SOULESSENCE_BY_ID.get(se.id)
              const label = resolveLocalizedText(linked?.name ?? se.name, locale)
              const inner = (
                <div className="row-between">
                  <div className="row-nowrap" style={{ minWidth: 0 }}>
                    {linked?.iconUrl ? (
                      <RarityThumb entry={linked} size={36} padding={3} />
                    ) : (
                      <Sparkles size={16} />
                    )}
                    <span className="truncate" style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500 }}>{label}</span>
                  </div>
                  {se.isPrimary && (
                    <div className="row" style={{ gap: 6 }}>
                      <TagPill label={t.detail.primaryRecommendation} tone="accent" />
                    </div>
                  )}
                </div>
              )
              return linked ? (
                <Link key={se.id} to={localePath(`soulessences/${linked.slug}`)} className="card-link" style={{ padding: 10 }}>
                  {inner}
                </Link>
              ) : (
                <div key={se.id} className="surface-sub" style={{ padding: 10 }}>{inner}</div>
              )
            })}
          </div>
        </section>
      )}

      {builds.length > 0 && (
        <section className="stack-sm">
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.recommendedEquipmentTab}</h3>
          <div className="grid-2">
          {builds.map((build) => {
            const setNames: string[] = []
            for (const eqId of build.equipmentIds) {
              const eq = EQUIPMENT_BY_ID.get(eqId)
              if (!eq?.setName) continue
              const name = resolveLocalizedText(eq.setName, locale)
              if (name && !setNames.includes(name)) setNames.push(name)
            }
            return (
              <div key={build.caseId} className="surface-sub stack-sm">
                <div className="row-between">
                  <div className="row" style={{ gap: 8 }}>
                    <h4 style={{ fontSize: 14 }}>{resolveLocalizedText(build.name, locale)}</h4>
                    {setNames.map((setName) => (
                      <TagPill key={setName} label={setName} />
                    ))}
                  </div>
                  <TagPill
                    label={formatMessage(t.detail.recommendedStarSenseLevel, { level: build.recommendedLevel })}
                    tone="accent"
                  />
                </div>
                <div className="row" style={{ gap: 10 }}>
                  {build.equipmentIds.map((eqId) => {
                    const eq = EQUIPMENT_BY_ID.get(eqId)
                    if (!eq) {
                      return (
                        <div key={eqId} className="thumb muted mono" style={{ width: 52, height: 52, fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 4 }}>
                          {eqId}
                        </div>
                      )
                    }
                    const eqName = resolveLocalizedText(eq.name, locale)
                    return (
                      <Link
                        key={eqId}
                        to={localePath(`equipment/${eq.slug}`)}
                        aria-label={eqName}
                        title={eqName}
                        style={{ display: 'inline-flex', borderRadius: 12 }}
                      >
                        <RarityThumb
                          entry={eq}
                          size={52}
                          padding={5}
                          fallback={<ModuleIcon module="equipment" size={22} />}
                        />
                      </Link>
                    )
                  })}
                </div>
              </div>
            )
          })}
          </div>
        </section>
      )}

      {kiboIds.length > 0 && (
        <section className="stack-sm">
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.recommendedKibo}</h3>
          <div className="grid-2">
            {kiboIds.map((kiboId) => {
              const kibo = KIBO_BY_ID.get(kiboId)
              if (!kibo) return <div key={kiboId} className="surface-sub mono muted" style={{ fontSize: 12 }}>{kiboId}</div>
              const kiboName = resolveLocalizedText(kibo.name, locale)
              const codexLabel =
                kibo.codexNumber !== undefined
                  ? `#${String(kibo.codexNumber).padStart(3, '0')}${kibo.codexSuffix ?? ''}`
                  : undefined
              return (
                <Link key={kiboId} to={localePath(`kibo/${kibo.slug}`)} className="card-link" style={{ padding: 10 }}>
                  <div className="row-nowrap">
                    <div className="thumb" style={{ width: 44, height: 44, padding: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {kibo.iconUrl ? (
                        <img src={kibo.iconUrl} alt={kiboName} loading="lazy" style={{ objectFit: 'contain' }} />
                      ) : (
                        <ModuleIcon module="kibo" size={20} />
                      )}
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="row" style={{ gap: 6 }}>
                        {codexLabel && <span className="mono muted" style={{ fontSize: 11 }}>{codexLabel}</span>}
                        <strong className="truncate" style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500 }}>{kiboName}</strong>
                      </div>
                      {kibo.elements && kibo.elements.length > 0 && (
                        <div className="row" style={{ gap: 4, marginTop: 4 }}>
                          {kibo.elements.map((el) => <ElementBadge key={el} element={el} />)}
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
