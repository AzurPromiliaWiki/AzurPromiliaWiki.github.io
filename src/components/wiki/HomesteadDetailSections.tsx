import { Egg, Hammer, MapPin, Sparkles, Wrench } from 'lucide-react'
import { TextField } from 'material/react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EntityLink } from '@/components/wiki/EntityLink'
import { formatDuration } from '@/components/wiki/kibo-detail/shared'
import { ItemStackList, TagPill } from '@/components/wiki/WikiBadges'
import { useI18n } from '@/contexts/I18nContext'
import { EGGS_LIST, KIBO_LIST } from '@/data'
import { EQUIPMENT_BY_ID, HOMESTEAD_BY_ID, ITEM_BY_ID } from '@/data/indexes'
import { formatMessage, resolveLocalizedText, type Locale } from '@/i18n'
import type { TranslationSchema } from '@/i18n/messages/zh'
import type {
  HomesteadEntry,
  HomesteadGatheringDrop,
  HomesteadProductionRecipe,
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
    const name = cond.techName ? resolveLocalizedText(cond.techName, locale) : `#${cond.techNodeId ?? ''}`
    return formatMessage(t.detail.homesteadUnlockTech, { name })
  }
  if (cond.kind === 'quest') {
    const name = cond.questName ? resolveLocalizedText(cond.questName, locale) : `#${cond.questId ?? ''}`
    return formatMessage(t.detail.homesteadUnlockQuest, { name })
  }
  if (cond.kind === 'dungeonStage') {
    const name = cond.dungeonName
      ? resolveLocalizedText(cond.dungeonName, locale)
      : `#${cond.dungeonStageId ?? ''}`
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

  return (
    <div className="stack">
      {entry.craftRecipe && (
        <div className="surface-sub stack-sm" style={{ gap: 10 }}>
          <div className="row-between" style={{ gap: 8 }}>
            <div className="row-nowrap" style={{ gap: 6 }}>
              <Hammer size={14} className="muted" />
              <span className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
                {t.detail.homesteadCraftRecipe}
              </span>
            </div>
            <div className="row" style={{ gap: 6 }}>
              {entry.craftRecipe.craftSeconds > 0 && (
                <TagPill label={formatDuration(entry.craftRecipe.craftSeconds, t)} />
              )}
              {craftUnlock && <TagPill label={craftUnlock} tone="accent" />}
            </div>
          </div>

          {entry.craftRecipe.stationIds.length > 0 && (
            <div className="row" style={{ gap: 6, alignItems: 'center' }}>
              <span className="muted" style={{ fontSize: 12 }}>
                {t.detail.homesteadCraftStation}:
              </span>
              {entry.craftRecipe.stationIds.map((stationId) => (
                <EntityLink key={stationId} kind="homestead" id={stationId} compact />
              ))}
            </div>
          )}

          {entry.craftRecipe.materials.length > 0 && (
            <div className="row" style={{ gap: 6, alignItems: 'center' }}>
              <span className="muted" style={{ fontSize: 12 }}>
                {t.detail.homesteadCraftMaterials}:
              </span>
              <ItemStackList items={entry.craftRecipe.materials} />
            </div>
          )}
        </div>
      )}

      {entry.buildLimits && entry.buildLimits.length > 0 && (
        <div className="surface-sub stack-sm" style={{ gap: 8 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
            {t.detail.homesteadBuildLimits}
          </div>
          <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
            {entry.buildLimits.map((limit, idx) => {
              const condText = formatUnlockCondition(limit.unlockCondition, locale, t)
              const descText = limit.unlockDesc
                ? resolveLocalizedText(limit.unlockDesc, locale)
                : formatMessage(t.detail.homesteadBuildLimitCap, { count: limit.totalCap })
              return (
                <span key={`${limit.totalCap}-${idx}`} className="md-pill" style={{ fontSize: 12 }}>
                  {condText && <span className="muted">{condText}</span>}
                  <strong>{descText}</strong>
                </span>
              )
            })}
          </div>
        </div>
      )}

      {entry.repairMaterials && entry.repairMaterials.length > 0 && (
        <div className="surface-sub stack-sm" style={{ gap: 8 }}>
          <div className="row-nowrap" style={{ gap: 6 }}>
            <Hammer size={14} className="muted" />
            <span className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
              {t.detail.homesteadRepairMaterials}
            </span>
          </div>
          <ItemStackList items={entry.repairMaterials} />
        </div>
      )}

      {entry.worldBuffs && entry.worldBuffs.length > 0 && (
        <div className="surface-sub stack-sm" style={{ gap: 10 }}>
          <div className="row-nowrap" style={{ gap: 6 }}>
            <Sparkles size={14} className="muted" />
            <span className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
              {t.detail.homesteadWorldBuffs}
            </span>
          </div>
          <div className="stack-sm" style={{ gap: 8 }}>
            {entry.worldBuffs.map((buff) => (
              <div
                key={buff.id}
                className="stack-sm"
                style={{
                  gap: 6,
                  padding: '8px 10px',
                  borderRadius: 10,
                  border: '1px solid var(--mtrl-sys-color-outline-variant)',
                }}
              >
                {buff.description && (
                  <div style={{ fontSize: 13, fontWeight: 500 }}>
                    {resolveLocalizedText(buff.description, locale)}
                  </div>
                )}
                {buff.drop && <GatheringDropBadges drop={buff.drop} />}
              </div>
            ))}
          </div>
        </div>
      )}

      {entry.linkedWorldBuildingIds && entry.linkedWorldBuildingIds.length > 0 && (
        <div className="surface-sub stack-sm" style={{ gap: 10 }}>
          <div className="row-between" style={{ gap: 8 }}>
            <div className="row-nowrap" style={{ gap: 6 }}>
              <MapPin size={14} className="muted" />
              <span className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
                {t.detail.homesteadLinkedWorldBuildings}
              </span>
            </div>
            <span className="mono muted" style={{ fontSize: 12 }}>
              {entry.linkedWorldBuildingIds.length}
            </span>
          </div>
          <div className="stack-sm" style={{ gap: 6 }}>
            {entry.linkedWorldBuildingIds.map((wid) => {
              const worldBld = HOMESTEAD_BY_ID.get(wid)
              const buffSummary = worldBld
                ? resolveLocalizedText(worldBld.summary, locale)
                : undefined
              return (
                <div
                  key={wid}
                  className="row-between"
                  style={{
                    gap: 8,
                    padding: '6px 10px',
                    borderRadius: 10,
                    border: '1px solid var(--mtrl-sys-color-outline-variant)',
                  }}
                >
                  <EntityLink kind="homestead" id={wid} compact />
                  {buffSummary && (
                    <span className="muted" style={{ fontSize: 12, flex: 1, textAlign: 'right' }}>
                      {buffSummary}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {entry.buildingType === 'hatching' && (
        <div className="surface-sub row-between" style={{ gap: 12 }}>
          <div className="row-nowrap" style={{ gap: 8 }}>
            <Egg size={16} className="muted" />
            <span style={{ fontSize: 13 }}>{t.detail.homesteadHatchingLinkHint}</span>
          </div>
          <Link to={localePath('eggs')} className="md-pill accent" style={{ textDecoration: 'none' }}>
            <span>{t.modules.eggs.title}</span>
            <span className="mono">{EGGS_LIST.length}</span>
          </Link>
        </div>
      )}
    </div>
  )
}

interface HomesteadRecipesTabProps {
  entry: HomesteadEntry
}

function getRecipeSearchText(recipe: HomesteadProductionRecipe, locale: Locale): string {
  const parts: string[] = []
  if (recipe.output.kind === 'item') {
    const item = ITEM_BY_ID.get(recipe.output.id)
    if (item) parts.push(resolveLocalizedText(item.name, locale))
  } else if (recipe.output.kind === 'homestead') {
    const bld = HOMESTEAD_BY_ID.get(recipe.output.id)
    if (bld) parts.push(resolveLocalizedText(bld.name, locale))
  } else if (recipe.output.kind === 'equipmentPool') {
    if (recipe.output.name) {
      parts.push(resolveLocalizedText(recipe.output.name, locale))
    }
    for (const poolItem of recipe.output.pool ?? []) {
      const equip = EQUIPMENT_BY_ID.get(poolItem.equipmentId)
      if (equip) parts.push(resolveLocalizedText(equip.name, locale))
    }
  } else if (recipe.output.name) {
    parts.push(resolveLocalizedText(recipe.output.name, locale))
  }
  for (const mat of recipe.materials ?? []) {
    const item = ITEM_BY_ID.get(mat.itemId)
    if (item) parts.push(resolveLocalizedText(item.name, locale))
  }
  for (const selectGroup of recipe.materialSelects ?? []) {
    for (const opt of selectGroup.options) {
      const item = ITEM_BY_ID.get(opt.itemId)
      if (item) parts.push(resolveLocalizedText(item.name, locale))
    }
  }
  for (const cost of recipe.locateCost ?? []) {
    const item = ITEM_BY_ID.get(cost.itemId)
    if (item) parts.push(resolveLocalizedText(item.name, locale))
  }
  if (recipe.unlockCondition?.techName) {
    parts.push(resolveLocalizedText(recipe.unlockCondition.techName, locale))
  }
  if (recipe.unlockCondition?.dungeonName) {
    parts.push(resolveLocalizedText(recipe.unlockCondition.dungeonName, locale))
  }
  return parts.join(' ').toLowerCase()
}

export function HomesteadRecipesTab({ entry }: HomesteadRecipesTabProps) {
  const { locale, t } = useI18n()
  const [selectedTabId, setSelectedTabId] = useState<number | 'all'>('all')
  const [selectedDifficulty, setSelectedDifficulty] = useState<number | 'all'>('all')
  const [query, setQuery] = useState('')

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
    const trimmed = query.trim().toLowerCase()
    return entry.recipes.filter((recipe) => {
      if (selectedTabId !== 'all' && recipe.tabId !== selectedTabId) return false
      if (selectedDifficulty !== 'all' && recipe.output.difficulty !== selectedDifficulty) return false
      if (trimmed && !getRecipeSearchText(recipe, locale).includes(trimmed)) return false
      return true
    })
  }, [entry.recipes, locale, query, selectedDifficulty, selectedTabId])

  if (entry.recipes.length === 0) {
    return <p className="muted" style={{ fontSize: 13 }}>{t.detail.noExtraData}</p>
  }

  return (
    <div className="stack">
      <div className="row" style={{ gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
        {filterTabs.length > 0 ? (
          <div className="row" style={{ gap: 6 }}>
            <button
              type="button"
              className={selectedTabId === 'all' ? 'md-pill accent' : 'md-pill'}
              style={{ cursor: 'pointer', border: 'none' }}
              onClick={() => setSelectedTabId('all')}
            >
              <span>{t.filters.filterAll}</span>
              <span className="mono" style={{ fontSize: 11 }}>{entry.recipes.length}</span>
            </button>
            {filterTabs.map((tab) => {
              const count = entry.recipes.filter((r) => r.tabId === tab.id).length
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={selectedTabId === tab.id ? 'md-pill accent' : 'md-pill'}
                  style={{ cursor: 'pointer', border: 'none' }}
                  onClick={() => setSelectedTabId(tab.id)}
                >
                  <span>{resolveLocalizedText(tab.name, locale)}</span>
                  <span className="mono" style={{ fontSize: 11 }}>{count}</span>
                </button>
              )
            })}
          </div>
        ) : difficultyTabs.length > 0 ? (
          <div className="row" style={{ gap: 6 }}>
            <button
              type="button"
              className={selectedDifficulty === 'all' ? 'md-pill accent' : 'md-pill'}
              style={{ cursor: 'pointer', border: 'none' }}
              onClick={() => setSelectedDifficulty('all')}
            >
              <span>{t.filters.filterAll}</span>
              <span className="mono" style={{ fontSize: 11 }}>{entry.recipes.length}</span>
            </button>
            {difficultyTabs.map((diff) => {
              const count = entry.recipes.filter((r) => r.output.difficulty === diff).length
              return (
                <button
                  key={diff}
                  type="button"
                  className={selectedDifficulty === diff ? 'md-pill accent' : 'md-pill'}
                  style={{ cursor: 'pointer', border: 'none' }}
                  onClick={() => setSelectedDifficulty(diff)}
                >
                  <span>
                    {formatMessage(t.detail.homesteadDifficultyLabel, {
                      code: formatDifficultyCode(diff),
                    })}
                  </span>
                  <span className="mono" style={{ fontSize: 11 }}>{count}</span>
                </button>
              )
            })}
          </div>
        ) : (
          <span className="muted" style={{ fontSize: 12 }}>
            {formatMessage(t.detail.homesteadRecipeCount, { count: filteredRecipes.length })}
          </span>
        )}

        {entry.recipes.length > 6 && (
          <div style={{ minWidth: 220, flex: '0 1 280px' }}>
            <TextField
              variant="outlined"
              placeholder={t.detail.homesteadRecipeSearchPlaceholder}
              value={query}
              onInput={(e) => setQuery(e.detail.value)}
              style={{ width: '100%' }}
            />
          </div>
        )}
      </div>

      {filteredRecipes.length === 0 ? (
        <p className="muted" style={{ fontSize: 13 }}>{t.search.noResults}</p>
      ) : (
        <div className="list-surface">
          {filteredRecipes.map((recipe) => {
            const unlockText = formatUnlockCondition(recipe.unlockCondition, locale, t)
            return (
              <div key={recipe.id} className="list-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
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
                      <span className="md-pill" style={{ fontSize: 13, fontWeight: 500 }}>
                        <Wrench size={13} />
                        <span>
                          {recipe.output.name
                            ? resolveLocalizedText(recipe.output.name, locale)
                            : recipe.output.id}
                        </span>
                        {recipe.output.amount > 1 && (
                          <span className="mono">×{recipe.output.amount}</span>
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
                  <div className="row" style={{ gap: 6, alignItems: 'center' }}>
                    <span className="muted" style={{ fontSize: 12 }}>
                      {t.detail.homesteadCraftMaterials}:
                    </span>
                    <ItemStackList items={recipe.materials} />
                  </div>
                )}

                {recipe.materialSelects?.map((selectGroup) => (
                  <div key={selectGroup.groupId} className="row" style={{ gap: 6, alignItems: 'center' }}>
                    <span className="muted" style={{ fontSize: 12 }}>
                      {t.detail.homesteadMaterialSelect}:
                    </span>
                    <ItemStackList items={selectGroup.options} />
                  </div>
                ))}

                {recipe.locateCost && recipe.locateCost.length > 0 && (
                  <div className="row" style={{ gap: 6, alignItems: 'center' }}>
                    <span className="muted" style={{ fontSize: 12 }}>
                      {t.detail.homesteadForgeLocateCost}:
                    </span>
                    <ItemStackList items={recipe.locateCost} />
                  </div>
                )}

                {recipe.output.kind === 'equipmentPool' &&
                  recipe.output.pool &&
                  recipe.output.pool.length > 0 && (
                    <div className="stack-sm" style={{ gap: 6 }}>
                      <span className="muted" style={{ fontSize: 12 }}>
                        {t.detail.homesteadForgeOutputPool} ({recipe.output.pool.length}):
                      </span>
                      <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                        {recipe.output.pool.map((poolItem) => (
                          <EntityLink
                            key={poolItem.equipmentId}
                            kind="equipment"
                            id={poolItem.equipmentId}
                            suffix={
                              <span className="mono" style={{ fontSize: 11 }}>
                                {Number((poolItem.rate / 100).toFixed(2))}%
                              </span>
                            }
                          />
                        ))}
                      </div>
                    </div>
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
  const { t } = useI18n()
  const drops = entry.gatheringDrops ?? []

  if (drops.length === 0) {
    return <p className="muted" style={{ fontSize: 13 }}>{t.detail.noExtraData}</p>
  }

  return (
    <div className="list-surface">
      {drops.map((drop) => (
        <div key={drop.productCollectionId} className="list-row">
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
    <div className="stack">
      <div className="surface-sub stack-sm" style={{ gap: 8 }}>
        <div className="row-between" style={{ gap: 8 }}>
          <div className="row" style={{ gap: 6, alignItems: 'center' }}>
            <span className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
              {t.detail.homesteadCompatibleKibo}
            </span>
            {entry.laborRoles.map((role) => (
              <span key={role} className="md-pill accent" style={{ fontSize: 12 }}>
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
          </div>
          <span className="mono muted" style={{ fontSize: 12 }}>
            {formatMessage(t.detail.homesteadCompatibleKiboCount, { count: compatibleKibo.length })}
          </span>
        </div>

        {workerRows.length > 0 ? (
          <div className="table-wrap">
            <table className="md-table">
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
                      {row.kibo.homestead?.size
                        ? t.homesteadSizes[row.kibo.homestead.size]
                        : '—'}
                    </td>
                    {showRoleColumn && (
                      <td>
                        <TagPill label={t.homesteadRoles[row.role]} />
                      </td>
                    )}
                    <td className="mono">
                      {row.scoreRange
                        ? `${row.scoreRange[0]} – ${row.scoreRange[1]}`
                        : '—'}
                    </td>
                    <td className="mono">
                      {row.upperRange
                        ? `${row.upperRange[0]} – ${row.upperRange[1]}`
                        : '—'}
                    </td>
                    {showTalentsColumn && (
                      <td>
                        {row.talents.length > 0 ? (
                          <div className="row" style={{ gap: 4, flexWrap: 'wrap' }}>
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
            </table>
          </div>
        ) : (
          <p className="muted" style={{ fontSize: 13, margin: 0 }}>{t.detail.noExtraData}</p>
        )}
      </div>

      {entry.talents && entry.talents.length > 0 && (
        <div className="surface-sub stack-sm" style={{ gap: 10 }}>
          <div className="row-between" style={{ gap: 8 }}>
            <span className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
              {t.detail.homesteadCompatibleTalents}
            </span>
            <span className="mono muted" style={{ fontSize: 12 }}>
              {entry.talents.length}
            </span>
          </div>

          <div className="grid-2" style={{ gap: 8 }}>
            {entry.talents.map((talent) => {
              const iconSrc = talent.iconUrl ?? talent.tagIconUrl
              const kiboIds = kiboIdsByTalentGroup.get(talent.groupId) ?? []
              return (
                <div key={talent.groupId} className="surface stack-sm" style={{ padding: 10, gap: 6 }}>
                  <div className="row-between" style={{ gap: 6 }}>
                    <div className="row" style={{ gap: 6, minWidth: 0 }}>
                      {iconSrc && (
                        <img
                          src={iconSrc}
                          alt={resolveLocalizedText(talent.name, locale)}
                          loading="lazy"
                          style={{ width: 22, height: 22, objectFit: 'contain', flexShrink: 0 }}
                        />
                      )}
                      <strong style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500 }}>
                        {resolveLocalizedText(talent.name, locale)}
                      </strong>
                    </div>
                    <span className="md-pill mono" style={{ fontSize: 11, flexShrink: 0 }}>
                      Lv.{talent.minLevel === talent.maxLevel ? talent.minLevel : `${talent.minLevel}–${talent.maxLevel}`}
                    </span>
                  </div>

                  <div className="stack-sm" style={{ gap: 3 }}>
                    {talent.levels.map((lv) => (
                      <div key={lv.level} style={{ fontSize: 12, lineHeight: 1.5, display: 'flex', gap: 6 }}>
                        <span className="mono muted" style={{ flexShrink: 0, fontWeight: 600 }}>
                          Lv.{lv.level}
                        </span>
                        <span className="muted">{resolveLocalizedText(lv.description, locale)}</span>
                      </div>
                    ))}
                  </div>

                  {kiboIds.length > 0 && (
                    <div className="row" style={{ gap: 4, flexWrap: 'wrap', paddingTop: 4 }}>
                      {kiboIds.map((kiboId) => (
                        <EntityLink key={kiboId} kind="kibo" id={kiboId} compact />
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
