import { ChevronRight, Hammer, Sparkles } from 'lucide-react'
import { Chip, Chips, Divider, TextField } from 'material/react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { EntityLink } from '@/components/wiki/EntityLink'
import { formatDuration } from '@/components/wiki/kibo-detail/shared'
import { ItemStackList, RarityPill, StatIcon, TagPill } from '@/components/wiki/WikiBadges'
import { useI18n } from '@/contexts/I18nContext'
import { EQUIPMENT_LIST, EQUIPMENT_SYSTEM } from '@/data'
import { formatMessage, resolveLocalizedText, type Locale } from '@/i18n'
import type { EquipmentEntry, EquipmentForgeRecipe } from '@/types/wiki'

const SKILL_ENTRY_DEF_BY_ID = new Map(
  EQUIPMENT_SYSTEM.skillEntryDefinitions.map((def) => [def.skillEntryId, def]),
)

function formatEquipmentStatValue(value: number, isRatio: boolean, qualityValue: number): string {
  const scaled = (value * qualityValue) / 10000
  if (isRatio) {
    return `${Number((scaled / 100).toFixed(2))}%`
  }
  return Math.round(scaled).toLocaleString()
}

function formatQualityName(qualityId: number, locale: Locale): string {
  const tier = EQUIPMENT_SYSTEM.qualities.find((q) => q.id === qualityId)
  if (!tier) return `#${qualityId}`
  return `${resolveLocalizedText(tier.name, locale)} (${Math.round(tier.value / 100)}%)`
}

interface EquipmentQualitySelectorProps {
  selectedQualityId: number
  onChange: (qualityId: number) => void
  ariaLabel: string
}

function EquipmentQualitySelector({
  selectedQualityId,
  onChange,
  ariaLabel,
}: EquipmentQualitySelectorProps) {
  const { locale } = useI18n()
  if (EQUIPMENT_SYSTEM.qualities.length === 0) return null

  return (
    <Chips
      selection="single"
      selectionRequired
      aria-label={ariaLabel}
      value={String(selectedQualityId)}
      onChange={(e) => {
        if (typeof e.detail.value === 'string') {
          onChange(Number(e.detail.value))
        }
      }}
      style={{ maxWidth: '100%', minWidth: 0 }}
    >
      {EQUIPMENT_SYSTEM.qualities.map((q) => (
        <Chip
          key={q.id}
          value={String(q.id)}
          label={`${resolveLocalizedText(q.name, locale)} ${Math.round(q.value / 100)}%`}
        />
      ))}
    </Chips>
  )
}

interface EquipmentOverviewBlocksProps {
  entry: EquipmentEntry
}

