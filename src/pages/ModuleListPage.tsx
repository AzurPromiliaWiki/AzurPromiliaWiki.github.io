import { ButtonGroup, ButtonGroupItem } from 'material/react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { EmptyContentState } from '@/components/wiki/EmptyContentState'
import { EntryCard } from '@/components/wiki/EntryCard'
import { FilterBar, type FilterControl } from '@/components/wiki/FilterBar'
import { KiboAcquisitionTable } from '@/components/wiki/KiboAcquisitionTable'
import { KiboHomesteadLaborTable } from '@/components/wiki/KiboHomesteadLaborTable'
import { PageHeader } from '@/components/wiki/PageHeader'
import { clampRarity } from '@/components/wiki/rarity'
import { SubPageNavChips, type SubPageNavChipItem } from '@/components/wiki/SubPageNavChips'
import { useI18n } from '@/contexts/I18nContext'
import { getModuleDefinition } from '@/data'
import {
  DUNGEON_SUB_PAGES,
  getDungeonSubPage,
  type DungeonSubPageKey,
} from '@/data/dungeonSections'
import {
  HOMESTEAD_SUB_PAGES,
  getHomesteadSubPage,
  matchesHomesteadSubPage,
  type HomesteadSubPageKey,
} from '@/data/homesteadSections'
import {
  ITEM_SUB_PAGES,
  getItemSubPage,
  matchesItemSubPage,
  type ItemSubPageKey,
} from '@/data/itemSections'
import { usePageSeo } from '@/hooks/usePageSeo'
import type {
  DungeonCategoryKey,
  ElementKey,
  EquipmentSlotKey,
  GachaCategoryKey,
  HomesteadBuildingTypeKey,
  HomesteadRoleKey,
  ItemCategoryKey,
  KiboEntry,
  KiboStageKey,
  ProfessionKey,
  WikiModuleKey,
} from '@/types/wiki'

type KiboViewMode = 'info' | 'acquisition' | 'homestead'

interface ModuleListPageProps {
  module: WikiModuleKey
  dungeonSubPage?: DungeonSubPageKey
  itemSubPage?: ItemSubPageKey
  homesteadSubPage?: HomesteadSubPageKey
}

