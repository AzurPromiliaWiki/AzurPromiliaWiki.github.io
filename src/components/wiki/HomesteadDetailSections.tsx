import { Egg, Wrench } from 'lucide-react'
import { Chip, Chips } from 'material/react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { DataTable } from '@/components/wiki/DataTable'
import { EntityLink } from '@/components/wiki/EntityLink'
import { formatDuration } from '@/components/wiki/kibo-detail/shared'
import { SectionCard } from '@/components/wiki/SectionCard'
import { InlineEmpty } from '@/components/wiki/StatePanel'
import { ItemStackList, TagPill } from '@/components/wiki/WikiBadges'
import { FieldGroup, WikiSection } from '@/components/wiki/WikiSection'
import { useI18n } from '@/contexts/I18nContext'
import { EGGS_LIST, KIBO_LIST } from '@/data'
import { HOMESTEAD_BY_ID } from '@/data/indexes'
import { formatMessage, resolveLocalizedText, type Locale } from '@/i18n'
import type { TranslationSchema } from '@/i18n/messages/zh'
import type {
  HomesteadEntry,
  HomesteadGatheringDrop,
  HomesteadUnlockCondition,
} from '@/types/wiki'

const ROMAN_DIFFICULTY = ['', 'Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ'] as const

function formatDifficultyCode(difficulty: number | undefined): string {
  if (!difficulty || difficulty <= 0) return ''
  return ROMAN_DIFFICULTY[difficulty] ?? String(difficulty)
}

function formatUnlockCondition(
  cond: HomesteadUnlockCondition | undefined,
  locale: Locale,
  t: TranslationSchema,
): string | undefined {
  if (!cond) return undefined
  if (cond.kind === 'homeLevel' && cond.level !== undefined) {
    return formatMessage(t.detail.homesteadUnlockHomeLevel, { level: cond.level })
  }
  if (cond.kind === 'playerLevel' && cond.level !== undefined) {
    return formatMessage(t.detail.homesteadUnlockPlayerLevel, { level: cond.level })
  }
  if (cond.kind === 'technology') {
    const name = resolveLocalizedText(cond.techName, locale) || `#${cond.techNodeId ?? ''}`
    return formatMessage(t.detail.homesteadUnlockTech, { name })
  }
  if (cond.kind === 'quest') {
    const name = resolveLocalizedText(cond.questName, locale) || `#${cond.questId ?? ''}`
    return formatMessage(t.detail.homesteadUnlockQuest, { name })
  }
  if (cond.kind === 'dungeonStage') {
    const name =
      resolveLocalizedText(cond.dungeonName, locale) || `#${cond.dungeonStageId ?? ''}`
    return formatMessage(t.detail.homesteadUnlockDungeonStage, {
      stars: cond.stars ?? 1,
      name,
      difficulty: formatDifficultyCode(cond.difficulty),
    })
  }
  return cond.raw
}

function GatheringDropBadges({ drop }: { drop: HomesteadGatheringDrop }) {
  const { locale, t } = useI18n()
  const count =
    drop.minAmount === drop.maxAmount
      ? drop.minAmount
      : ([drop.minAmount, drop.maxAmount] as [number, number])
  const ratePct =
    drop.rate > 0 && drop.rate < 10000
      ? `${Number((drop.rate / 100).toFixed(2))}%`
      : undefined

  const dropTypeLabel = drop.dropTypeName
    ? resolveLocalizedText(drop.dropTypeName, locale)
    : undefined

  return (
    <div className="row-between" style={{ gap: 8, width: '100%' }}>
      <div className="row" style={{ gap: 6, alignItems: 'center' }}>
        <EntityLink kind={drop.kind} id={drop.id} count={count} />
        {drop.isUnlock && <TagPill label={t.detail.homesteadDropUnlockBadge} tone="accent" />}
        {dropTypeLabel && <TagPill label={dropTypeLabel} />}
      </div>
      <div className="row" style={{ gap: 6 }}>
        {drop.dropTimeSeconds > 0 && (
          <TagPill
            label={formatMessage(t.detail.homesteadDropInterval, {
              duration: formatDuration(drop.dropTimeSeconds, t),
            })}
          />
        )}
        {ratePct && <TagPill label={ratePct} tone="accent" />}
      </div>
    </div>
  )
}