export function EquipmentOverviewBlocks({ entry }: EquipmentOverviewBlocksProps) {
  const { locale, t, localePath } = useI18n()
  const maxQuality = EQUIPMENT_SYSTEM.qualities[EQUIPMENT_SYSTEM.qualities.length - 1]
  const [selectedQualityId, setSelectedQualityId] = useState<number>(maxQuality?.id ?? 5)
  const activeQuality =
    EQUIPMENT_SYSTEM.qualities.find((q) => q.id === selectedQualityId) ?? maxQuality
  const qualityValue = activeQuality?.value ?? 10000

  const setMembers = useMemo(() => {
    if (entry.setId === undefined) return []
    return EQUIPMENT_LIST.filter(
      (item) => item.setId === entry.setId && item.rarity === entry.rarity,
    )
  }, [entry.rarity, entry.setId])

  const hasMainStats = Boolean(entry.mainStats && entry.mainStats.length > 0)
  const hasSetBonuses = Boolean(entry.setBonuses && entry.setBonuses.length > 0)
  const hasSkillEntries = Boolean(entry.skillEntries && entry.skillEntries.length > 0)
  const hasSmeltReturn = Boolean(entry.smeltReturn && entry.smeltReturn.length > 0)

  if (!hasMainStats && !hasSetBonuses && !hasSkillEntries && !hasSmeltReturn) return null

  return (
    <div className="stack">
      {hasMainStats && entry.mainStats && (
        <div className="surface-sub stack-sm" style={{ gap: 10 }}>
          <div className="row-between" style={{ gap: 8 }}>
            <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
              {t.detail.equipmentMainStats}
            </div>
            <EquipmentQualitySelector
              selectedQualityId={selectedQualityId}
              onChange={setSelectedQualityId}
              ariaLabel={t.detail.equipmentQualityScale}
            />
          </div>
          <div className="grid-2" style={{ gap: 10 }}>
            {entry.mainStats.map((stat) => {
              const first = stat.values[0]
              const last = stat.values[stat.values.length - 1]
              return (
                <div
                  key={stat.mainAttrId}
                  className="surface row-between"
                  style={{ padding: '8px 12px', gap: 8 }}
                >
                  <div className="row-nowrap" style={{ gap: 6 }}>
                    <StatIcon attrId={stat.attrId} size={16} />
                    <span style={{ fontSize: 13, fontWeight: 600 }}>
                      {resolveLocalizedText(stat.name, locale)}
                    </span>
                  </div>
                  <div className="mono" style={{ fontSize: 13, fontWeight: 600 }}>
                    {first && last && first.level !== last.level ? (
                      <>
                        <span className="muted">+{first.level} </span>
                        {formatEquipmentStatValue(first.value, stat.isRatio, qualityValue)}
                        <span className="muted"> → +{last.level} </span>
                        <span className="primary-text">
                          {formatEquipmentStatValue(last.value, stat.isRatio, qualityValue)}
                        </span>
                      </>
                    ) : first ? (
                      formatEquipmentStatValue(first.value, stat.isRatio, qualityValue)
                    ) : (
                      '—'
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {hasSetBonuses && entry.setBonuses && (
        <div className="surface-sub stack-sm" style={{ gap: 8 }}>
          <div className="row-between" style={{ gap: 8 }}>
            <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
              {t.detail.equipmentSetBonuses}
              {entry.setName ? ` · ${resolveLocalizedText(entry.setName, locale)}` : ''}
            </div>
          </div>
          <div className="stack-sm" style={{ gap: 6 }}>
            {entry.setBonuses.map((bonus) => (
              <div
                key={bonus.pieces}
                className="surface row-nowrap"
                style={{ padding: '8px 12px', gap: 10, alignItems: 'flex-start' }}
              >
                <TagPill
                  label={formatMessage(t.detail.equipmentSetPieces, { count: bonus.pieces })}
                  tone="accent"
                />
                <span style={{ fontSize: 13, lineHeight: 1.6 }}>
                  {resolveLocalizedText(bonus.description, locale)}
                </span>
              </div>
            ))}
          </div>
          {setMembers.length > 1 && (
            <div className="stack-sm" style={{ gap: 4, marginTop: 2 }}>
              <div className="nav-group-label" style={{ padding: 0 }}>
                {t.detail.equipmentSetMembers} ({setMembers.length})
              </div>
              <div className="row" style={{ gap: 6 }}>
                {setMembers.map((member) => (
                  <EntityLink
                    key={member.id}
                    kind="equipment"
                    id={member.id}
                    suffix={member.slot ? t.equipmentSlots[member.slot] : undefined}
                    link={member.id !== entry.id}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {hasSkillEntries && entry.skillEntries && (
        <div className="surface-sub stack-sm" style={{ gap: 8 }}>
          <div className="row-nowrap" style={{ gap: 6 }}>
            <Sparkles size={14} className="muted" />
            <span className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
              {t.detail.equipmentSkillEntries}
            </span>
          </div>
          <div className="stack-sm" style={{ gap: 8 }}>
            {entry.skillEntries.map((skill) => {
              const def = SKILL_ENTRY_DEF_BY_ID.get(skill.skillEntryId)
              if (!def) return null
              const skillName = resolveLocalizedText(def.name, locale)
              const commonDesc = def.commonDesc
                ? resolveLocalizedText(def.commonDesc, locale)
                : undefined
              return (
                <div
                  key={`${skill.subAttrId}:${skill.skillEntryId}`}
                  className="surface stack-sm"
                  style={{ padding: '10px 12px', gap: 6 }}
                >
                  <Link
                    to={localePath(`equipment/perks/${skill.skillEntryId}`)}
                    className="row-between"
                    style={{ gap: 8, color: 'inherit', textDecoration: 'none' }}
                  >
                    <div className="row-nowrap" style={{ gap: 8 }}>
                      {def.iconUrl && (
                        <img
                          src={def.iconUrl}
                          alt={skillName}
                          loading="lazy"
                          style={{ width: 22, height: 22, objectFit: 'contain', flexShrink: 0 }}
                        />
                      )}
                      <strong className="primary-text" style={{ fontSize: 13 }}>{skillName}</strong>
                      {commonDesc && (
                        <span className="muted" style={{ fontSize: 12 }}>
                          {commonDesc}
                        </span>
                      )}
                    </div>
                    <ChevronRight size={14} className="muted" style={{ flexShrink: 0 }} />
                  </Link>
                  <div className="row" style={{ gap: 6 }}>
                    {skill.upgrades.map((up) => (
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
                </div>
              )
            })}
          </div>
        </div>
      )}

      {hasSmeltReturn && entry.smeltReturn && (
        <div className="surface-sub stack-sm" style={{ gap: 6 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
            {t.detail.equipmentSmeltReturn}
          </div>
          <ItemStackList items={entry.smeltReturn} />
        </div>
      )}
    </div>
  )
}

interface EquipmentProgressionTabProps {
  entry: EquipmentEntry
}

export function EquipmentProgressionTab({ entry }: EquipmentProgressionTabProps) {
  const { locale, t } = useI18n()
  const levels = entry.upgradeLevels ?? []
  const mainStats = entry.mainStats ?? []
  const maxQuality = EQUIPMENT_SYSTEM.qualities[EQUIPMENT_SYSTEM.qualities.length - 1]
  const [selectedQualityId, setSelectedQualityId] = useState<number>(maxQuality?.id ?? 5)
  const activeQuality =
    EQUIPMENT_SYSTEM.qualities.find((q) => q.id === selectedQualityId) ?? maxQuality
  const qualityValue = activeQuality?.value ?? 10000

  const mainStatLookup = useMemo(() => {
    return (entry.mainStats ?? []).map((stat) => ({
      stat,
      byLevel: new Map(stat.values.map((v) => [v.level, v.value])),
    }))
  }, [entry.mainStats])

  // Raw accessory.rarity is 0..4 while entry.rarity is clamped 1..5
  const rawRarity = entry.rarity !== undefined ? entry.rarity - 1 : undefined
  const upgradeRules = useMemo(() => {
    if (rawRarity === undefined) return []
    return EQUIPMENT_SYSTEM.upgrades.filter((u) => u.rarity === rawRarity)
  }, [rawRarity])

  const hasReturnItems = levels.some((l) => l.returnItems && l.returnItems.length > 0)

  return (
    <div className="stack-lg">
      {entry.obtainWay && (
        <div className="surface-sub stack-sm" style={{ gap: 4 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
            {t.detail.obtainWay}
          </div>
          <p className="pre-line" style={{ fontSize: 14 }}>
            {resolveLocalizedText(entry.obtainWay, locale)}
          </p>
        </div>
      )}

      {levels.length > 0 ? (
        <div className="stack-sm">
          {mainStats.length > 0 && EQUIPMENT_SYSTEM.qualities.length > 0 && (
            <div className="row-between" style={{ gap: 8 }}>
              <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>
                {t.detail.equipmentQualityScale}
              </h3>
              <EquipmentQualitySelector
                selectedQualityId={selectedQualityId}
                onChange={setSelectedQualityId}
                ariaLabel={t.detail.equipmentQualityScale}
              />
            </div>
          )}

          <div className="table-wrap">
            <table className="md-table">
              <thead>
                <tr>
                  <th>{t.detail.level}</th>
                  {mainStatLookup.map(({ stat }) => (
                    <th key={stat.mainAttrId}>
                      <span className="row-nowrap" style={{ gap: 4 }}>
                        <StatIcon attrId={stat.attrId} size={14} />
                        <span>{resolveLocalizedText(stat.name, locale)}</span>
                      </span>
                    </th>
                  ))}
                  <th>{t.detail.substats}</th>
                  <th>{t.detail.smeltPoint}</th>
                  <th>{t.detail.cost}</th>
                  {hasReturnItems && <th>{t.detail.equipmentReturnItems}</th>}
                </tr>
              </thead>
              <tbody>
                {levels.map((lvl) => (
                  <tr key={lvl.level}>
                    <td className="mono" style={{ fontWeight: 600 }}>
                      +{lvl.level}
                    </td>
                    {mainStatLookup.map(({ stat, byLevel }) => {
                      const val = byLevel.get(lvl.level)
                      return (
                        <td key={stat.mainAttrId} className="mono" style={{ fontWeight: 500 }}>
                          {val !== undefined
                            ? formatEquipmentStatValue(val, stat.isRatio, qualityValue)
                            : '—'}
                        </td>
                      )
                    })}
                    <td className="mono">{lvl.entries}</td>
                    <td className="mono">{lvl.smeltPoint}</td>
                    <td>
                      {lvl.cost && lvl.cost.length > 0 ? <ItemStackList items={lvl.cost} /> : '—'}
                    </td>
                    {hasReturnItems && (
                      <td>
                        {lvl.returnItems && lvl.returnItems.length > 0 ? (
                          <ItemStackList items={lvl.returnItems} />
                        ) : (
                          '—'
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <p className="muted">{t.detail.noExtraData}</p>
      )}

      {upgradeRules.length > 0 && (
        <div className="stack-sm">
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>
            {t.detail.equipmentAscensionTitle}
          </h3>
          <div className="table-wrap">
            <table className="md-table">
              <thead>
                <tr>
                  <th>{t.detail.equipmentAscensionGrade}</th>
                  <th>{t.detail.equipmentAscensionCopies}</th>
                  <th>{t.detail.cost}</th>
                </tr>
              </thead>
              <tbody>
                {upgradeRules.map((rule) => (
                  <tr key={rule.grade}>
                    <td className="mono" style={{ fontWeight: 600 }}>
                      +{rule.grade}
                    </td>
                    <td className="mono">×{rule.count}</td>
                    <td>{rule.cost && rule.cost.length > 0 ? <ItemStackList items={rule.cost} /> : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

function ForgeRecipeCard({
  recipe,
  highlightEquipmentId,
  isTargeted,
}: {
  recipe: EquipmentForgeRecipe
  highlightEquipmentId?: string
  isTargeted?: boolean
}) {
  const { locale, t } = useI18n()
  const recipeName = resolveLocalizedText(recipe.name, locale)
  const totalWeight = recipe.outputs.reduce((sum, o) => sum + o.weight, 0)
  const highlightedOutput = highlightEquipmentId
    ? recipe.outputs.find((o) => o.equipmentId === highlightEquipmentId)
    : undefined

  return (
    <div
      id={`forge-recipe-${recipe.id}`}
      className="surface-sub stack-sm"
      style={{
        gap: 10,
        scrollMarginTop: 72,
        ...(isTargeted
          ? {
              borderColor: 'var(--mtrl-sys-color-primary)',
              boxShadow: '0 0 0 1px var(--mtrl-sys-color-primary)',
            }
          : undefined),
      }}
    >
      <div className="row-between" style={{ gap: 8 }}>
        <div className="row-nowrap" style={{ gap: 10 }}>
          {(recipe.bgUrl ?? recipe.iconUrl) && (
            <img
              src={recipe.bgUrl ?? recipe.iconUrl}
              alt={recipeName}
              loading="lazy"
              style={{
                width: recipe.bgUrl ? 44 : 28,
                height: recipe.bgUrl ? 44 : 28,
                borderRadius: recipe.bgUrl ? 8 : undefined,
                objectFit: 'contain',
                flexShrink: 0,
              }}
            />
          )}
          <strong style={{ fontSize: 14 }}>{recipeName}</strong>
          <TagPill
            label={formatMessage(t.detail.equipmentForgeDifficulty, { level: recipe.difficulty })}
            tone="accent"
          />
        </div>
        <div className="row" style={{ gap: 6 }}>
          {recipe.craftSeconds > 0 && (
            <TagPill label={formatDuration(recipe.craftSeconds, t)} />
          )}
          {recipe.satietyScore !== undefined && (
            <TagPill
              label={formatMessage(t.detail.homesteadSatietyCost, { value: recipe.satietyScore })}
            />
          )}
        </div>
      </div>

      {recipe.dungeonStageId && (
        <div className="row" style={{ gap: 6, alignItems: 'center' }}>
          <span className="muted" style={{ fontSize: 12 }}>
            {t.detail.equipmentForgeUnlock}:
          </span>
          <EntityLink kind="dungeonStage" id={recipe.dungeonStageId} />
        </div>
      )}

      {recipe.materials && recipe.materials.length > 0 && (
        <div className="row" style={{ gap: 6, alignItems: 'center' }}>
          <span className="muted" style={{ fontSize: 12 }}>
            {t.detail.homesteadCraftMaterials}:
          </span>
          <ItemStackList items={recipe.materials} />
        </div>
      )}

      {recipe.materialSelect && recipe.materialSelect.options.length > 0 && (
        <div className="row" style={{ gap: 6, alignItems: 'center' }}>
          <span className="muted" style={{ fontSize: 12 }}>
            {t.detail.equipmentForgeOptionalMaterial}:
          </span>
          <ItemStackList items={recipe.materialSelect.options} />
        </div>
      )}

      {recipe.locateCost && recipe.locateCost.length > 0 && (
        <div className="row" style={{ gap: 6, alignItems: 'center' }}>
          <span className="muted" style={{ fontSize: 12 }}>
            {t.detail.equipmentForgeLocateCost}:
          </span>
          <ItemStackList items={recipe.locateCost} />
        </div>
      )}

      {highlightedOutput && (
        <div className="row" style={{ gap: 8, alignItems: 'center' }}>
          {totalWeight > 0 && (
            <TagPill
              label={`${t.detail.equipmentForgeDropChance}: ${Number(((highlightedOutput.weight / totalWeight) * 100).toFixed(1))}%`}
              tone="accent"
            />
          )}
          {highlightedOutput.qualityWeights && highlightedOutput.qualityWeights.length > 0 && (
            <div className="row" style={{ gap: 4, alignItems: 'center' }}>
              <span className="muted" style={{ fontSize: 12 }}>
                {t.detail.equipmentForgeQualityDist}:
              </span>
              {(() => {
                const qTotal = highlightedOutput.qualityWeights.reduce((s, q) => s + q.weight, 0)
                return highlightedOutput.qualityWeights.map((qw) => (
                  <span key={qw.qualityId} className="md-pill" style={{ fontSize: 11 }}>
                    <span>{formatQualityName(qw.qualityId, locale)}</span>
                    <span className="mono muted">
                      {qTotal > 0 ? `${Number(((qw.weight / qTotal) * 100).toFixed(1))}%` : qw.weight}
                    </span>
                  </span>
                ))
              })()}
            </div>
          )}
        </div>
      )}

      {recipe.outputs.length > 0 && (
        <div className="stack-sm" style={{ gap: 4 }}>
          <div className="nav-group-label" style={{ padding: 0 }}>
            {t.detail.equipmentForgeOutputs} ({recipe.outputs.length})
          </div>
          <div className="row" style={{ gap: 6 }}>
            {recipe.outputs.map((out) => {
              const pct =
                totalWeight > 0 ? `${Number(((out.weight / totalWeight) * 100).toFixed(1))}%` : undefined
              return (
                <EntityLink
                  key={out.equipmentId}
                  kind="equipment"
                  id={out.equipmentId}
                  suffix={pct}
                  link={out.equipmentId !== highlightEquipmentId}
                  tone={out.equipmentId === highlightEquipmentId ? 'accent' : 'neutral'}
                />
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function EquipmentForgeMechanicsBlock() {
  const { locale, t } = useI18n()

  return (
    <div className="stack">
      <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>
        {t.detail.equipmentForgeMechanics}
      </h3>

      <div className="grid-2" style={{ gap: 12 }}>
        <div className="surface-sub stack-sm" style={{ gap: 6 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
            {t.detail.equipmentQualityScale}
          </div>
          <div className="row" style={{ gap: 6 }}>
            {EQUIPMENT_SYSTEM.qualities.map((q) => (
              <span key={q.id} className="md-pill" style={{ fontSize: 12 }}>
                <strong>{resolveLocalizedText(q.name, locale)}</strong>
                <span className="mono muted">{Math.round(q.value / 100)}%</span>
              </span>
            ))}
          </div>
        </div>

        <div className="surface-sub stack-sm" style={{ gap: 6 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
            {t.detail.equipmentForgeScoreRange}
          </div>
          <div className="row" style={{ gap: 6 }}>
            {EQUIPMENT_SYSTEM.rarityScores.map((rs) => (
              <span key={rs.rarity} className="md-pill" style={{ fontSize: 12 }}>
                <RarityPill rarity={rs.rarity + 1} />
                <span className="mono">
                  {rs.scoreMin}–{rs.scoreMax}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {EQUIPMENT_SYSTEM.petRarityProducts.length > 0 && (
        <div className="table-wrap">
          <table className="md-table">
            <thead>
              <tr>
                <th>{t.detail.equipmentForgeLaborScore}</th>
                {[0, 1, 2, 3, 4].map((rar) => (
                  <th key={rar}>
                    <RarityPill rarity={rar + 1} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {EQUIPMENT_SYSTEM.petRarityProducts.map((row) => {
                const byRar = new Map(row.weights.map((w) => [w.rarity, w.weight]))
                return (
                  <tr key={row.id}>
                    <td className="mono" style={{ fontWeight: 600 }}>
                      {row.minLaborScore}–{row.maxLaborScore}
                    </td>
                    {[0, 1, 2, 3, 4].map((rar) => {
                      const w = byRar.get(rar) ?? 0
                      return (
                        <td key={rar} className="mono">
                          {w > 0 ? w : '—'}
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

interface EquipmentForgeTabProps {
  entry: EquipmentEntry
}

export function EquipmentForgeTab({ entry }: EquipmentForgeTabProps) {
  const { t } = useI18n()
  const { hash } = useLocation()
  const targetRecipeId = hash.startsWith('#forge-recipe-')
    ? hash.slice('#forge-recipe-'.length)
    : undefined

  const matchingRecipes = useMemo(
    () =>
      EQUIPMENT_SYSTEM.forgeRecipes.filter((r) =>
        r.outputs.some((o) => o.equipmentId === entry.id),
      ),
    [entry.id],
  )

  useEffect(() => {
    if (!targetRecipeId) return
    const el = document.getElementById(`forge-recipe-${targetRecipeId}`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [targetRecipeId, entry.id])

  if (matchingRecipes.length === 0) {
    return <p className="muted">{t.detail.noExtraData}</p>
  }

  return (
    <div className="stack-lg">
      <div className="row" style={{ gap: 8, alignItems: 'center' }}>
        <Hammer size={16} className="muted" />
        <EntityLink kind="homestead" id={matchingRecipes[0].buildingId} />
      </div>
      <div className="stack">
        {matchingRecipes.map((recipe) => (
          <ForgeRecipeCard
            key={recipe.id}
            recipe={recipe}
            highlightEquipmentId={entry.id}
            isTargeted={targetRecipeId === String(recipe.id)}
          />
        ))}
      </div>
      <Divider />
      <EquipmentForgeMechanicsBlock />
    </div>
  )
}

interface HomesteadForgeRecipesTabProps {
  buildingId: string
}

export function HomesteadForgeRecipesTab({ buildingId }: HomesteadForgeRecipesTabProps) {
  const { locale, t } = useI18n()
  const [query, setQuery] = useState('')
  const recipes = useMemo(
    () => EQUIPMENT_SYSTEM.forgeRecipes.filter((r) => r.buildingId === buildingId),
    [buildingId],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return recipes
    return recipes.filter((r) => {
      const name = resolveLocalizedText(r.name, locale).toLowerCase()
      return name.includes(q)
    })
  }, [locale, query, recipes])

  if (recipes.length === 0) return <p className="muted">{t.detail.noExtraData}</p>

  return (
    <div className="stack-lg">
      <div style={{ maxWidth: 320 }}>
        <TextField
          variant="outlined"
          label={t.detail.homesteadRecipeSearchPlaceholder}
          value={query}
          onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
        />
      </div>

      <div className="stack">
        {filtered.map((recipe) => (
          <ForgeRecipeCard key={recipe.id} recipe={recipe} />
        ))}
      </div>

      <Divider />
      <EquipmentForgeMechanicsBlock />
    </div>
  )
}
