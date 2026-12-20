import { useMemo, useState } from 'react'
import { EmptyContentState } from '@/components/wiki/EmptyContentState'
import { EntryCard } from '@/components/wiki/EntryCard'
import { FilterBar, type FilterControl, type ViewMode } from '@/components/wiki/FilterBar'
import { PageHeader } from '@/components/wiki/PageHeader'
import { useI18n } from '@/contexts/I18nContext'
import { CHARACTERS, EQUIPMENT_LIST, getModuleDefinition, ITEMS_LIST, SOULESSENCES_LIST } from '@/data'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type {
  DungeonCategoryKey,
  ElementKey,
  EquipmentSlotKey,
  GachaCategoryKey,
  HomesteadRoleKey,
  ItemCategoryKey,
  KiboStageKey,
  ProfessionKey,
  WikiModuleKey,
} from '@/types/wiki'

const PAGE_SIZE = 60
const ITEM_BY_ID = new Map(ITEMS_LIST.map((item) => [item.id, item]))
const EQUIPMENT_BY_ID = new Map(EQUIPMENT_LIST.map((eq) => [eq.id, eq]))
const CHARACTER_BY_ID = new Map(CHARACTERS.map((char) => [char.id, char]))
const SOULESSENCE_BY_ID = new Map(SOULESSENCES_LIST.map((se) => [se.id, se]))

interface ModuleListPageProps {
  module: WikiModuleKey
}