interface HomesteadOverviewBlocksProps {
  entry: HomesteadEntry
}

export function HomesteadOverviewBlocks({ entry }: HomesteadOverviewBlocksProps) {
  const { locale, t, localePath } = useI18n()
  const craftUnlock = formatUnlockCondition(entry.craftRecipe?.unlockCondition, locale, t)

  const hasAny = Boolean(
    entry.craftRecipe ||
      entry.buildLimits?.length ||
      entry.repairMaterials?.length ||
      entry.worldBuffs?.length ||
      entry.linkedWorldBuildingIds?.length ||
      entry.buildingType === 'hatching',
  )

  if (!hasAny) return null

  return (
    <div className="stack-lg">
      {entry.craftRecipe && (
        <WikiSection
          title={t.detail.homesteadCraftRecipe}
          actions={
            <>
              {entry.craftRecipe.craftSeconds > 0 && (
                <TagPill label={formatDuration(entry.craftRecipe.craftSeconds, t)} />
              )}
              {craftUnlock && <TagPill label={craftUnlock} tone="accent" />}
            </>
          }
        >
          <SectionCard>
            {entry.craftRecipe.stationIds.length > 0 && (
              <FieldGroup label={t.detail.homesteadCraftStation} layout="inline">
                {entry.craftRecipe.stationIds.map((stationId) => (
                  <EntityLink key={stationId} kind="homestead" id={stationId} compact />
                ))}
              </FieldGroup>
            )}

            {entry.craftRecipe.materials.length > 0 && (
              <FieldGroup label={t.detail.homesteadCraftMaterials} layout="inline">
                <ItemStackList items={entry.craftRecipe.materials} />
              </FieldGroup>
            )}
          </SectionCard>
        </WikiSection>
      )}

      {entry.buildLimits && entry.buildLimits.length > 0 && (
        <WikiSection title={t.detail.homesteadBuildLimits}>
          <SectionCard>
            <div className="row" style={{ gap: 8 }}>
              {entry.buildLimits.map((limit, idx) => {
                const condText = formatUnlockCondition(limit.unlockCondition, locale, t)
                const descText = limit.unlockDesc
                  ? resolveLocalizedText(limit.unlockDesc, locale)
                  : formatMessage(t.detail.homesteadBuildLimitCap, { count: limit.totalCap })
                return (
                  <span key={`${limit.totalCap}-${idx}`} className="md-pill">
                    {condText && <span className="muted">{condText}</span>}
                    <strong>{descText}</strong>
                  </span>
                )
              })}
            </div>
          </SectionCard>
        </WikiSection>
      )}

      {entry.repairMaterials && entry.repairMaterials.length > 0 && (
        <WikiSection title={t.detail.homesteadRepairMaterials}>
          <SectionCard>
            <ItemStackList items={entry.repairMaterials} />
          </SectionCard>
        </WikiSection>
      )}

      {entry.worldBuffs && entry.worldBuffs.length > 0 && (
        <WikiSection title={t.detail.homesteadWorldBuffs}>
          <div className="stack">
            {entry.worldBuffs.map((buff) => (
              <SectionCard key={buff.id}>
                {buff.description && (
                  <div className="t-title-sm">{resolveLocalizedText(buff.description, locale)}</div>
                )}
                {buff.drop && <GatheringDropBadges drop={buff.drop} />}
              </SectionCard>
            ))}
          </div>
        </WikiSection>
      )}

      {entry.linkedWorldBuildingIds && entry.linkedWorldBuildingIds.length > 0 && (
        <WikiSection
          title={t.detail.homesteadLinkedWorldBuildings}
          meta={<span className="md-pill num">{entry.linkedWorldBuildingIds.length}</span>}
        >
          <div className="static-list">
            {entry.linkedWorldBuildingIds.map((wid) => {
              const worldBld = HOMESTEAD_BY_ID.get(wid)
              const buffSummary = worldBld
                ? resolveLocalizedText(worldBld.summary, locale)
                : undefined
              return (
                <div key={wid} className="static-row inline">
                  <EntityLink kind="homestead" id={wid} compact />
                  {buffSummary && (
                    <span className="muted t-body-sm" style={{ flex: 1, textAlign: 'right' }}>
                      {buffSummary}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        </WikiSection>
      )}

      {entry.buildingType === 'hatching' && (
        <SectionCard tone="subtle">
          <div className="row-between" style={{ gap: 12 }}>
            <div className="row-nowrap" style={{ gap: 8 }}>
              <Egg size={16} className="muted" />
              <span className="t-body-md">{t.detail.homesteadHatchingLinkHint}</span>
            </div>
            <Link to={localePath('kibo/eggs')} className="md-pill accent">
              <span>{t.modules.eggs.title}</span>
              <span className="mono num">{EGGS_LIST.length}</span>
            </Link>
          </div>
        </SectionCard>
      )}
    </div>
  )
}

interface HomesteadRecipesTabProps {
  entry: HomesteadEntry
}

export function HomesteadRecipesTab({ entry }: HomesteadRecipesTabProps) {
  const { locale, t } = useI18n()
  const [selectedTabId, setSelectedTabId] = useState<number | 'all'>('all')
  const [selectedDifficulty, setSelectedDifficulty] = useState<number | 'all'>('all')

  // Filter out "全部" (all) tab IDs (201, 7001) so we render a single clean "All" pill
  const filterTabs = useMemo(() => {
    const tabs = entry.tabs ?? []
    const specific = tabs.filter((tab) => tab.id !== 201 && tab.id !== 7001)
    if (specific.length <= 1) return []
    return specific.filter((tab) => entry.recipes.some((r) => r.tabId === tab.id))
  }, [entry.recipes, entry.tabs])

  const difficultyTabs = useMemo(() => {
    if (filterTabs.length > 0) return []
    const diffs = new Set<number>()
    for (const r of entry.recipes) {
      if (r.output.kind === 'equipmentPool' && r.output.difficulty) {
        diffs.add(r.output.difficulty)
      }
    }
    if (diffs.size <= 1) return []
    return [...diffs].sort((a, b) => a - b)
  }, [entry.recipes, filterTabs.length])

  const filteredRecipes = useMemo(() => {
    return entry.recipes.filter((recipe) => {
      if (selectedTabId !== 'all' && recipe.tabId !== selectedTabId) return false
      if (selectedDifficulty !== 'all' && recipe.output.difficulty !== selectedDifficulty) return false
      return true
    })
  }, [entry.recipes, selectedDifficulty, selectedTabId])

  if (entry.recipes.length === 0) {
    return <InlineEmpty />
  }

  return (
    <div className="stack">
      <div className="row-between" style={{ gap: 10 }}>
        {filterTabs.length > 0 ? (
          <Chips
            selection="single"
            selectionRequired
            value={selectedTabId === 'all' ? 'all' : String(selectedTabId)}
            onChange={(e) => {
              const next = e.detail.value
              if (typeof next === 'string') {
                setSelectedTabId(next === 'all' ? 'all' : Number(next))
              }
            }}
          >
            <Chip
              variant="filter"
              value="all"
              label={`${t.filters.filterAll} ${entry.recipes.length}`}
            />
            {filterTabs.map((tab) => {
              const count = entry.recipes.filter((r) => r.tabId === tab.id).length
              return (
                <Chip
                  key={tab.id}
                  variant="filter"
                  value={String(tab.id)}
                  label={`${resolveLocalizedText(tab.name, locale)} ${count}`}
                />
              )
            })}
          </Chips>
        ) : difficultyTabs.length > 0 ? (
          <Chips
            selection="single"
            selectionRequired
            value={selectedDifficulty === 'all' ? 'all' : String(selectedDifficulty)}
            onChange={(e) => {
              const next = e.detail.value
              if (typeof next === 'string') {
                setSelectedDifficulty(next === 'all' ? 'all' : Number(next))
              }
            }}
          >
            <Chip
              variant="filter"
              value="all"
              label={`${t.filters.filterAll} ${entry.recipes.length}`}
            />
            {difficultyTabs.map((diff) => {
              const count = entry.recipes.filter((r) => r.output.difficulty === diff).length
              return (
                <Chip
                  key={diff}
                  variant="filter"
                  value={String(diff)}
                  label={`${formatMessage(t.detail.homesteadDifficultyLabel, {
                    code: formatDifficultyCode(diff),
                  })} ${count}`}
                />
              )
            })}
          </Chips>
        ) : (
          <span className="muted t-label-md">
            {formatMessage(t.detail.homesteadRecipeCount, { count: filteredRecipes.length })}
          </span>
        )}
      </div>

      {filteredRecipes.length === 0 ? (
        <InlineEmpty message={t.search.noResults} />
      ) : (
        <div className="static-list">
          {filteredRecipes.map((recipe) => {
            const unlockText = formatUnlockCondition(recipe.unlockCondition, locale, t)
            return (
              <div key={recipe.id} className="static-row">
                <div className="row-between" style={{ gap: 8 }}>
                  <div className="row" style={{ gap: 6, alignItems: 'center' }}>
                    {recipe.output.kind === 'item' ? (
                      <EntityLink
                        kind="item"
                        id={recipe.output.id}
                        count={recipe.output.amount > 1 ? recipe.output.amount : undefined}
                      />
                    ) : recipe.output.kind === 'homestead' ? (
                      <EntityLink
                        kind="homestead"
                        id={recipe.output.id}
                        count={recipe.output.amount > 1 ? recipe.output.amount : undefined}
                      />
                    ) : recipe.output.kind === 'equipmentPool' && recipe.output.dungeonStageId ? (
                      <EntityLink
                        kind="dungeonStage"
                        id={recipe.output.dungeonStageId}
                        dungeonId={recipe.output.dungeonId}
                      />
                    ) : (
                      <span className="md-pill t-title-sm">
                        <Wrench size={13} />
                        <span>
                          {recipe.output.name
                            ? resolveLocalizedText(recipe.output.name, locale)
                            : recipe.output.id}
                        </span>
                        {recipe.output.amount > 1 && (
                          <span className="mono num">×{recipe.output.amount}</span>
                        )}
                      </span>
                    )}

                    {recipe.output.kind === 'mountSaddle' && (
                      <TagPill label={t.detail.homesteadOutputSaddle} />
                    )}
                    {recipe.output.kind === 'building' && (
                      <TagPill label={t.detail.homesteadOutputBuilding} />
                    )}
                    {recipe.qualityCount !== undefined && recipe.qualityCount > 1 && (
                      <TagPill
                        label={formatMessage(t.detail.homesteadMultiQuality, {
                          count: recipe.qualityCount,
                        })}
                        tone="accent"
                      />
                    )}
                  </div>

                  <div className="row" style={{ gap: 6 }}>
                    {recipe.craftSeconds > 0 && (
                      <TagPill label={formatDuration(recipe.craftSeconds, t)} />
                    )}
                    {recipe.satietyScore !== undefined && recipe.satietyScore > 0 && (
                      <TagPill
                        label={formatMessage(t.detail.homesteadSatietyCost, {
                          value: recipe.satietyScore,
                        })}
                      />
                    )}
                    {unlockText && <TagPill label={unlockText} tone="accent" />}
                  </div>
                </div>

                {recipe.materials && recipe.materials.length > 0 && (
                  <FieldGroup label={t.detail.homesteadCraftMaterials} layout="inline">
                    <ItemStackList items={recipe.materials} />
                  </FieldGroup>
                )}

                {recipe.materialSelects?.map((selectGroup) => (
                  <FieldGroup
                    key={selectGroup.groupId}
                    label={t.detail.homesteadMaterialSelect}
                    layout="inline"
                  >
                    <ItemStackList items={selectGroup.options} />
                  </FieldGroup>
                ))}

                {recipe.locateCost && recipe.locateCost.length > 0 && (
                  <FieldGroup label={t.detail.homesteadForgeLocateCost} layout="inline">
                    <ItemStackList items={recipe.locateCost} />
                  </FieldGroup>
                )}

                {recipe.output.kind === 'equipmentPool' &&
                  recipe.output.pool &&
                  recipe.output.pool.length > 0 && (
                    <FieldGroup
                      label={`${t.detail.homesteadForgeOutputPool} (${recipe.output.pool.length})`}
                    >
                      <div className="row" style={{ gap: 6 }}>
                        {recipe.output.pool.map((poolItem) => (
                          <EntityLink
                            key={poolItem.equipmentId}
                            kind="equipment"
                            id={poolItem.equipmentId}
                            suffix={
                              <span className="mono num t-label-sm">
                                {Number((poolItem.rate / 100).toFixed(2))}%
                              </span>
                            }
                          />
                        ))}
                      </div>
                    </FieldGroup>
                  )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function HomesteadGatheringDropsTab({ entry }: HomesteadOverviewBlocksProps) {
  const drops = entry.gatheringDrops ?? []

  if (drops.length === 0) {
    return <InlineEmpty />
  }

  return (
    <div className="static-list">
      {drops.map((drop) => (
        <div key={drop.productCollectionId} className="static-row">
          <GatheringDropBadges drop={drop} />
        </div>
      ))}
    </div>
  )
}

interface HomesteadWorkersTabProps {
  entry: HomesteadEntry
}

export function HomesteadWorkersTab({ entry }: HomesteadWorkersTabProps) {
  const { locale, t } = useI18n()

  const compatibleKibo = useMemo(() => {
    if (entry.laborRoles.length === 0) return []
    const roleSet = new Set(entry.laborRoles)
    const sizeSet = new Set(entry.petSizes)
    return KIBO_LIST.filter((kibo) => {
      if (!kibo.homesteadRoles?.some((r) => roleSet.has(r))) return false
      if (sizeSet.size > 0 && kibo.homestead?.size && !sizeSet.has(kibo.homestead.size)) return false
      return true
    })
  }, [entry.laborRoles, entry.petSizes])

  const workerRows = useMemo(() => {
    const roleSet = new Set(entry.laborRoles)
    const buildingTalentGroupSet = new Set((entry.talents ?? []).map((item) => item.groupId))
    const rows: Array<{
      key: string
      kibo: (typeof KIBO_LIST)[number]
      role: (typeof entry.laborRoles)[number]
      scoreRange?: [number, number]
      upperRange?: [number, number]
      talents: NonNullable<HomesteadEntry['talents']>
    }> = []

    for (const kibo of compatibleKibo) {
      const matchingDetails = (kibo.homestead?.laborDetails ?? []).filter((d) =>
        roleSet.has(d.role),
      )
      if (matchingDetails.length > 0) {
        for (const detail of matchingDetails) {
          const matchingTalents = (detail.talents ?? []).filter((talent) =>
            buildingTalentGroupSet.has(talent.groupId),
          )
          rows.push({
            key: `${kibo.id}-${detail.role}`,
            kibo,
            role: detail.role,
            scoreRange: detail.scoreRange,
            upperRange: detail.upperRange,
            talents: matchingTalents,
          })
        }
      } else {
        const fallbackRole = kibo.homesteadRoles?.find((r) => roleSet.has(r)) ?? entry.laborRoles[0]
        if (fallbackRole) {
          rows.push({
            key: `${kibo.id}-${fallbackRole}`,
            kibo,
            role: fallbackRole,
            talents: [],
          })
        }
      }
    }

    rows.sort((a, b) => {
      const aMax = a.scoreRange?.[1] ?? -1
      const bMax = b.scoreRange?.[1] ?? -1
      if (bMax !== aMax) return bMax - aMax
      const aMin = a.scoreRange?.[0] ?? -1
      const bMin = b.scoreRange?.[0] ?? -1
      if (bMin !== aMin) return bMin - aMin
      const aUp = a.upperRange?.[1] ?? -1
      const bUp = b.upperRange?.[1] ?? -1
      if (bUp !== aUp) return bUp - aUp
      return (a.kibo.gameId ?? 0) - (b.kibo.gameId ?? 0)
    })

    return rows
  }, [compatibleKibo, entry.laborRoles, entry.talents])

  const showRoleColumn = entry.laborRoles.length > 1
  const showTalentsColumn = Boolean(entry.talents?.length)

  const kiboIdsByTalentGroup = useMemo(() => {
    const map = new Map<number, string[]>()
    if (!entry.talents?.length) return map
    const talentGroupSet = new Set(entry.talents.map((item) => item.groupId))
    for (const kibo of compatibleKibo) {
      for (const detail of kibo.homestead?.laborDetails ?? []) {
        for (const talent of detail.talents ?? []) {
          if (!talentGroupSet.has(talent.groupId)) continue
          const list = map.get(talent.groupId) ?? []
          if (!list.includes(kibo.id)) list.push(kibo.id)
          map.set(talent.groupId, list)
        }
      }
    }
    return map
  }, [compatibleKibo, entry.talents])

  return (
    <div className="stack-lg">
      <WikiSection
        title={t.detail.homesteadCompatibleKibo}
        meta={entry.laborRoles.map((role) => (
          <span key={role} className="md-pill accent">
            {entry.laborRoleIcons?.[role] && (
              <img
                src={entry.laborRoleIcons[role]}
                alt=""
                loading="lazy"
                style={{ width: 14, height: 14, objectFit: 'contain' }}
              />
            )}
            <span>{t.homesteadRoles[role]}</span>
          </span>
        ))}
        actions={
          <span className="mono num muted t-label-md">
            {formatMessage(t.detail.homesteadCompatibleKiboCount, { count: compatibleKibo.length })}
          </span>
        }
      >
        {workerRows.length > 0 ? (
          <DataTable>
            <thead>
              <tr>
                <th>{t.modules.kibo.title}</th>
                <th>{t.detail.homesteadSize}</th>
                {showRoleColumn && <th>{t.detail.homesteadRoles}</th>}
                <th>{t.detail.laborScore}</th>
                <th>{t.detail.laborUpper}</th>
                {showTalentsColumn && <th>{t.detail.kiboHomesteadTalents}</th>}
              </tr>
            </thead>
            <tbody>
              {workerRows.map((row) => (
                <tr key={row.key}>
                  <td>
                    <EntityLink kind="kibo" id={row.kibo.id} />
                  </td>
                  <td>
                    {row.kibo.homestead?.size ? t.homesteadSizes[row.kibo.homestead.size] : '—'}
                  </td>
                  {showRoleColumn && (
                    <td>
                      <TagPill label={t.homesteadRoles[row.role]} />
                    </td>
                  )}
                  <td className="mono num">
                    {row.scoreRange ? `${row.scoreRange[0]} – ${row.scoreRange[1]}` : '—'}
                  </td>
                  <td className="mono num">
                    {row.upperRange ? `${row.upperRange[0]} – ${row.upperRange[1]}` : '—'}
                  </td>
                  {showTalentsColumn && (
                    <td>
                      {row.talents.length > 0 ? (
                        <div className="row" style={{ gap: 4 }}>
                          {row.talents.map((talent) => (
                            <EntityLink
                              key={talent.groupId}
                              kind="homesteadTalent"
                              id={String(talent.groupId)}
                              link={false}
                            />
                          ))}
                        </div>
                      ) : (
                        '—'
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </DataTable>
        ) : (
          <InlineEmpty />
        )}
      </WikiSection>

      {entry.talents && entry.talents.length > 0 && (
        <WikiSection
          title={t.detail.homesteadCompatibleTalents}
          meta={<span className="md-pill num">{entry.talents.length}</span>}
        >
          <div className="grid-2">
            {entry.talents.map((talent) => {
              const iconSrc = talent.iconUrl ?? talent.tagIconUrl
              const kiboIds = kiboIdsByTalentGroup.get(talent.groupId) ?? []
              return (
                <SectionCard
                  key={talent.groupId}
                  title={resolveLocalizedText(talent.name, locale) ?? undefined}
                  leading={
                    iconSrc ? (
                      <img
                        src={iconSrc}
                        alt={resolveLocalizedText(talent.name, locale) ?? ''}
                        loading="lazy"
                        style={{ width: 22, height: 22, objectFit: 'contain', flexShrink: 0 }}
                      />
                    ) : undefined
                  }
                  actions={
                    <span className="md-pill mono num t-label-sm">
                      Lv.
                      {talent.minLevel === talent.maxLevel
                        ? talent.minLevel
                        : `${talent.minLevel}–${talent.maxLevel}`}
                    </span>
                  }
                >
                  <div className="stack-sm" style={{ gap: 4 }}>
                    {talent.levels.map((lv) => (
                      <div key={lv.level} className="t-body-sm" style={{ display: 'flex', gap: 6 }}>
                        <span className="mono num muted" style={{ flexShrink: 0, fontWeight: 600 }}>
                          Lv.{lv.level}
                        </span>
                        <span className="muted">{resolveLocalizedText(lv.description, locale)}</span>
                      </div>
                    ))}
                  </div>

                  {kiboIds.length > 0 && (
                    <div className="row" style={{ gap: 4, paddingTop: 4 }}>
                      {kiboIds.map((kiboId) => (
                        <EntityLink key={kiboId} kind="kibo" id={kiboId} compact />
                      ))}
                    </div>
                  )}
                </SectionCard>
              )
            })}
          </div>
        </WikiSection>
      )}
    </div>
  )
}
