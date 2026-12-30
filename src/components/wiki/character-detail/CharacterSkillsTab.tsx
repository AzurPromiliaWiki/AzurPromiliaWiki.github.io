import { type ReactNode, useState } from 'react'
import { DataTable } from '@/components/wiki/DataTable'
import { stripUnityRichText } from '@/components/wiki/detailTextUtils'
import { SectionCard } from '@/components/wiki/SectionCard'
import { InlineEmpty } from '@/components/wiki/StatePanel'
import { ElementBadge, TagPill } from '@/components/wiki/WikiBadges'
import { useI18n } from '@/contexts/I18nContext'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { CharacterSkill } from '@/types/wiki'
import type { CharacterSectionProps } from './shared'

function renderInterpolatedDescription(template: string, values?: string[]): ReactNode {
  if (!values || values.length === 0) return template
  const parts = template.split(/(\{\d+\})/g)
  return parts.map((part, i) => {
    const match = part.match(/^\{(\d+)\}$/)
    if (!match) return part
    const idx = Number(match[1])
    if (!Number.isInteger(idx) || idx < 0 || idx >= values.length) return part
    return (
      <strong
        key={`val-${i}-${idx}`}
        className="mono num"
        style={{ color: 'var(--mtrl-sys-color-primary)', fontWeight: 600 }}
      >
        {values[idx]}
      </strong>
    )
  })
}

interface CharacterSkillCardProps {
  skill: CharacterSkill
  roleLabel: string
}

