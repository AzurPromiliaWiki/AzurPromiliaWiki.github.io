import { Sparkles, Swords } from 'lucide-react'
import { DataTable } from '@/components/wiki/DataTable'
import { formatStatValue, stripUnityRichText } from '@/components/wiki/detailTextUtils'
import { SectionCard } from '@/components/wiki/SectionCard'
import { InlineEmpty } from '@/components/wiki/StatePanel'
import { ElementBadge, StatIcon, TagPill } from '@/components/wiki/WikiBadges'
import { FieldGroup, WikiSection } from '@/components/wiki/WikiSection'
import { useI18n } from '@/contexts/I18nContext'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { KiboSectionProps } from './shared'

export function KiboSkillsTab({ entry }: KiboSectionProps) {
  const { locale, t } = useI18n()
  const skills = entry.skills ?? []
  const duel = entry.duel
  const hasCombat = skills.length > 0
  const hasDuel = Boolean(duel && (duel.tags?.length || duel.skills?.length || duel.baseStats?.length))

  if (!hasCombat && !hasDuel) return <InlineEmpty />

  const roleLabels = t.detail.kiboSkillRoles

  return (
    <div className="stack-lg">
      {hasCombat && (
        <WikiSection
          title={t.detail.kiboCombatSkills}
          meta={<Sparkles size={16} className="muted" aria-hidden="true" />}
        >
          <div className="stack">
            {skills.map((skill) => {
              const desc = skill.description
                ? stripUnityRichText(resolveLocalizedText(skill.description, locale) ?? '')
                : ''
              const levels = skill.levels ?? []
              const showLevels = levels.some((lv) => lv.values?.length || lv.petLevel !== undefined)

              return (
                <SectionCard
                  key={`${skill.role}-${skill.id}`}
                  title={resolveLocalizedText(skill.name, locale) ?? undefined}
                  leading={
                    skill.iconUrl ? (
                      <div
                        className="thumb icon-backdrop"
                        style={{ width: 40, height: 40, padding: 4 }}
                      >
                        <img
                          src={skill.iconUrl}
                          alt={resolveLocalizedText(skill.name, locale) ?? ''}
                          loading="lazy"
                          style={{ objectFit: 'contain' }}
                        />
                      </div>
                    ) : undefined
                  }
                  badges={
                    <>
                      <TagPill label={roleLabels[skill.role] ?? skill.role} tone="accent" />
                      {skill.element && <ElementBadge element={skill.element} />}
                    </>
                  }
                >
                  {desc && <p className="muted t-body-md pre-line">{desc}</p>}

                  {showLevels && (
                    <DataTable embedded>
                      <thead>
                        <tr>
                          <th>{t.detail.level}</th>
                          <th>{t.detail.skillScaling}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {levels.map((lv) => (
                          <tr key={lv.level}>
                            <td className="mono num" style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                              Lv.{lv.level}
                              {lv.petLevel !== undefined && (
                                <span
                                  className="muted t-label-sm"
                                  style={{ fontWeight: 400, marginLeft: 8 }}
                                >
                                  {formatMessage(t.detail.kiboPetLevelUnlock, { level: lv.petLevel })}
                                </span>
                              )}
                            </td>
                            <td className="mono num t-body-sm">
                              {lv.values && lv.values.length > 0 ? lv.values.join(' / ') : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </DataTable>
                  )}
                </SectionCard>
              )
            })}
          </div>
        </WikiSection>
      )}

      {hasDuel && duel && (
        <WikiSection
          title={t.detail.kiboDuelSection}
          level={hasCombat ? 'major' : 'section'}
          meta={
            <>
              <Swords size={16} className="muted" aria-hidden="true" />
              {duel.kiboType !== undefined && (
                <TagPill label={`${t.detail.kiboDuelUnitType}: ${duel.kiboType}`} />
              )}
            </>
          }
          actions={
            duel.deployTimeMs !== undefined && duel.deployTimeMs > 0 ? (
              <span className="muted mono num t-label-md">
                {t.detail.kiboDuelDeployTime}:{' '}
                {formatMessage(t.detail.secondsUnit, {
                  value: Number((duel.deployTimeMs / 1000).toFixed(2)),
                })}
              </span>
            ) : undefined
          }
        >
          {(duel.tags?.length || duel.baseStats?.length) && (
            <SectionCard>
              {duel.tags && duel.tags.length > 0 && (
                <FieldGroup label={t.detail.kiboDuelTags}>
                  <div className="row" style={{ gap: 6 }}>
                    {duel.tags.map((tag) => (
                      <div
                        key={tag.id}
                        className="md-pill accent"
                        title={resolveLocalizedText(tag.description, locale) ?? undefined}
                      >
                        {tag.iconUrl && (
                          <img
                            src={tag.iconUrl}
                            alt={resolveLocalizedText(tag.name, locale) ?? ''}
                            loading="lazy"
                            style={{ width: 16, height: 16, objectFit: 'contain' }}
                          />
                        )}
                        <span>{resolveLocalizedText(tag.name, locale)}</span>
                      </div>
                    ))}
                  </div>
                </FieldGroup>
              )}

              {duel.baseStats && duel.baseStats.length > 0 && (
                <FieldGroup label={t.detail.kiboDuelBaseStats}>
                  <div className="row" style={{ gap: 6 }}>
                    {duel.baseStats.map((stat) => (
                      <span key={stat.attrId} className="md-pill">
                        <StatIcon attrId={stat.attrId} size={13} />
                        <span>{resolveLocalizedText(stat.name, locale)}</span>
                        <span className="mono num">{formatStatValue(stat)}</span>
                      </span>
                    ))}
                  </div>
                </FieldGroup>
              )}
            </SectionCard>
          )}

          {duel.skills && duel.skills.length > 0 && (
            <div className="stack">
              {duel.skills.map((skill) => {
                const desc = skill.description
                  ? stripUnityRichText(resolveLocalizedText(skill.description, locale) ?? '')
                  : ''
                return (
                  <SectionCard
                    key={`duel-${skill.role}-${skill.id}`}
                    title={resolveLocalizedText(skill.name, locale) ?? undefined}
                    leading={
                      skill.iconUrl ? (
                        <div
                          className="thumb icon-backdrop"
                          style={{ width: 36, height: 36, padding: 4 }}
                        >
                          <img
                            src={skill.iconUrl}
                            alt={resolveLocalizedText(skill.name, locale) ?? ''}
                            loading="lazy"
                            style={{ objectFit: 'contain' }}
                          />
                        </div>
                      ) : undefined
                    }
                    badges={
                      <>
                        <TagPill label={roleLabels[skill.role] ?? skill.role} tone="accent" />
                        {skill.element && <ElementBadge element={skill.element} />}
                      </>
                    }
                  >
                    {desc && <p className="muted t-body-md pre-line">{desc}</p>}
                    {skill.values && skill.values.length > 0 && (
                      <div className="mono num muted t-body-sm">{skill.values.join(' / ')}</div>
                    )}
                  </SectionCard>
                )
              })}
            </div>
          )}
        </WikiSection>
      )}
    </div>
  )
}
