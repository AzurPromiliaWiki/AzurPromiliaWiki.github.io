import { ChevronDown } from 'lucide-react'
import { useI18n } from '@/contexts/I18nContext'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import { stripUnityRichText } from '@/components/wiki/detailTextUtils'
import { ElementBadge, ItemStackList, TagPill } from '@/components/wiki/WikiBadges'
import type { CharacterSectionProps } from './shared'

export function CharacterSkillsTab({ entry }: CharacterSectionProps) {
  const { locale, t } = useI18n()
  const skills = entry.skills ?? []
  if (skills.length === 0) return <p className="muted">{t.detail.noExtraData}</p>

  const skillRoleMap = t.skillRoles as Record<string, string>

  return (
    <div className="stack">
      {skills.map((skill) => {
        const roleLabel = skillRoleMap[skill.role] ?? skill.role
        const description = skill.description
          ? stripUnityRichText(resolveLocalizedText(skill.description, locale))
          : ''
        const levelsWithData = (skill.levels ?? []).filter(
          (lv) => (lv.values && lv.values.length > 0) || lv.goldCost || (lv.items && lv.items.length > 0),
        )

        return (
          <div key={skill.id} className="surface-sub stack-sm">
            <div className="row-between">
              <div className="row">
                {skill.iconUrl && (
                  <div className="thumb" style={{ width: 40, height: 40, padding: 4, background: '#18181b' }}>
                    <img src={skill.iconUrl} alt={resolveLocalizedText(skill.name, locale)} loading="lazy" style={{ objectFit: 'contain' }} />
                  </div>
                )}
                <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{resolveLocalizedText(skill.name, locale)}</h3>
                <TagPill label={roleLabel} tone="accent" />
                {skill.element && <ElementBadge element={skill.element} />}
              </div>
              <div className="row muted" style={{ fontSize: 12 }}>
                {skill.cooldownMs !== undefined && skill.cooldownMs > 0 && (
                  <span>
                    {t.detail.cooldown}:{' '}
                    {formatMessage(t.detail.secondsUnit, { value: Number((skill.cooldownMs / 1000).toFixed(1)) })}
                  </span>
                )}
                {skill.spCost !== undefined && skill.spCost > 0 && (
                  <span>{t.detail.spCost}: {skill.spCost}</span>
                )}
                {skill.maxLevel !== undefined && (
                  <span>{t.detail.maxSkillLevel}: Lv.{skill.maxLevel}</span>
                )}
              </div>
            </div>

            {description && (
              <p className="muted pre-line" style={{ fontSize: 14, lineHeight: '20px' }}>{description}</p>
            )}

            {levelsWithData.length > 0 && (
              <details className="md-accordion">
                <summary>
                  <span>
                    {t.detail.skillScaling} (Lv.1–{levelsWithData[levelsWithData.length - 1]?.level})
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
                          <th>{t.detail.cost}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {levelsWithData.map((lv) => (
                          <tr key={lv.level}>
                            <td className="mono" style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>Lv.{lv.level}</td>
                            <td className="mono" style={{ fontSize: 12 }}>
                              {lv.values && lv.values.length > 0 ? lv.values.join(' / ') : '—'}
                            </td>
                            <td>
                              <ItemStackList
                                items={[
                                  ...(lv.goldCost !== undefined && lv.goldCost > 0
                                    ? [{ itemId: 'currency-2', amount: lv.goldCost }]
                                    : []),
                                  ...(lv.items ?? []),
                                ]}
                              />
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
  )
}