function CharacterSkillCard({ skill, roleLabel }: CharacterSkillCardProps) {
  const { locale, t } = useI18n()
  const levelsWithData = (skill.levels ?? []).filter(
    (lv) => lv.values && lv.values.length > 0,
  )
  const defaultLevel =
    levelsWithData[levelsWithData.length - 1]?.level ??
    skill.levels?.[skill.levels.length - 1]?.level ??
    1
  const [selectedLevel, setSelectedLevel] = useState<number>(defaultLevel)

  const activeLevelData =
    levelsWithData.find((lv) => lv.level === selectedLevel) ??
    skill.levels?.find((lv) => lv.level === selectedLevel) ??
    skill.levels?.[skill.levels.length - 1]

  const minLevel = levelsWithData[0]?.level ?? 1
  const maxLevel = levelsWithData[levelsWithData.length - 1]?.level ?? 1
  const canSwitchLevel = levelsWithData.length > 1

  const rawDescription = skill.description
    ? stripUnityRichText(resolveLocalizedText(skill.description, locale) ?? '')
    : ''
  const specialDescription = skill.specialDescription
    ? stripUnityRichText(resolveLocalizedText(skill.specialDescription, locale) ?? '')
    : ''
  const valueLabels = (skill.valueLabels ?? []).map(
    (label) => resolveLocalizedText(label, locale) ?? '',
  )
  const useNamedColumns =
    valueLabels.length > 0 &&
    levelsWithData.every(
      (lv) => !lv.values || lv.values.length === 0 || lv.values.length === valueLabels.length,
    )
  const showScalingTable = levelsWithData.length > 1

  const skillName = resolveLocalizedText(skill.name, locale) ?? ''

  return (
    <SectionCard
      title={skillName || undefined}
      leading={
        skill.iconUrl ? (
          <div className="thumb icon-backdrop" style={{ width: 40, height: 40, padding: 4 }}>
            <img
              src={skill.iconUrl}
              alt={skillName}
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
          {skill.maxLevel !== undefined && skill.maxLevel > 1 && (
            <span>
              {t.detail.maxSkillLevel}: Lv.{skill.maxLevel}
            </span>
          )}
        </div>
      }
    >
      {specialDescription && (
        <p className="muted t-body-sm" style={{ fontStyle: 'italic' }}>
          {specialDescription}
        </p>
      )}

      {canSwitchLevel && (
        <div
          className="row"
          style={{ gap: 12, alignItems: 'center', flexWrap: 'wrap' }}
        >
          <span
            className="mono num t-label-md"
            style={{ color: 'var(--mtrl-sys-color-primary)', fontWeight: 600, minWidth: 42 }}
          >
            Lv.{activeLevelData?.level ?? selectedLevel}
          </span>
          <input
            type="range"
            min={minLevel}
            max={maxLevel}
            step={1}
            value={activeLevelData?.level ?? selectedLevel}
            onChange={(e) => setSelectedLevel(Number(e.target.value))}
            aria-label={`${skillName} ${t.detail.level}`}
            style={{
              flex: '1 1 160px',
              maxWidth: 280,
              accentColor: 'var(--mtrl-sys-color-primary)',
              cursor: 'pointer',
            }}
          />
          <span className="muted t-body-sm mono num">
            Lv.{minLevel}–Lv.{maxLevel}
          </span>
        </div>
      )}

      {rawDescription && (
        <p className="muted t-body-md pre-line">
          {renderInterpolatedDescription(rawDescription, activeLevelData?.values)}
        </p>
      )}

      {!showScalingTable &&
        levelsWithData.length === 1 &&
        levelsWithData[0].values &&
        levelsWithData[0].values.length > 0 && (
          <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
            {levelsWithData[0].values.map((val, idx) => {
              const label = valueLabels[idx]
              return (
                <TagPill
                  key={`${skill.id}-val-${idx}`}
                  label={label ? `${label}: ${val}` : val}
                />
              )
            })}
          </div>
        )}

      {showScalingTable && (
        <DataTable embedded>
          <thead>
            <tr>
              <th>{t.detail.level}</th>
              {useNamedColumns ? (
                valueLabels.map((label, idx) => <th key={`${skill.id}-hdr-${idx}`}>{label}</th>)
              ) : (
                <th>{t.detail.skillScaling}</th>
              )}
            </tr>
          </thead>
          <tbody>
            {levelsWithData.map((lv) => {
              const isSelected = canSwitchLevel && lv.level === (activeLevelData?.level ?? selectedLevel)
              return (
                <tr
                  key={lv.level}
                  aria-selected={canSwitchLevel ? isSelected : undefined}
                  tabIndex={canSwitchLevel ? 0 : undefined}
                  onClick={canSwitchLevel ? () => setSelectedLevel(lv.level) : undefined}
                  onKeyDown={
                    canSwitchLevel
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            setSelectedLevel(lv.level)
                          }
                        }
                      : undefined
                  }
                  style={{
                    cursor: canSwitchLevel ? 'pointer' : undefined,
                    background: isSelected
                      ? 'var(--mtrl-sys-color-secondary-container)'
                      : undefined,
                    color: isSelected
                      ? 'var(--mtrl-sys-color-on-secondary-container)'
                      : undefined,
                  }}
                >
                  <td className="mono num" style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                    Lv.{lv.level}
                  </td>
                  {useNamedColumns ? (
                    valueLabels.map((_, idx) => (
                      <td key={`${skill.id}-lv${lv.level}-c${idx}`} className="mono num t-body-sm">
                        {lv.values?.[idx] ?? '—'}
                      </td>
                    ))
                  ) : (
                    <td className="mono num t-body-sm">
                      {lv.values && lv.values.length > 0 ? lv.values.join(' / ') : '—'}
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </DataTable>
      )}
    </SectionCard>
  )
}

export function CharacterSkillsTab({ entry }: CharacterSectionProps) {
  const { t } = useI18n()
  const skills = entry.skills ?? []
  if (skills.length === 0) return <InlineEmpty />

  const skillRoleMap = t.skillRoles as Record<string, string>

  return (
    <div className="stack">
      {skills.map((skill) => (
        <CharacterSkillCard
          key={skill.id}
          skill={skill}
          roleLabel={skillRoleMap[skill.role] ?? skill.role}
        />
      ))}
    </div>
  )
}
