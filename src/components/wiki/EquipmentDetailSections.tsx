import { ChevronRight } from 'lucide-react'
import { Chip, Chips } from 'material/react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { DataTable } from '@/components/wiki/DataTable'
import {
  getDropSourceKindLabel,
  sortStageSources,
  STAGE_DROP_SOURCES_BY_REF,
} from '@/components/wiki/detail/reverseIndexes'
import { EntityLink } from '@/components/wiki/EntityLink'
import { formatDuration } from '@/components/wiki/kibo-detail/shared'
import { SectionCard } from '@/components/wiki/SectionCard'
import { InlineEmpty } from '@/components/wiki/StatePanel'
import { ElementBadge, ItemStackList, RarityPill, StatIcon, TagPill } from '@/components/wiki/WikiBadges'
import { FieldGroup, WikiSection } from '@/components/wiki/WikiSection'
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
      style={{ width: 'auto', maxWidth: '100%', minWidth: 0 }}
    >
      {EQUIPMENT_SYSTEM.qualities.map((q) => (
        <Chip
          key={q.id}
          variant="filter"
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
    <div className="stack-lg">
      {hasMainStats && entry.mainStats && (
        <WikiSection
          title={t.detail.equipmentMainStats}
          actions={
            <EquipmentQualitySelector
              selectedQualityId={selectedQualityId}
              onChange={setSelectedQualityId}
              ariaLabel={t.detail.equipmentQualityScale}
            />
          }
        >
          <div className="grid-2">
            {entry.mainStats.map((stat) => {
              const first = stat.values[0]
              const last = stat.values[stat.values.length - 1]
              return (
                <SectionCard key={stat.mainAttrId}>
                  <div className="row-between" style={{ gap: 8 }}>
                    <div className="row-nowrap" style={{ gap: 6 }}>
                      <StatIcon attrId={stat.attrId} size={16} />
                      <span className="t-title-sm">{resolveLocalizedText(stat.name, locale)}</span>
                    </div>
                    <div className="mono num t-title-sm">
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
                </SectionCard>
              )
            })}
          </div>
        </WikiSection>
      )}

      {hasSetBonuses && entry.setBonuses && (
        <WikiSection
          title={`${t.detail.equipmentSetBonuses}${entry.setName ? ` · ${resolveLocalizedText(entry.setName, locale)}` : ''}`}
        >
          <SectionCard>
            <div className="stack-sm">
              {entry.setBonuses.map((bonus) => (
                <SectionCard key={bonus.pieces} sub compact>
                  <div className="row-nowrap" style={{ gap: 10, alignItems: 'flex-start' }}>
                    <TagPill
                      label={formatMessage(t.detail.equipmentSetPieces, { count: bonus.pieces })}
                      tone="accent"
                    />
                    <span className="t-body-md">{resolveLocalizedText(bonus.description, locale)}</span>
                  </div>
                </SectionCard>
              ))}
            </div>
            {setMembers.length > 1 && (
              <FieldGroup label={`${t.detail.equipmentSetMembers} (${setMembers.length})`}>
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
              </FieldGroup>
            )}
          </SectionCard>
        </WikiSection>
      )}

      {hasSkillEntries && entry.skillEntries && (
        <WikiSection title={t.detail.equipmentSkillEntries}>
          <div className="stack">
            {entry.skillEntries.map((skill) => {
              const def = SKILL_ENTRY_DEF_BY_ID.get(skill.skillEntryId)
              if (!def) return null
              const skillName = resolveLocalizedText(def.name, locale)
              const commonDesc = def.commonDesc
                ? resolveLocalizedText(def.commonDesc, locale)
                : undefined
              return (
                <SectionCard key={`${skill.subAttrId}:${skill.skillEntryId}`}>
                  <Link
                    to={localePath(`equipment/perks/${skill.skillEntryId}`)}
                    className="row-between"
                    style={{ gap: 8, color: 'inherit', textDecoration: 'none' }}
                  >
                    <div className="row-nowrap" style={{ gap: 8 }}>
                      {def.iconUrl && (
                        <img
                          src={def.iconUrl}
                          alt={skillName ?? ''}
                          loading="lazy"
                          style={{ width: 22, height: 22, objectFit: 'contain', flexShrink: 0 }}
                        />
                      )}
                      <h3 className="primary-text t-title-sm">{skillName}</h3>
                      {commonDesc && <span className="muted t-body-sm">{commonDesc}</span>}
                    </div>
                    <ChevronRight size={14} className="muted" style={{ flexShrink: 0 }} />
                  </Link>
                  <div className="row" style={{ gap: 6 }}>
                    {skill.upgrades.map((up) => (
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
                </SectionCard>
              )
            })}
          </div>
        </WikiSection>
      )}

      {hasSmeltReturn && entry.smeltReturn && (
        <WikiSection title={t.detail.equipmentSmeltReturn}>
          <SectionCard>
            <ItemStackList items={entry.smeltReturn} />
          </SectionCard>
        </WikiSection>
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
        <WikiSection title={t.detail.obtainWay}>
          <SectionCard>
            <p className="t-body-md pre-line">{resolveLocalizedText(entry.obtainWay, locale)}</p>
          </SectionCard>
        </WikiSection>
      )}

      {levels.length > 0 ? (
        <WikiSection
          title={t.detail.equipmentUpgradeTab}
          actions={
            mainStats.length > 0 && EQUIPMENT_SYSTEM.qualities.length > 0 ? (
              <EquipmentQualitySelector
                selectedQualityId={selectedQualityId}
                onChange={setSelectedQualityId}
                ariaLabel={t.detail.equipmentQualityScale}
              />
            ) : undefined
          }
        >
          <DataTable>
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
                  <td className="mono num" style={{ fontWeight: 600 }}>
                    +{lvl.level}
                  </td>
                  {mainStatLookup.map(({ stat, byLevel }) => {
                    const val = byLevel.get(lvl.level)
                    return (
                      <td key={stat.mainAttrId} className="mono num" style={{ fontWeight: 500 }}>
                        {val !== undefined
                          ? formatEquipmentStatValue(val, stat.isRatio, qualityValue)
                          : '—'}
                      </td>
                    )
                  })}
                  <td className="mono num">{lvl.entries}</td>
                  <td className="mono num">{lvl.smeltPoint}</td>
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
          </DataTable>
        </WikiSection>
      ) : (
        <InlineEmpty />
      )}

      {upgradeRules.length > 0 && (
        <WikiSection title={t.detail.equipmentAscensionTitle}>
          <DataTable>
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
                  <td className="mono num" style={{ fontWeight: 600 }}>
                    +{rule.grade}
                  </td>
                  <td className="mono num">×{rule.count}</td>
                  <td>
                    {rule.cost && rule.cost.length > 0 ? <ItemStackList items={rule.cost} /> : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        </WikiSection>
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
    <SectionCard
      id={`forge-recipe-${recipe.id}`}
      title={recipeName ?? undefined}
      highlighted={isTargeted}
      leading={
        (recipe.bgUrl ?? recipe.iconUrl) ? (
          <img
            src={recipe.bgUrl ?? recipe.iconUrl}
            alt={recipeName ?? ''}
            loading="lazy"
            style={{
              width: recipe.bgUrl ? 44 : 28,
              height: recipe.bgUrl ? 44 : 28,
              borderRadius: recipe.bgUrl ? 8 : undefined,
              objectFit: 'contain',
              flexShrink: 0,
            }}
          />
        ) : undefined
      }
      badges={
        <TagPill
          label={formatMessage(t.detail.equipmentForgeDifficulty, { level: recipe.difficulty })}
          tone="accent"
        />
      }
      actions={
        <>
          {recipe.craftSeconds > 0 && <TagPill label={formatDuration(recipe.craftSeconds, t)} />}
          {recipe.satietyScore !== undefined && (
            <TagPill
              label={formatMessage(t.detail.homesteadSatietyCost, { value: recipe.satietyScore })}
            />
          )}
        </>
      }
    >
      {recipe.dungeonStageId && (
        <FieldGroup label={t.detail.equipmentForgeUnlock} layout="inline">
          <EntityLink kind="dungeonStage" id={recipe.dungeonStageId} />
        </FieldGroup>
      )}

      {recipe.materials && recipe.materials.length > 0 && (
        <FieldGroup label={t.detail.homesteadCraftMaterials} layout="inline">
          <ItemStackList items={recipe.materials} />
        </FieldGroup>
      )}

      {recipe.materialSelect && recipe.materialSelect.options.length > 0 && (
        <FieldGroup label={t.detail.equipmentForgeOptionalMaterial} layout="inline">
          <ItemStackList items={recipe.materialSelect.options} />
        </FieldGroup>
      )}

      {recipe.locateCost && recipe.locateCost.length > 0 && (
        <FieldGroup label={t.detail.equipmentForgeLocateCost} layout="inline">
          <ItemStackList items={recipe.locateCost} />
        </FieldGroup>
      )}

      {highlightedOutput && (
        <div className="row" style={{ gap: 8 }}>
          {totalWeight > 0 && (
            <TagPill
              label={`${t.detail.equipmentForgeDropChance}: ${Number(((highlightedOutput.weight / totalWeight) * 100).toFixed(1))}%`}
              tone="accent"
            />
          )}
          {highlightedOutput.qualityWeights && highlightedOutput.qualityWeights.length > 0 && (
            <FieldGroup label={t.detail.equipmentForgeQualityDist} layout="inline">
              {(() => {
                const qTotal = highlightedOutput.qualityWeights.reduce((s, q) => s + q.weight, 0)
                return highlightedOutput.qualityWeights.map((qw) => (
                  <span key={qw.qualityId} className="md-pill">
                    <span>{formatQualityName(qw.qualityId, locale)}</span>
                    <span className="mono num muted">
                      {qTotal > 0
                        ? `${Number(((qw.weight / qTotal) * 100).toFixed(1))}%`
                        : qw.weight}
                    </span>
                  </span>
                ))
              })()}
            </FieldGroup>
          )}
        </div>
      )}

      {recipe.outputs.length > 0 && (
        <FieldGroup label={`${t.detail.equipmentForgeOutputs} (${recipe.outputs.length})`}>
          <div className="row" style={{ gap: 6 }}>
            {recipe.outputs.map((out) => {
              const pct =
                totalWeight > 0
                  ? `${Number(((out.weight / totalWeight) * 100).toFixed(1))}%`
                  : undefined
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
        </FieldGroup>
      )}
    </SectionCard>
  )
}

export function HomesteadForgeMechanicsTab() {
  const { t } = useI18n()

  return (
    <div className="stack-lg">
      <WikiSection title={t.detail.equipmentForgeScoreRange}>
        <SectionCard>
          <div className="row" style={{ gap: 6 }}>
            {EQUIPMENT_SYSTEM.rarityScores.map((rs) => (
              <span key={rs.rarity} className="md-pill">
                <RarityPill rarity={rs.rarity + 1} />
                <span className="mono num">
                  {rs.scoreMin}–{rs.scoreMax}
                </span>
              </span>
            ))}
          </div>
        </SectionCard>
      </WikiSection>

      {EQUIPMENT_SYSTEM.petRarityProducts.length > 0 && (
        <WikiSection title={t.detail.equipmentForgeLaborScore}>
          <DataTable>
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
                    <td className="mono num" style={{ fontWeight: 600 }}>
                      {row.minLaborScore}–{row.maxLaborScore}
                    </td>
                    {[0, 1, 2, 3, 4].map((rar) => {
                      const w = byRar.get(rar) ?? 0
                      return (
                        <td key={rar} className="mono num">
                          {w > 0 ? w : '—'}
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </DataTable>
        </WikiSection>
      )}
    </div>
  )
}

interface EquipmentSourcesTabProps {
  entry: EquipmentEntry
}

export function EquipmentSourcesTab({ entry }: EquipmentSourcesTabProps) {
  const { t } = useI18n()
  const { hash } = useLocation()
  const targetRecipeId = hash.startsWith('#forge-recipe-')
    ? hash.slice('#forge-recipe-'.length)
    : undefined

  const dropSources = useMemo(
    () => sortStageSources(STAGE_DROP_SOURCES_BY_REF.get(entry.id) ?? []),
    [entry.id],
  )

  const hasRecommendedLevel = dropSources.some((s) => s.stage.recommendedLevel !== undefined)
  const hasRecommendedElements = dropSources.some(
    (s) => (s.stage.recommendedElements ?? s.dungeon.recommendedElements)?.length,
  )
  const hasStaminaCost = dropSources.some((s) => Boolean(s.stage.staminaCost ?? s.dungeon.staminaCost))

  const matchingRecipes = useMemo(
    () =>
      EQUIPMENT_SYSTEM.forgeRecipes.filter((r) =>
        r.outputs.some((o) => o.equipmentId === entry.id),
      ),
    [entry.id],
  )

  const buildingIds = useMemo(
    () => [...new Set(matchingRecipes.map((r) => r.buildingId))],
    [matchingRecipes],
  )

  useEffect(() => {
    if (!targetRecipeId) return
    const el = document.getElementById(`forge-recipe-${targetRecipeId}`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [targetRecipeId, entry.id])

  if (dropSources.length === 0 && matchingRecipes.length === 0) {
    return <InlineEmpty />
  }

  return (
    <div className="stack-lg">
      {dropSources.length > 0 && (
        <WikiSection title={t.detail.dropSources} description={t.detail.dropSourcesHint}>
          <DataTable>
            <thead>
              <tr>
                <th>{t.detail.dropSourceStage}</th>
                <th>{t.detail.dungeonCategory}</th>
                {hasRecommendedLevel && <th>{t.detail.levelRange}</th>}
                {hasRecommendedElements && <th>{t.detail.recommendedElements}</th>}
                {hasStaminaCost && <th>{t.detail.staminaCost}</th>}
                <th>{t.detail.dropSourceType}</th>
              </tr>
            </thead>
            <tbody>
              {dropSources.map((src) => {
                const elements = src.stage.recommendedElements ?? src.dungeon.recommendedElements
                const stamina = src.stage.staminaCost ?? src.dungeon.staminaCost
                return (
                  <tr key={src.key}>
                    <td>
                      <EntityLink
                        kind="dungeonStage"
                        id={src.stage.id}
                        dungeonId={src.dungeon.id}
                      />
                    </td>
                    <td>
                      <TagPill label={t.dungeonCategories[src.dungeon.category]} />
                    </td>
                    {hasRecommendedLevel && (
                      <td className="mono num" style={{ whiteSpace: 'nowrap' }}>
                        {src.stage.recommendedLevel !== undefined
                          ? `Lv.${src.stage.recommendedLevel}`
                          : '—'}
                      </td>
                    )}
                    {hasRecommendedElements && (
                      <td>
                        {elements && elements.length > 0 ? (
                          <div className="row" style={{ gap: 4 }}>
                            {elements.map((el) => (
                              <ElementBadge key={el} element={el} />
                            ))}
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                    )}
                    {hasStaminaCost && (
                      <td>{stamina ? <ItemStackList items={[stamina]} /> : '—'}</td>
                    )}
                    <td>
                      <div className="row" style={{ gap: 4 }}>
                        {src.kinds.map((kind) => (
                          <TagPill key={kind} label={getDropSourceKindLabel(kind, t)} />
                        ))}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </DataTable>
        </WikiSection>
      )}

      {matchingRecipes.length > 0 && (
        <WikiSection
          title={t.detail.equipmentForgeTab}
          actions={
            <FieldGroup label={t.detail.homesteadCraftStation} layout="inline">
              {buildingIds.map((buildingId) => (
                <EntityLink key={buildingId} kind="homestead" id={buildingId} />
              ))}
            </FieldGroup>
          }
        >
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
        </WikiSection>
      )}
    </div>
  )
}

interface HomesteadForgeRecipesTabProps {
  buildingId: string
}

export function HomesteadForgeRecipesTab({ buildingId }: HomesteadForgeRecipesTabProps) {
  const { t } = useI18n()
  const recipes = useMemo(
    () => EQUIPMENT_SYSTEM.forgeRecipes.filter((r) => r.buildingId === buildingId),
    [buildingId],
  )

  if (recipes.length === 0) return <InlineEmpty />

  return (
    <div className="stack-lg">
      <WikiSection title={t.detail.homesteadRecipesTab}>
        <div className="stack">
          {recipes.map((recipe) => (
            <ForgeRecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      </WikiSection>
    </div>
  )
}