function ModuleListContent({ module, dungeonSubPage, itemSubPage, homesteadSubPage }: ModuleListPageProps) {
  const { locale, t, localePath } = useI18n()
  const [searchParams, setSearchParams] = useSearchParams()

  const viewParam = searchParams.get('view')
  const kiboViewMode: KiboViewMode =
    module === 'kibo' && (viewParam === 'acquisition' || viewParam === 'homestead')
      ? viewParam
      : 'info'

  const handleKiboViewChange = (next: KiboViewMode) => {
    const updated = new URLSearchParams(searchParams)
    if (next === 'acquisition' || next === 'homestead') {
      updated.set('view', next)
    } else {
      updated.delete('view')
    }
    setSearchParams(updated, { replace: true })
  }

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
  const activeDungeonSection =
    module === 'dungeons' && dungeonSubPage ? getDungeonSubPage(dungeonSubPage) : undefined
  const activeItemSection =
    module === 'items' && itemSubPage ? getItemSubPage(itemSubPage) : undefined
  const activeHomesteadSection =
    module === 'homestead' && homesteadSubPage ? getHomesteadSubPage(homesteadSubPage) : undefined
  const scopedEntries = useMemo(() => {
    if (activeDungeonSection) {
      return definition.entries.filter(
        (entry) => entry.module === 'dungeons' && activeDungeonSection.categories.includes(entry.category),
      )
    }
    if (activeItemSection) {
      return definition.entries.filter(
        (entry) => entry.module === 'items' && matchesItemSubPage(entry, activeItemSection),
      )
    }
    if (activeHomesteadSection) {
      return definition.entries.filter(
        (entry) => entry.module === 'homestead' && matchesHomesteadSubPage(entry, activeHomesteadSection),
      )
    }
    return definition.entries
  }, [activeDungeonSection, activeHomesteadSection, activeItemSection, definition.entries])
  const headerTitle = activeDungeonSection
    ? t.dungeonSubPages[activeDungeonSection.key].title
    : activeItemSection
      ? t.itemSubPages[activeItemSection.key].title
      : activeHomesteadSection
        ? t.homesteadSubPages[activeHomesteadSection.key].title
        : copy.title
  const headerDescription = activeDungeonSection
    ? t.dungeonSubPages[activeDungeonSection.key].description
    : activeItemSection
      ? t.itemSubPages[activeItemSection.key].description
      : activeHomesteadSection
        ? t.homesteadSubPages[activeHomesteadSection.key].description
        : copy.description
  const seoPath = activeDungeonSection
    ? `${definition.path}/${activeDungeonSection.path}`
    : activeItemSection
      ? `${definition.path}/${activeItemSection.path}`
      : activeHomesteadSection
        ? `${definition.path}/${activeHomesteadSection.path}`
        : definition.path
  const seoTitle = activeDungeonSection || activeItemSection || activeHomesteadSection
    ? `${headerTitle} · ${copy.title}`
    : module === 'eggs'
      ? `${copy.title} · ${t.modules.kibo.title}`
      : copy.title
  const breadcrumbs = useMemo(() => {
    if (module === 'eggs') {
      return [
        { name: t.site.name, path: '' },
        { name: t.modules.kibo.title, path: 'kibo' },
        { name: copy.title, path: definition.path },
      ]
    }
    const items = [
      { name: t.site.name, path: '' },
      { name: copy.title, path: definition.path },
    ]
    if (activeDungeonSection || activeItemSection || activeHomesteadSection) {
      items.push({ name: headerTitle, path: seoPath })
    }
    return items
  }, [activeDungeonSection, activeHomesteadSection, activeItemSection, copy.title, definition.path, headerTitle, module, seoPath, t.modules.kibo.title, t.site.name])

  usePageSeo({
    title: seoTitle,
    description: headerDescription,
    path: seoPath,
    breadcrumbs,
  })

  const resetFilters = () => {
    setElementFilter('')
    setProfessionFilter('')
    setRarityFilter('')
    setStageFilter('')
    setHomesteadFilter('')
    setSlotFilter('')
    setCategoryFilter('')
  }

  const hasActiveFilters = Boolean(
    elementFilter ||
      professionFilter ||
      rarityFilter ||
      stageFilter ||
      homesteadFilter ||
      slotFilter ||
      categoryFilter,
  )

  const filters = useMemo<FilterControl[]>(() => {
    const entries = scopedEntries
    const controls: FilterControl[] = []
    const makeRarityFilter = (rarities: Set<number>): FilterControl => ({
      id: 'rarity',
      label: t.filters.rarity,
      value: rarityFilter,
      options: [...rarities]
        .sort((a, b) => b - a)
        .map((r) => ({
          value: String(r),
          label: t.itemRarities[clampRarity(r)],
        })),
      onChange: (v) => setRarityFilter(v),
    })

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
        onChange: (v) => setElementFilter(v),
      })
      controls.push({
        id: 'profession',
        label: t.filters.profession,
        value: professionFilter,
        options: [...professions].map((p) => ({ value: p, label: t.professions[p] })),
        onChange: (v) => setProfessionFilter(v),
      })
      controls.push(makeRarityFilter(rarities))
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
        onChange: (v) => setElementFilter(v),
      })
      controls.push({
        id: 'stage',
        label: t.filters.stage,
        value: stageFilter,
        options: [...stages].map((s) => ({ value: s, label: t.kiboStages[s] })),
        onChange: (v) => setStageFilter(v),
      })
      controls.push({
        id: 'homesteadRole',
        label: t.filters.homesteadRole,
        value: homesteadFilter,
        options: [...roles].map((r) => ({ value: r, label: t.homesteadRoles[r] })),
        onChange: (v) => setHomesteadFilter(v),
      })
    } else if (module === 'eggs') {
      const elements = new Set<ElementKey>()
      const rarities = new Set<number>()
      for (const e of entries) {
        if (e.module !== 'eggs') continue
        if (e.element) elements.add(e.element)
        if (e.rarity !== undefined) rarities.add(e.rarity)
      }

      controls.push({
        id: 'element',
        label: t.filters.element,
        value: elementFilter,
        options: [...elements].map((el) => ({ value: el, label: t.elements[el] })),
        onChange: (v) => setElementFilter(v),
      })
      controls.push(makeRarityFilter(rarities))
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

      controls.push(makeRarityFilter(rarities))
      controls.push({
        id: 'profession',
        label: t.filters.profession,
        value: professionFilter,
        options: profOptions,
        onChange: (v) => setProfessionFilter(v),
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
        onChange: (v) => setSlotFilter(v),
      })
      controls.push(makeRarityFilter(rarities))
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
        onChange: (v) => setCategoryFilter(v),
      })
      controls.push(makeRarityFilter(rarities))
    } else if (module === 'dungeons') {
      const categoryOrder: DungeonCategoryKey[] = [
        'basicMaterial',
        'bossChallenge',
        'equipmentDomain',
        'weeklyBoss',
        'mainCommission',
        'crisisCrusade',
        'abyss',
        'training',
        'repeatEvent',
      ]
      const categories = new Set<DungeonCategoryKey>()
      for (const e of entries) {
        if (e.module !== 'dungeons') continue
        categories.add(e.category)
      }

      if (!activeDungeonSection || activeDungeonSection.categories.length > 1) {
        controls.push({
          id: 'category',
          label: t.filters.category,
          value: categoryFilter,
          options: categoryOrder
            .filter((c) => categories.has(c))
            .map((c) => ({ value: c, label: t.dungeonCategories[c] })),
          onChange: (v) => setCategoryFilter(v),
        })
      }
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
        onChange: (v) => setCategoryFilter(v),
      })
    } else if (module === 'homestead') {
      const buildingTypeOrder: HomesteadBuildingTypeKey[] = [
        'processing',
        'cooking',
        'equipment',
        'hatching',
        'homeGathering',
        'worldGathering',
      ]
      const types = new Set<HomesteadBuildingTypeKey>()
      const roles = new Set<HomesteadRoleKey>()
      for (const e of entries) {
        if (e.module !== 'homestead') continue
        types.add(e.buildingType)
        e.laborRoles.forEach((r) => roles.add(r))
      }

      if (types.size > 1) {
        controls.push({
          id: 'category',
          label: t.filters.category,
          value: categoryFilter,
          options: buildingTypeOrder
            .filter((bt) => types.has(bt))
            .map((bt) => ({ value: bt, label: t.homesteadBuildingTypes[bt] })),
          onChange: (v) => setCategoryFilter(v),
        })
      }
      if (roles.size > 1) {
        controls.push({
          id: 'homesteadRole',
          label: t.filters.homesteadRole,
          value: homesteadFilter,
          options: [...roles]
            .map((r) => ({ value: r, label: t.homesteadRoles[r] }))
            .sort((a, b) => a.label.localeCompare(b.label, locale)),
          onChange: (v) => setHomesteadFilter(v),
        })
      }
    }

    return controls
  }, [
    activeDungeonSection,
    categoryFilter,
    scopedEntries,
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
    return scopedEntries.filter((entry) => {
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
      } else if (entry.module === 'eggs') {
        if (elementFilter && entry.element !== elementFilter) return false
        if (rarityFilter && String(entry.rarity) !== rarityFilter) return false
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
      } else if (entry.module === 'homestead') {
        if (categoryFilter && entry.buildingType !== categoryFilter) return false
        if (homesteadFilter && !entry.laborRoles.includes(homesteadFilter as HomesteadRoleKey)) {
          return false
        }
      }

      return true
    })
  }, [
    categoryFilter,
    scopedEntries,
    elementFilter,
    homesteadFilter,
    professionFilter,
    rarityFilter,
    slotFilter,
    stageFilter,
  ])

  const hasSubSection = Boolean(activeDungeonSection || activeItemSection || activeHomesteadSection)
  const headerBreadcrumbs = module === 'eggs'
    ? [
        { label: t.nav.home, to: localePath() },
        { label: t.modules.kibo.title, to: localePath('kibo') },
        { label: copy.title },
      ]
    : hasSubSection
      ? [
          { label: t.nav.home, to: localePath() },
          { label: copy.title, to: localePath(definition.path) },
          { label: headerTitle },
        ]
      : undefined

  const subPageNavItems = useMemo<SubPageNavChipItem[]>(() => {
    if (module === 'dungeons') {
      return DUNGEON_SUB_PAGES.map((section) => ({
        key: section.key,
        to: localePath(`dungeons/${section.path}`),
        label: t.dungeonSubPages[section.key].title,
        count: definition.entries.filter(
          (e) => e.module === 'dungeons' && section.categories.includes(e.category),
        ).length,
      }))
    }
    if (module === 'items') {
      return ITEM_SUB_PAGES.map((section) => ({
        key: section.key,
        to: localePath(`items/${section.path}`),
        label: t.itemSubPages[section.key].title,
        count: definition.entries.filter(
          (e) => e.module === 'items' && matchesItemSubPage(e, section),
        ).length,
      }))
    }
    if (module === 'homestead') {
      return HOMESTEAD_SUB_PAGES.map((section) => ({
        key: section.key,
        to: localePath(`homestead/${section.path}`),
        label: t.homesteadSubPages[section.key].title,
        count: definition.entries.filter(
          (e) => e.module === 'homestead' && matchesHomesteadSubPage(e, section),
        ).length,
      }))
    }
    return []
  }, [definition.entries, localePath, module, t])

  return (
    <div>
      <PageHeader
        module={module}
        category={copy.category}
        title={headerTitle}
        description={headerDescription}
        breadcrumbs={headerBreadcrumbs}
        trailing={
          module === 'kibo' ? (
            <ButtonGroup
              variant="outlined"
              selection="single"
              required
              aria-label={t.filters.viewModeLabel}
              value={kiboViewMode}
              onChange={(e) => {
                if (
                  e.detail.value === 'info' ||
                  e.detail.value === 'acquisition' ||
                  e.detail.value === 'homestead'
                ) {
                  handleKiboViewChange(e.detail.value)
                }
              }}
            >
              <ButtonGroupItem value="info" label={t.filters.kiboViewInfo} />
              <ButtonGroupItem value="acquisition" label={t.filters.kiboViewAcquisition} />
              <ButtonGroupItem value="homestead" label={t.filters.kiboViewHomestead} />
            </ButtonGroup>
          ) : undefined
        }
      />

      <SubPageNavChips ariaLabel={copy.title} items={subPageNavItems} />

      <FilterBar
        totalCount={filteredEntries.length}
        filters={filters}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={resetFilters}
      />

      {filteredEntries.length === 0 ? (
        <EmptyContentState dataFile={definition.dataFile} />
      ) : module === 'kibo' && kiboViewMode === 'acquisition' ? (
        <KiboAcquisitionTable entries={filteredEntries as KiboEntry[]} />
      ) : module === 'kibo' && kiboViewMode === 'homestead' ? (
        <KiboHomesteadLaborTable entries={filteredEntries as KiboEntry[]} />
      ) : (
        <div className="list-surface">
          {filteredEntries.map((entry) => (
            <EntryCard key={entry.id} entry={entry} />
          ))}
        </div>
      )}
    </div>
  )
}

export function ModuleListPage({ module, dungeonSubPage, itemSubPage, homesteadSubPage }: ModuleListPageProps) {
  return (
    <ModuleListContent
      key={`${module}:${dungeonSubPage ?? itemSubPage ?? homesteadSubPage ?? 'all'}`}
      module={module}
      dungeonSubPage={dungeonSubPage}
      itemSubPage={itemSubPage}
      homesteadSubPage={homesteadSubPage}
    />
  )
}
