import { Egg, Hammer, Wrench } from 'lucide-react'
import { TextField } from 'material/react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EntityLink } from '@/components/wiki/EntityLink'
import { formatDuration } from '@/components/wiki/kibo-detail/shared'
import { ItemStackList, TagPill } from '@/components/wiki/WikiBadges'
import { useI18n } from '@/contexts/I18nContext'
import { EGGS_LIST, KIBO_LIST } from '@/data'
import { HOMESTEAD_BY_ID, ITEM_BY_ID } from '@/data/indexes'
import { formatMessage, resolveLocalizedText, type Locale } from '@/i18n'
import type { TranslationSchema } from '@/i18n/messages/zh'
import type {
  HomesteadEntry,
  HomesteadProductionRecipe,
  HomesteadUnlockCondition,
} from '@/types/wiki'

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
  return cond.raw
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
  } else if (recipe.output.name) {
    parts.push(resolveLocalizedText(recipe.output.name, locale))
  }
  for (const mat of recipe.materials ?? []) {
    const item = ITEM_BY_ID.get(mat.itemId)
    if (item) parts.push(resolveLocalizedText(item.name, locale))
  }
  for (const opt of recipe.materialSelect?.options ?? []) {
    const item = ITEM_BY_ID.get(opt.itemId)
    if (item) parts.push(resolveLocalizedText(item.name, locale))
  }
  if (recipe.unlockCondition?.techName) {
    parts.push(resolveLocalizedText(recipe.unlockCondition.techName, locale))
  }
  return parts.join(' ').toLowerCase()
}

export function HomesteadRecipesTab({ entry }: HomesteadRecipesTabProps) {
  const { locale, t } = useI18n()
  const [selectedTabId, setSelectedTabId] = useState<number | 'all'>('all')
  const [query, setQuery] = useState('')

  // Filter out "全部" (all) tab IDs (201, 7001) so we render a single clean "All" pill
  const filterTabs = useMemo(() => {
    const tabs = entry.tabs ?? []
    const specific = tabs.filter((tab) => tab.id !== 201 && tab.id !== 7001)
    if (specific.length <= 1) return []
    return specific.filter((tab) => entry.recipes.some((r) => r.tabId === tab.id))
  }, [entry.recipes, entry.tabs])

  const filteredRecipes = useMemo(() => {
    const trimmed = query.trim().toLowerCase()
    return entry.recipes.filter((recipe) => {
      if (selectedTabId !== 'all' && recipe.tabId !== selectedTabId) return false
      if (trimmed && !getRecipeSearchText(recipe, locale).includes(trimmed)) return false
      return true
    })
  }, [entry.recipes, locale, query, selectedTabId])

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

                {recipe.materialSelect && recipe.materialSelect.options.length > 0 && (
                  <div className="row" style={{ gap: 6, alignItems: 'center' }}>
                    <span className="muted" style={{ fontSize: 12 }}>
                      {t.detail.homesteadMaterialSelect}:
                    </span>
                    <ItemStackList items={recipe.materialSelect.options} />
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

interface HomesteadWorkersTabProps {
  entry: HomesteadEntry
}

export function HomesteadWorkersTab({ entry }: HomesteadWorkersTabProps) {
  const { t } = useI18n()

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

        {compatibleKibo.length > 0 ? (
          <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
            {compatibleKibo.map((kibo) => (
              <EntityLink key={kibo.id} kind="kibo" id={kibo.id} />
            ))}
          </div>
        ) : (
          <p className="muted" style={{ fontSize: 13, margin: 0 }}>{t.detail.noExtraData}</p>
        )}
      </div>
    </div>
  )
}
