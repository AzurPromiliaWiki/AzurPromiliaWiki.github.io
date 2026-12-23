import { DataTable } from '@/components/wiki/DataTable'
import { stripUnityRichText } from '@/components/wiki/detailTextUtils'
import { SectionCard } from '@/components/wiki/SectionCard'
import { InlineEmpty } from '@/components/wiki/StatePanel'
import { ElementBadge, ItemStackList, TagPill } from '@/components/wiki/WikiBadges'
import { useI18n } from '@/contexts/I18nContext'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { CharacterSectionProps } from './shared'

export function CharacterSkillsTab({ entry }: CharacterSectionProps) {
  const { locale, t } = useI18n()
  const skills = entry.skills ?? []
  if (skills.length === 0) return <InlineEmpty />

  const skillRoleMap = t.skillRoles as Record<string, string>

  return (
    <div className="stack">
      {skills.map((skill) => {
        const roleLabel = skillRoleMap[skill.role] ?? skill.role
        const description = skill.description
          ? stripUnityRichText(resolveLocalizedText(skill.description, locale) ?? '')
          : ''
        const levelsWithData = (skill.levels ?? []).filter(
          (lv) =>
            (lv.values && lv.values.length > 0) ||
            lv.goldCost ||
            (lv.items && lv.items.length > 0),
        )

        return (
          <SectionCard
            key={skill.id}
            title={resolveLocalizedText(skill.name, locale) ?? undefined}
            leading={
              skill.iconUrl ? (
                <div className="thumb icon-backdrop" style={{ width: 40, height: 40, padding: 4 }}>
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
                <TagPill label={roleLabel} tone="accent" />
                {skill.element && <ElementBadge element={skill.element} />}
              </>
            }
            actions={
              <div className="row muted t-body-sm num" style={{ gap: 10 }}>
                {skill.cooldownMs !== undefined && skill.cooldownMs > 0 && (
                  <span>
                    {t.detail.cooldown}:{' '}
                    {formatMessage(t.detail.secondsUnit, {
                      value: Number((skill.cooldownMs / 1000).toFixed(1)),
                    })}
                  </span>
                )}
                {skill.spCost !== undefined && skill.spCost > 0 && (
                  <span>
                    {t.detail.spCost}: {skill.spCost}
                  </span>
                )}
                {skill.maxLevel !== undefined && (
                  <span>
                    {t.detail.maxSkillLevel}: Lv.{skill.maxLevel}
                  </span>
                )}
              </div>
            }
          >
            {description && <p className="muted t-body-md pre-line">{description}</p>}

            {levelsWithData.length > 0 && (
              <DataTable embedded>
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
                      <td className="mono num" style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                        Lv.{lv.level}
                      </td>
                      <td className="mono num t-body-sm">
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
              </DataTable>
            )}
          </SectionCard>
        )
      })}
    </div>
  )
}
