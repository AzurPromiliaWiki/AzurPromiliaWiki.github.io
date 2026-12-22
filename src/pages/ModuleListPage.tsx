import { useMemo, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { EmptyContentState } from '@/components/wiki/EmptyContentState'
import { EntryCard } from '@/components/wiki/EntryCard'
import { FilterBar, type FilterControl } from '@/components/wiki/FilterBar'
import { KiboSystemReferencePanel } from '@/components/wiki/KiboSystemReferencePanel'
import { PageHeader } from '@/components/wiki/PageHeader'
import { clampRarity } from '@/components/wiki/rarity'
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
import { CHARACTER_BY_ID, EGG_BY_ID, EQUIPMENT_BY_ID, HOMESTEAD_BY_ID, ITEM_BY_ID, KIBO_BY_ID, SOULESSENCE_BY_ID } from '@/data/indexes'
import { usePageSeo } from '@/hooks/usePageSeo'
import { resolveLocalizedText } from '@/i18n'
import type {
  DungeonCategoryKey,
  ElementKey,
  EquipmentSlotKey,
  GachaCategoryKey,
  HomesteadBuildingTypeKey,
  HomesteadRoleKey,
  ItemCategoryKey,
  KiboStageKey,
  ProfessionKey,
  WikiModuleKey,
} from '@/types/wiki'

interface ModuleListPageProps {
  module: WikiModuleKey
  dungeonSubPage?: DungeonSubPageKey
  itemSubPage?: ItemSubPageKey
  homesteadSubPage?: HomesteadSubPageKey
}

function ModuleListContent({ module, dungeonSubPage, itemSubPage, homesteadSubPage }: ModuleListPageProps) {
  const { locale, t, localePath } = useI18n()
  const [query, setQuery] = useState('')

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
    : copy.title
  const breadcrumbs = useMemo(() => {
    const items = [
      { name: t.site.name, path: '' },
      { name: copy.title, path: definition.path },
    ]
    if (activeDungeonSection || activeItemSection || activeHomesteadSection) {
      items.push({ name: headerTitle, path: seoPath })
    }
    return items
  }, [activeDungeonSection, activeHomesteadSection, activeItemSection, copy.title, definition.path, headerTitle, seoPath, t.site.name])

  usePageSeo({
    title: seoTitle,
    description: headerDescription,
    path: seoPath,
    breadcrumbs,
  })

  const resetFilters = () => {
    setQuery('')
    setElementFilter('')
    setProfessionFilter('')
    setRarityFilter('')
    setStageFilter('')
    setHomesteadFilter('')
    setSlotFilter('')
    setCategoryFilter('')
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
    const trimmed = query.trim().toLowerCase()
    return scopedEntries.filter((entry) => {
      if (trimmed) {
        const name = resolveLocalizedText(entry.name, locale).toLowerCase()
        const summary = resolveLocalizedText(entry.summary, locale).toLowerCase()
        let matched = name.includes(trimmed) || summary.includes(trimmed)
        if (!matched && entry.module === 'eggs') {
          if (entry.specialDesc && resolveLocalizedText(entry.specialDesc, locale).toLowerCase().includes(trimmed)) {
            matched = true
          } else {
            matched = entry.hatchPool.some((item) => {
              const kibo = KIBO_BY_ID.get(item.kiboId)
              return kibo ? resolveLocalizedText(kibo.name, locale).toLowerCase().includes(trimmed) : false
            })
          }
        }
        if (!matched && entry.module === 'soulessences' && entry.skill) {
          const skillName = resolveLocalizedText(entry.skill.name, locale).toLowerCase()
          const skillDesc = resolveLocalizedText(entry.skill.description, locale).toLowerCase()
          matched = skillName.includes(trimmed) || skillDesc.includes(trimmed)
        }
        if (!matched && entry.module === 'dungeons') {
          if (entry.groupName && resolveLocalizedText(entry.groupName, locale).toLowerCase().includes(trimmed)) {
            matched = true
          } else {
            matched = entry.stages.some((stage) => {
              if (stage.code && stage.code.toLowerCase().includes(trimmed)) return true
              if (stage.name && resolveLocalizedText(stage.name, locale).toLowerCase().includes(trimmed)) {
                return true
              }
              if (stage.entrustNpc && resolveLocalizedText(stage.entrustNpc, locale).toLowerCase().includes(trimmed)) {
                return true
              }
              if (stage.enemies?.some((en) => resolveLocalizedText(en.name, locale).toLowerCase().includes(trimmed))) {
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
        if (!matched && entry.module === 'homestead') {
          if (t.homesteadBuildingTypes[entry.buildingType].toLowerCase().includes(trimmed)) {
            matched = true
          } else if (
            entry.gatheringLocation &&
            resolveLocalizedText(entry.gatheringLocation, locale).toLowerCase().includes(trimmed)
          ) {
            matched = true
          } else if (
            entry.gatheringSiteType &&
            resolveLocalizedText(entry.gatheringSiteType, locale).toLowerCase().includes(trimmed)
          ) {
            matched = true
          } else if (entry.laborRoles.some((r) => t.homesteadRoles[r].toLowerCase().includes(trimmed))) {
            matched = true
          } else if (
            entry.gatheringDrops?.some((d) => {
              const target = d.kind === 'kiboEgg' ? EGG_BY_ID.get(d.id) : ITEM_BY_ID.get(d.id)
              return target ? resolveLocalizedText(target.name, locale).toLowerCase().includes(trimmed) : false
            })
          ) {
            matched = true
          } else if (
            entry.worldBuffs?.some((b) => {
              if (b.description && resolveLocalizedText(b.description, locale).toLowerCase().includes(trimmed)) {
                return true
              }
              if (b.drop) {
                const target = b.drop.kind === 'kiboEgg' ? EGG_BY_ID.get(b.drop.id) : ITEM_BY_ID.get(b.drop.id)
                return target ? resolveLocalizedText(target.name, locale).toLowerCase().includes(trimmed) : false
              }
              return false
            })
          ) {
            matched = true
          } else {
            matched = entry.recipes.some((recipe) => {
              if (recipe.output.kind === 'item') {
                const item = ITEM_BY_ID.get(recipe.output.id)
                return item ? resolveLocalizedText(item.name, locale).toLowerCase().includes(trimmed) : false
              }
              if (recipe.output.kind === 'homestead') {
                const bld = HOMESTEAD_BY_ID.get(recipe.output.id)
                return bld ? resolveLocalizedText(bld.name, locale).toLowerCase().includes(trimmed) : false
              }
              if (recipe.output.kind === 'equipmentPool') {
                if (
                  recipe.output.name &&
                  resolveLocalizedText(recipe.output.name, locale).toLowerCase().includes(trimmed)
                ) {
                  return true
                }
                return (
                  recipe.output.pool?.some((poolItem) => {
                    const equip = EQUIPMENT_BY_ID.get(poolItem.equipmentId)
                    return equip
                      ? resolveLocalizedText(equip.name, locale).toLowerCase().includes(trimmed)
                      : false
                  }) ?? false
                )
              }
              return recipe.output.name
                ? resolveLocalizedText(recipe.output.name, locale).toLowerCase().includes(trimmed)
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
    locale,
    professionFilter,
    query,
    rarityFilter,
    slotFilter,
    stageFilter,
    t.homesteadBuildingTypes,
    t.homesteadRoles,
  ])

  return (
    <div>
      <PageHeader
        module={module}
        category={copy.category}
        title={headerTitle}
        description={headerDescription}
      />

      {module === 'dungeons' && (
        <div className="row" style={{ gap: 6, marginBottom: 12 }}>
          {DUNGEON_SUB_PAGES.map((section) => {
            const count = definition.entries.filter(
              (e) => e.module === 'dungeons' && section.categories.includes(e.category),
            ).length
            return (
              <NavLink
                key={section.key}
                to={localePath(`dungeons/${section.path}`)}
                className={({ isActive }) => (isActive ? 'md-pill accent' : 'md-pill')}
                style={{ textDecoration: 'none' }}
              >
                <span>{t.dungeonSubPages[section.key].title}</span>
                <span className="mono muted" style={{ fontSize: 11 }}>{count}</span>
              </NavLink>
            )
          })}
        </div>
      )}

      {module === 'items' && (
        <div className="row" style={{ gap: 6, marginBottom: 12 }}>
          {ITEM_SUB_PAGES.map((section) => {
            const count = definition.entries.filter(
              (e) => e.module === 'items' && matchesItemSubPage(e, section),
            ).length
            return (
              <NavLink
                key={section.key}
                to={localePath(`items/${section.path}`)}
                className={({ isActive }) => (isActive ? 'md-pill accent' : 'md-pill')}
                style={{ textDecoration: 'none' }}
              >
                <span>{t.itemSubPages[section.key].title}</span>
                <span className="mono muted" style={{ fontSize: 11 }}>{count}</span>
              </NavLink>
            )
          })}
        </div>
      )}

      {module === 'homestead' && (
        <div className="row" style={{ gap: 6, marginBottom: 12 }}>
          {HOMESTEAD_SUB_PAGES.map((section) => {
            const count = definition.entries.filter(
              (e) => e.module === 'homestead' && matchesHomesteadSubPage(e, section),
            ).length
            return (
              <NavLink
                key={section.key}
                to={localePath(`homestead/${section.path}`)}
                className={({ isActive }) => (isActive ? 'md-pill accent' : 'md-pill')}
                style={{ textDecoration: 'none' }}
              >
                <span>{t.homesteadSubPages[section.key].title}</span>
                <span className="mono muted" style={{ fontSize: 11 }}>{count}</span>
              </NavLink>
            )
          })}
        </div>
      )}

      <FilterBar
        query={query}
        onQueryChange={setQuery}
        totalCount={filteredEntries.length}
        filters={filters}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={resetFilters}
      />

      {filteredEntries.length === 0 ? (
        <EmptyContentState dataFile={definition.dataFile} />
      ) : (
        <div className="list-surface">
          {filteredEntries.map((entry) => (
            <EntryCard key={entry.id} entry={entry} />
          ))}
        </div>
      )}

      {module === 'kibo' && <KiboSystemReferencePanel />}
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