function ModuleListContent({ module }: ModuleListPageProps) {
  const { locale, t } = useI18n()
  const [query, setQuery] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  // Module-specific filter states
  const [elementFilter, setElementFilter] = useState('')
  const [professionFilter, setProfessionFilter] = useState('')
  const [rarityFilter, setRarityFilter] = useState('')
  const [stageFilter, setStageFilter] = useState('')
  const [homesteadFilter, setHomesteadFilter] = useState('')
  const [slotFilter, setSlotFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')

  const definition = getModuleDefinition(module)
  const copy = t.modules[module]

  const resetFilters = () => {
    setQuery('')
    setElementFilter('')
    setProfessionFilter('')
    setRarityFilter('')
    setStageFilter('')
    setHomesteadFilter('')
    setSlotFilter('')
    setCategoryFilter('')
    setVisibleCount(PAGE_SIZE)
  }

  const hasActiveFilters = Boolean(
    query.trim() ||
      elementFilter ||
      professionFilter ||
      rarityFilter ||
      stageFilter ||
      homesteadFilter ||
      slotFilter ||
      categoryFilter,
  )

  const filters = useMemo<FilterControl[]>(() => {
    const entries = definition.entries
    const controls: FilterControl[] = []

    if (module === 'characters') {
      const elements = new Set<ElementKey>()
      const professions = new Set<ProfessionKey>()
      const rarities = new Set<number>()
      for (const e of entries) {
        if (e.module !== 'characters') continue
        e.elements?.forEach((el) => elements.add(el))
        if (e.profession) professions.add(e.profession)
        if (e.rarity !== undefined) rarities.add(e.rarity)
      }

      controls.push({
        id: 'element',
        label: t.filters.element,
        value: elementFilter,
        options: [...elements].map((el) => ({ value: el, label: t.elements[el] })),
        onChange: (v) => {
          setElementFilter(v)
          setVisibleCount(PAGE_SIZE)
        },
      })
      controls.push({
        id: 'profession',
        label: t.filters.profession,
        value: professionFilter,
        options: [...professions].map((p) => ({ value: p, label: t.professions[p] })),
        onChange: (v) => {
          setProfessionFilter(v)
          setVisibleCount(PAGE_SIZE)
        },
      })
      controls.push({
        id: 'rarity',
        label: t.filters.rarity,
        value: rarityFilter,
        options: [...rarities]
          .sort((a, b) => b - a)
          .map((r) => ({ value: String(r), label: `★${r}` })),
        onChange: (v) => {
          setRarityFilter(v)
          setVisibleCount(PAGE_SIZE)
        },
      })
    } else if (module === 'kibo') {
      const elements = new Set<ElementKey>()
      const stages = new Set<KiboStageKey>()
      const roles = new Set<HomesteadRoleKey>()
      for (const e of entries) {
        if (e.module !== 'kibo') continue
        e.elements?.forEach((el) => elements.add(el))
        if (e.stage) stages.add(e.stage)
        e.homesteadRoles?.forEach((r) => roles.add(r))
      }

      controls.push({
        id: 'element',
        label: t.filters.element,
        value: elementFilter,
        options: [...elements].map((el) => ({ value: el, label: t.elements[el] })),
        onChange: (v) => {
          setElementFilter(v)
          setVisibleCount(PAGE_SIZE)
        },
      })
      controls.push({
        id: 'stage',
        label: t.filters.stage,
        value: stageFilter,
        options: [...stages].map((s) => ({ value: s, label: t.kiboStages[s] })),
        onChange: (v) => {
          setStageFilter(v)
          setVisibleCount(PAGE_SIZE)
        },
      })
      controls.push({
        id: 'homesteadRole',
        label: t.filters.homesteadRole,
        value: homesteadFilter,
        options: [...roles].map((r) => ({ value: r, label: t.homesteadRoles[r] })),
        onChange: (v) => {
          setHomesteadFilter(v)
          setVisibleCount(PAGE_SIZE)
        },
      })
    } else if (module === 'soulessences') {
      const professions = new Set<ProfessionKey>()
      const rarities = new Set<number>()
      let hasUniversal = false
      for (const e of entries) {
        if (e.module !== 'soulessences') continue
        if (e.profession) {
          professions.add(e.profession)
        } else {
          hasUniversal = true
        }
        if (e.rarity !== undefined) rarities.add(e.rarity)
      }

      const profOptions: Array<{ value: string; label: string }> = []
      if (hasUniversal) {
        profOptions.push({ value: '__universal__', label: t.filters.universalProfession })
      }
      for (const p of professions) {
        profOptions.push({ value: p, label: t.professions[p] })
      }

      controls.push({
        id: 'rarity',
        label: t.filters.rarity,
        value: rarityFilter,
        options: [...rarities]
          .sort((a, b) => b - a)
          .map((r) => ({ value: String(r), label: `★${r}` })),
        onChange: (v) => {
          setRarityFilter(v)
          setVisibleCount(PAGE_SIZE)
        },
      })
      controls.push({
        id: 'profession',
        label: t.filters.profession,
        value: professionFilter,
        options: profOptions,
        onChange: (v) => {
          setProfessionFilter(v)
          setVisibleCount(PAGE_SIZE)
        },
      })
    } else if (module === 'equipment') {
      const slots = new Set<EquipmentSlotKey>()
      const rarities = new Set<number>()
      for (const e of entries) {
        if (e.module !== 'equipment') continue
        if (e.slot) slots.add(e.slot)
        if (e.rarity !== undefined) rarities.add(e.rarity)
      }

      controls.push({
        id: 'slot',
        label: t.filters.slot,
        value: slotFilter,
        options: [...slots].map((s) => ({ value: s, label: t.equipmentSlots[s] })),
        onChange: (v) => {
          setSlotFilter(v)
          setVisibleCount(PAGE_SIZE)
        },
      })
      controls.push({
        id: 'rarity',
        label: t.filters.rarity,
        value: rarityFilter,
        options: [...rarities]
          .sort((a, b) => b - a)
          .map((r) => ({ value: String(r), label: `★${r}` })),
        onChange: (v) => {
          setRarityFilter(v)
          setVisibleCount(PAGE_SIZE)
        },
      })
    } else if (module === 'items') {
      const categories = new Set<ItemCategoryKey>()
      const rarities = new Set<number>()
      for (const e of entries) {
        if (e.module !== 'items') continue
        if (e.category) categories.add(e.category)
        if (e.rarity !== undefined) rarities.add(e.rarity)
      }

      controls.push({
        id: 'category',
        label: t.filters.category,
        value: categoryFilter,
        options: [...categories]
          .map((c) => ({ value: c, label: t.itemCategories[c] }))
          .sort((a, b) => a.label.localeCompare(b.label, locale)),
        onChange: (v) => {
          setCategoryFilter(v)
          setVisibleCount(PAGE_SIZE)
        },
      })
      controls.push({
        id: 'rarity',
        label: t.filters.rarity,
        value: rarityFilter,
        options: [...rarities]
          .sort((a, b) => b - a)
          .map((r) => ({ value: String(r), label: `★${r}` })),
        onChange: (v) => {
          setRarityFilter(v)
          setVisibleCount(PAGE_SIZE)
        },
      })
    } else if (module === 'dungeons') {
      const categoryOrder: DungeonCategoryKey[] = [
        'basicMaterial',
        'bossChallenge',
        'equipmentDomain',
        'weeklyBoss',
        'mainCommission',
        'crisisCrusade',
      ]
      const categories = new Set<DungeonCategoryKey>()
      for (const e of entries) {
        if (e.module !== 'dungeons') continue
        categories.add(e.category)
      }

      controls.push({
        id: 'category',
        label: t.filters.category,
        value: categoryFilter,
        options: categoryOrder
          .filter((c) => categories.has(c))
          .map((c) => ({ value: c, label: t.dungeonCategories[c] })),
        onChange: (v) => {
          setCategoryFilter(v)
          setVisibleCount(PAGE_SIZE)
        },
      })
    } else if (module === 'gacha') {
      const categoryOrder: GachaCategoryKey[] = [
        'limitedCharacter',
        'limitedSoulessence',
        'beginner',
        'standardCharacter',
        'standardSoulessence',
      ]
      const categories = new Set<GachaCategoryKey>()
      for (const e of entries) {
        if (e.module !== 'gacha') continue
        categories.add(e.category)
      }

      controls.push({
        id: 'category',
        label: t.filters.category,
        value: categoryFilter,
        options: categoryOrder
          .filter((c) => categories.has(c))
          .map((c) => ({ value: c, label: t.gachaCategories[c] })),
        onChange: (v) => {
          setCategoryFilter(v)
          setVisibleCount(PAGE_SIZE)
        },
      })
    }

    return controls
  }, [
    categoryFilter,
    definition.entries,
    elementFilter,
    homesteadFilter,
    locale,
    module,
    professionFilter,
    rarityFilter,
    slotFilter,
    stageFilter,
    t,
  ])

  const filteredEntries = useMemo(() => {
    const trimmed = query.trim().toLowerCase()
    return definition.entries.filter((entry) => {
      if (trimmed) {
        const name = resolveLocalizedText(entry.name, locale).toLowerCase()
        const summary = resolveLocalizedText(entry.summary, locale).toLowerCase()
        let matched = name.includes(trimmed) || summary.includes(trimmed)
        if (!matched && entry.module === 'soulessences' && entry.skill) {
          const skillName = resolveLocalizedText(entry.skill.name, locale).toLowerCase()
          const skillDesc = resolveLocalizedText(entry.skill.description, locale).toLowerCase()
          matched = skillName.includes(trimmed) || skillDesc.includes(trimmed)
        }
        if (!matched && entry.module === 'dungeons') {
          matched = entry.stages.some((stage) => {
            if (stage.name && resolveLocalizedText(stage.name, locale).toLowerCase().includes(trimmed)) {
              return true
            }
            return stage.drops.some((drop) => {
              if (drop.kind === 'item') {
                const item = ITEM_BY_ID.get(drop.refId)
                return item ? resolveLocalizedText(item.name, locale).toLowerCase().includes(trimmed) : false
              }
              const eq = EQUIPMENT_BY_ID.get(drop.refId)
              if (!eq) return false
              if (resolveLocalizedText(eq.name, locale).toLowerCase().includes(trimmed)) return true
              return eq.setName ? resolveLocalizedText(eq.setName, locale).toLowerCase().includes(trimmed) : false
            })
          })
        }
        if (!matched && entry.module === 'gacha') {
          const typeName = resolveLocalizedText(entry.typeName, locale).toLowerCase()
          if (typeName.includes(trimmed)) {
            matched = true
          } else {
            matched = entry.poolTargets.some((target) => {
              const linked =
                target.kind === 'character'
                  ? CHARACTER_BY_ID.get(target.id)
                  : SOULESSENCE_BY_ID.get(target.id)
              return linked
                ? resolveLocalizedText(linked.name, locale).toLowerCase().includes(trimmed)
                : false
            })
          }
        }
        if (!matched) {
          return false
        }
      }

      if (entry.module === 'characters') {
        if (elementFilter && !entry.elements?.includes(elementFilter as ElementKey)) return false
        if (professionFilter && entry.profession !== professionFilter) return false
        if (rarityFilter && String(entry.rarity) !== rarityFilter) return false
      } else if (entry.module === 'kibo') {
        if (elementFilter && !entry.elements?.includes(elementFilter as ElementKey)) return false
        if (stageFilter && entry.stage !== stageFilter) return false
        if (homesteadFilter && !entry.homesteadRoles?.includes(homesteadFilter as HomesteadRoleKey)) {
          return false
        }
      } else if (entry.module === 'soulessences') {
        if (rarityFilter && String(entry.rarity) !== rarityFilter) return false
        if (professionFilter === '__universal__') {
          if (entry.profession !== undefined) return false
        } else if (professionFilter && entry.profession !== professionFilter) {
          return false
        }
      } else if (entry.module === 'equipment') {
        if (slotFilter && entry.slot !== slotFilter) return false
        if (rarityFilter && String(entry.rarity) !== rarityFilter) return false
      } else if (entry.module === 'items') {
        if (categoryFilter && entry.category !== categoryFilter) return false
        if (rarityFilter && String(entry.rarity) !== rarityFilter) return false
      } else if (entry.module === 'dungeons') {
        if (categoryFilter && entry.category !== categoryFilter) return false
      } else if (entry.module === 'gacha') {
        if (categoryFilter && entry.category !== categoryFilter) return false
      }

      return true
    })
  }, [
    categoryFilter,
    definition.entries,
    elementFilter,
    homesteadFilter,
    locale,
    professionFilter,
    query,
    rarityFilter,
    slotFilter,
    stageFilter,
  ])

  const displayedEntries = filteredEntries.slice(0, visibleCount)
  const remaining = filteredEntries.length - displayedEntries.length

  return (
    <div>
      <PageHeader
        module={module}
        category={copy.category}
        title={copy.title}
        description={copy.description}
      />

      <FilterBar
        query={query}
        onQueryChange={(val) => {
          setQuery(val)
          setVisibleCount(PAGE_SIZE)
        }}
        totalCount={filteredEntries.length}
        filters={filters}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={resetFilters}
        supportsViewToggle={definition.supportsViewToggle}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {filteredEntries.length === 0 ? (
        <EmptyContentState dataFile={definition.dataFile} />
      ) : (
        <>
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {displayedEntries.map((entry) => (
                <EntryCard key={entry.id} entry={entry} viewMode="grid" />
              ))}
            </div>
          ) : (
            <div className="divide-y divide-slate-200/80 overflow-hidden rounded-2xl border border-slate-200/80 bg-white/80 dark:divide-slate-800 dark:border-slate-800/80 dark:bg-slate-900/65">
              {displayedEntries.map((entry) => (
                <EntryCard key={entry.id} entry={entry} viewMode="list" />
              ))}
            </div>
          )}

          {remaining > 0 && (
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="inline-flex items-center justify-center rounded-2xl border border-slate-200/90 bg-white/85 px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-2xs transition hover:border-celestial-300 hover:text-celestial-600 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-celestial-500/60 dark:hover:text-celestial-300"
              >
                {formatMessage(t.filters.loadMore, { remaining })}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export function ModuleListPage({ module }: ModuleListPageProps) {
  return <ModuleListContent key={module} module={module} />
}
