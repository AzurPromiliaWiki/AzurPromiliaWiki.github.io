import { ChevronDown, Sparkles, Swords } from 'lucide-react'
import { Divider } from 'material/react'
import { useI18n } from '@/contexts/I18nContext'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import { formatStatValue, stripUnityRichText } from '@/components/wiki/detailTextUtils'
import { ElementBadge, StatIcon, TagPill } from '@/components/wiki/WikiBadges'
import type { KiboSectionProps } from './shared'

export function KiboSkillsTab({ entry }: KiboSectionProps) {
  const { locale, t } = useI18n()
  const skills = entry.skills ?? []
  const duel = entry.duel
  const hasCombat = skills.length > 0
  const hasDuel = Boolean(duel && (duel.tags?.length || duel.skills?.length || duel.baseStats?.length))

  if (!hasCombat && !hasDuel) return <p className="muted">{t.detail.noExtraData}</p>

  const roleLabels = t.detail.kiboSkillRoles

  return (
    <div className="stack-lg">
      {hasCombat && (
        <section className="stack">
          <div className="row" style={{ gap: 8 }}>
            <Sparkles size={16} />
            <h2 style={{ fontSize: 16 }}>{t.detail.kiboCombatSkills}</h2>
          </div>

          <div className="stack">
            {skills.map((skill) => {
              const desc = skill.description
                ? stripUnityRichText(resolveLocalizedText(skill.description, locale))
                : ''
              const levels = skill.levels ?? []
              const showLevels = levels.some((lv) => lv.values?.length || lv.petLevel !== undefined)

              return (
                <div key={`${skill.role}-${skill.id}`} className="surface-sub stack-sm">
                  <div className="row-between">
                    <div className="row">
                      {skill.iconUrl && (
                        <div className="thumb" style={{ width: 40, height: 40, padding: 4, background: '#18181b' }}>
                          <img
                            src={skill.iconUrl}
                            alt={resolveLocalizedText(skill.name, locale)}
                            loading="lazy"
                            style={{ objectFit: 'contain' }}
                          />
                        </div>
                      )}
                      <h3 style={{ fontSize: 14 }}>{resolveLocalizedText(skill.name, locale)}</h3>
                      <TagPill label={roleLabels[skill.role] ?? skill.role} tone="accent" />
                      {skill.element && <ElementBadge element={skill.element} />}
                    </div>
                  </div>

                  {desc && <p className="muted pre-line" style={{ fontSize: 14, lineHeight: '20px' }}>{desc}</p>}

                  {showLevels && (
                    <details className="md-accordion">
                      <summary>
                        <span>
                          {t.detail.skillScaling} (Lv.1–{levels[levels.length - 1]?.level})
                        </span>
                        <ChevronDown size={15} />
                      </summary>
                      <div className="md-accordion-body" style={{ padding: 0 }}>
                        <div className="table-wrap" style={{ border: 'none', borderRadius: 0 }}>
                          <table className="md-table">
                            <thead>
                              <tr>
                                <th>{t.detail.level}</th>
                                <th>{t.detail.skillScaling}</th>
                              </tr>
                            </thead>
                            <tbody>
                              {levels.map((lv) => (
                                <tr key={lv.level}>
                                  <td className="mono" style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                                    Lv.{lv.level}
                                    {lv.petLevel !== undefined && (
                                      <span className="muted" style={{ fontWeight: 400, marginLeft: 8, fontSize: 11 }}>
                                        {formatMessage(t.detail.kiboPetLevelUnlock, { level: lv.petLevel })}
                                      </span>
                                    )}
                                  </td>
                                  <td className="mono" style={{ fontSize: 12 }}>
                                    {lv.values && lv.values.length > 0 ? lv.values.join(' / ') : '—'}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </details>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      )}

      {hasDuel && duel && (
        <section className="stack">
          <Divider />
          <div className="row-between">
            <div className="row" style={{ gap: 8 }}>
              <Swords size={16} />
              <h2 style={{ fontSize: 16 }}>{t.detail.kiboDuelSection}</h2>
              {duel.kiboType !== undefined && (
                <TagPill label={`${t.detail.kiboDuelUnitType}: ${duel.kiboType}`} />
              )}
            </div>
            {duel.deployTimeMs !== undefined && duel.deployTimeMs > 0 && (
              <span className="muted mono" style={{ fontSize: 12 }}>
                {t.detail.kiboDuelDeployTime}:{' '}
                {formatMessage(t.detail.secondsUnit, { value: Number((duel.deployTimeMs / 1000).toFixed(2)) })}
              </span>
            )}
          </div>

          {(duel.tags?.length || duel.baseStats?.length) && (
            <div className="surface-sub stack-sm">
              {duel.tags && duel.tags.length > 0 && (
                <div className="stack-sm" style={{ gap: 6 }}>
                  <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.kiboDuelTags}</div>
                  <div className="row" style={{ gap: 8 }}>
                    {duel.tags.map((tag) => (
                      <div
                        key={tag.id}
                        className="md-pill accent"
                        title={tag.description ? resolveLocalizedText(tag.description, locale) : undefined}
                      >
                        {tag.iconUrl && (
                          <img
                            src={tag.iconUrl}
                            alt={resolveLocalizedText(tag.name, locale)}
                            loading="lazy"
                            style={{ width: 16, height: 16, objectFit: 'contain' }}
                          />
                        )}
                        <span>{resolveLocalizedText(tag.name, locale)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {duel.baseStats && duel.baseStats.length > 0 && (
                <div className="stack-sm" style={{ gap: 6 }}>
                  <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.kiboDuelBaseStats}</div>
                  <div className="row" style={{ gap: 6 }}>
                    {duel.baseStats.map((stat) => (
                      <span key={stat.attrId} className="md-pill">
                        <StatIcon attrId={stat.attrId} size={13} />
                        <span>{resolveLocalizedText(stat.name, locale)}</span>
                        <span className="mono">{formatStatValue(stat)}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {duel.skills && duel.skills.length > 0 && (
            <div className="stack">
              {duel.skills.map((skill) => {
                const desc = skill.description
                  ? stripUnityRichText(resolveLocalizedText(skill.description, locale))
                  : ''
                return (
                  <div key={`duel-${skill.role}-${skill.id}`} className="surface-sub stack-sm">
                    <div className="row">
                      {skill.iconUrl && (
                        <div className="thumb" style={{ width: 36, height: 36, padding: 4, background: '#18181b' }}>
                          <img
                            src={skill.iconUrl}
                            alt={resolveLocalizedText(skill.name, locale)}
                            loading="lazy"
                            style={{ objectFit: 'contain' }}
                          />
                        </div>
                      )}
                      <h3 style={{ fontSize: 14 }}>{resolveLocalizedText(skill.name, locale)}</h3>
                      <TagPill label={roleLabels[skill.role] ?? skill.role} tone="accent" />
                      {skill.element && <ElementBadge element={skill.element} />}
                    </div>
                    {desc && <p className="muted pre-line" style={{ fontSize: 14, lineHeight: '20px' }}>{desc}</p>}
                    {skill.values && skill.values.length > 0 && (
                      <div className="mono muted" style={{ fontSize: 12 }}>
                        {skill.values.join(' / ')}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
