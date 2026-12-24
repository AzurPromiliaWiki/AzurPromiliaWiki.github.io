import { ArrowRight } from 'lucide-react'
import { Chip, Chips, Divider, Tab, Tabs } from 'material/react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BattlePassSection } from '@/components/wiki/BattlePassSection'
import { EntityLink } from '@/components/wiki/EntityLink'
import { EventRewardList } from '@/components/wiki/EventRewardList'
import { PageHeader } from '@/components/wiki/PageHeader'
import { InteractiveCard } from '@/components/wiki/SectionCard'
import { ShopGroupBrowser } from '@/components/wiki/ShopShared'
import { InlineEmpty } from '@/components/wiki/StatePanel'
import { SubPageNavChips, type SubPageNavChipItem } from '@/components/wiki/SubPageNavChips'
import { useI18n } from '@/contexts/I18nContext'
import { EVENTS_LIST, GACHA_LIST, SHOP_DATA } from '@/data'
import {
  CURRENT_EVENT_VERSION,
  EVENT_ARCHIVE_VERSIONS,
  EVENT_SUB_PAGES,
  getEventSubPagePath,
  STARLIGHT_SHOP_GROUP_ID,
} from '@/data/eventSections'
import { usePageSeo } from '@/hooks/usePageSeo'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { EventCategoryKey } from '@/types/wiki'

const CATEGORY_ORDER: readonly EventCategoryKey[] = [
  'cultivation',
  'challenge',
  'attendance',
  'progression',
  'trial',
  'collection',
  'companion',
  'community',
] as const

type EventPageTab = 'events' | 'gacha' | 'shop' | 'battle-pass'

const PERMANENT_GACHA_CATEGORIES = new Set(['beginner', 'standardCharacter', 'standardSoulessence'])

interface EventsListPageProps {
  section: 'permanent' | 'current'
}

export function EventsListPage({ section }: EventsListPageProps) {
  const { t, locale, localePath } = useI18n()
  const copy = t.modules.events
  const subCopy = t.events.subPages[section]
  const [selectedCategory, setSelectedCategory] = useState<'all' | EventCategoryKey>('all')
  const [searchParams, setSearchParams] = useSearchParams()

  const activeTab: EventPageTab = useMemo(() => {
    const raw = searchParams.get('tab')?.replace(/\/+$/, '').trim()
    if (raw === 'gacha') return 'gacha'
    if (section === 'current' && (raw === 'shop' || raw === 'battle-pass')) return raw
    return 'events'
  }, [searchParams, section])

  const isPermanent = section === 'permanent'

  const sectionEvents = useMemo(
    () => EVENTS_LIST.filter((e) => e.isPermanent === isPermanent),
    [isPermanent],
  )

  const sectionGacha = useMemo(
    () =>
      GACHA_LIST.filter((g) =>
        isPermanent
          ? PERMANENT_GACHA_CATEGORIES.has(g.category)
          : !PERMANENT_GACHA_CATEGORIES.has(g.category),
      ),
    [isPermanent],
  )

  const starlightGroups = useMemo(
    () => SHOP_DATA.exchangeGroups.filter((g) => g.groupId === STARLIGHT_SHOP_GROUP_ID),
    [],
  )

  const pageSlug = section === 'current' ? CURRENT_EVENT_VERSION : section

  const breadcrumbs = useMemo(
    () => [
      { name: t.site.name, path: '' },
      { name: copy.title, path: 'events' },
      { name: subCopy.title, path: `events/${pageSlug}` },
    ],
    [copy.title, pageSlug, subCopy.title, t.site.name],
  )

  usePageSeo({
    title: `${subCopy.title} · ${copy.title}`,
    description: subCopy.description,
    path: `events/${pageSlug}`,
    breadcrumbs,
  })

  const subNavItems: SubPageNavChipItem[] = useMemo(
    () =>
      EVENT_SUB_PAGES.map((s) => ({
        key: s.key,
        to: localePath(`events/${getEventSubPagePath(s.key)}`),
        label: t.events.subPages[s.key].title,
        count:
          s.key === 'permanent'
            ? EVENTS_LIST.filter((e) => e.isPermanent).length
            : s.key === 'current'
              ? EVENTS_LIST.filter((e) => !e.isPermanent).length
              : EVENT_ARCHIVE_VERSIONS.length,
      })),
    [localePath, t.events.subPages],
  )

  const activeCategories = useMemo(() => {
    const present = new Set(sectionEvents.map((e) => e.category))
    return CATEGORY_ORDER.filter((cat) => present.has(cat))
  }, [sectionEvents])

  const filteredEvents = useMemo(() => {
    if (selectedCategory === 'all') return sectionEvents
    return sectionEvents.filter((e) => e.category === selectedCategory)
  }, [sectionEvents, selectedCategory])

  const chipItems = useMemo(
    () => [
      { value: 'all', label: `${t.filters.filterAll} (${sectionEvents.length})` },
      ...activeCategories.map((cat) => {
        const count = sectionEvents.filter((e) => e.category === cat).length
        return {
          value: cat,
          label: `${t.events.categories[cat]} (${count})`,
        }
      }),
    ],
    [activeCategories, sectionEvents, t.events.categories, t.filters.filterAll],
  )

  const handleTabChange = (next: string | null | undefined) => {
    if (next === 'gacha' || (section === 'current' && (next === 'shop' || next === 'battle-pass'))) {
      setSearchParams({ tab: next }, { replace: true })
    } else {
      setSearchParams({}, { replace: true })
    }
  }

  return (
    <div>
      <PageHeader
        module="events"
        category={copy.category}
        title={subCopy.title}
        description={subCopy.description}
        trailing={
          <span className="md-pill num">
            {formatMessage(t.events.countUnit, { count: sectionEvents.length })}
          </span>
        }
      />

      <div className="stack-lg">
        <SubPageNavChips items={subNavItems} ariaLabel={copy.title} />

        <div>
          <Tabs
            scrollable
            aria-label={subCopy.title}
            value={activeTab}
            onChange={(e) => handleTabChange(e.detail.value)}
          >
            <Tab value="events">{t.events.tabEvents}</Tab>
            <Tab value="gacha">{t.events.tabGacha}</Tab>
            {section === 'current' && <Tab value="shop">{t.events.tabStarlightShop}</Tab>}
            {section === 'current' && <Tab value="battle-pass">{t.events.tabBattlePass}</Tab>}
          </Tabs>
          <Divider />
        </div>

        {activeTab === 'gacha' ? (
          sectionGacha.length === 0 ? (
            <InlineEmpty message={t.events.emptyFilter} />
          ) : (
            <div className="grid-2">
              {sectionGacha.map((pool) => {
                const name = resolveLocalizedText(pool.name, locale) ?? pool.id
                const summary = resolveLocalizedText(pool.summary, locale)
                const typeName = pool.typeName ? resolveLocalizedText(pool.typeName, locale) : undefined
                return (
                  <InteractiveCard key={pool.id} to={localePath(`gacha/${pool.slug}`)}>
                    <div
                      className="stack-sm"
                      style={{ height: '100%', justifyContent: 'space-between' }}
                    >
                      <div className="stack-sm">
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 'var(--wiki-space-2)',
                            flexWrap: 'wrap',
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 'var(--wiki-space-2)',
                              flexWrap: 'wrap',
                            }}
                          >
                            {typeName && <span className="md-pill accent">{typeName}</span>}
                            {pool.gameId && (
                              <span className="md-pill num mono">#{pool.gameId}</span>
                            )}
                          </div>
                          <ArrowRight size={16} aria-hidden="true" className="muted" />
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 'var(--wiki-space-3)',
                          }}
                        >
                          {pool.iconUrl && (
                            <div
                              className="icon-backdrop"
                              style={{
                                width: 48,
                                height: 48,
                                borderRadius: 12,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                              }}
                            >
                              <img
                                src={pool.iconUrl}
                                alt=""
                                aria-hidden="true"
                                style={{ width: 38, height: 38, objectFit: 'contain' }}
                              />
                            </div>
                          )}
                          <h3 className="t-title-sm" style={{ margin: 0 }}>
                            {name}
                          </h3>
                        </div>

                        {summary && (
                          <p className="muted t-body-sm" style={{ margin: 0 }}>
                            {summary}
                          </p>
                        )}
                      </div>

                      {pool.featuredTargets.length > 0 && (
                        <div
                          style={{
                            paddingTop: 'var(--wiki-space-2)',
                            borderTop: '1px solid var(--mtrl-sys-color-outline-variant)',
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: 'var(--wiki-space-1)',
                          }}
                        >
                          {pool.featuredTargets.map((target) => (
                            <EntityLink
                              key={`${target.kind}-${target.id}`}
                              kind={target.kind}
                              id={target.id}
                              compact
                              link={false}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </InteractiveCard>
                )
              })}
            </div>
          )
        ) : activeTab === 'shop' && section === 'current' ? (
          <ShopGroupBrowser
            groups={starlightGroups}
            superscripts={SHOP_DATA.superscripts}
          />
        ) : activeTab === 'battle-pass' && section === 'current' ? (
          <BattlePassSection />
        ) : (
          <div className="stack-lg">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 'var(--wiki-space-2)',
                alignItems: 'center',
              }}
            >
              <Chips
                className="filter-chips"
                selection="single"
                selectionRequired
                aria-label={t.events.categoryLabel}
                onChange={(event) => {
                  const raw = event.detail.value
                  const next = Array.isArray(raw) ? raw[0] : raw
                  setSelectedCategory((next as 'all' | EventCategoryKey | undefined) ?? 'all')
                }}
              >
                {chipItems.map((item) => (
                  <Chip
                    key={item.value}
                    value={item.value}
                    selected={selectedCategory === item.value}
                  >
                    {item.label}
                  </Chip>
                ))}
              </Chips>
            </div>

            {filteredEvents.length === 0 ? (
              <InlineEmpty message={t.events.emptyFilter} />
            ) : (
              <div className="grid-2">
                {filteredEvents.map((ev) => {
                  const name = resolveLocalizedText(ev.name, locale) ?? ev.id
                  const summary = resolveLocalizedText(ev.summary, locale)
                  const metaBadges: string[] = []
                  if (ev.tasks.length > 0) {
                    metaBadges.push(
                      formatMessage(t.events.taskCountUnit, { count: ev.tasks.length }),
                    )
                  }
                  if (ev.attendanceDays.length > 0) {
                    metaBadges.push(
                      formatMessage(t.events.dayCountUnit, { count: ev.attendanceDays.length }),
                    )
                  }
                  if (ev.repeatStages.length > 0) {
                    metaBadges.push(
                      formatMessage(t.events.stageCountUnit, { count: ev.repeatStages.length }),
                    )
                  }
                  if (ev.cultivation && ev.cultivation.trials.length > 0) {
                    metaBadges.push(
                      formatMessage(t.events.trialCountUnit, {
                        count: ev.cultivation.trials.length,
                      }),
                    )
                  }
                  if (ev.heroTrials.length > 0) {
                    metaBadges.push(
                      formatMessage(t.events.heroTrialCountUnit, { count: ev.heroTrials.length }),
                    )
                  }
                  if (ev.subItemMilestones.length > 0) {
                    metaBadges.push(
                      formatMessage(t.events.milestoneCountUnit, {
                        count: ev.subItemMilestones.length,
                      }),
                    )
                  }
                  if (ev.kiboSurveys.length > 0) {
                    metaBadges.push(
                      formatMessage(t.events.surveyCountUnit, { count: ev.kiboSurveys.length }),
                    )
                  }
                  if (ev.guideCards.length > 0) {
                    metaBadges.push(
                      formatMessage(t.events.guideCountUnit, { count: ev.guideCards.length }),
                    )
                  }

                  return (
                    <InteractiveCard key={ev.id} to={localePath(`events/${ev.slug}`)}>
                      <div
                        className="stack-sm"
                        style={{ height: '100%', justifyContent: 'space-between' }}
                      >
                        <div className="stack-sm">
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 'var(--wiki-space-2)',
                              flexWrap: 'wrap',
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 'var(--wiki-space-2)',
                                flexWrap: 'wrap',
                              }}
                            >
                              <span className="md-pill accent">
                                {t.events.categories[ev.category]}
                              </span>
                              {ev.gameId && (
                                <span className="md-pill num mono">#{ev.gameId}</span>
                              )}
                              {!ev.show && (
                                <span className="md-pill">{t.events.hiddenTag}</span>
                              )}
                            </div>
                            <ArrowRight size={16} aria-hidden="true" className="muted" />
                          </div>

                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 'var(--wiki-space-3)',
                            }}
                          >
                            {ev.typeIconUrl && (
                              <div
                                className="icon-backdrop"
                                style={{
                                  width: 40,
                                  height: 40,
                                  borderRadius: 10,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0,
                                }}
                              >
                                <img
                                  src={ev.typeIconUrl}
                                  alt=""
                                  aria-hidden="true"
                                  style={{ width: 28, height: 28, objectFit: 'contain' }}
                                />
                              </div>
                            )}
                            <h3 className="t-title-sm" style={{ margin: 0 }}>
                              {name}
                            </h3>
                          </div>

                          {summary && summary !== name && (
                            <p className="muted t-body-sm" style={{ margin: 0 }}>
                              {summary}
                            </p>
                          )}

                          {(metaBadges.length > 0 ||
                            ev.ptShopId ||
                            ev.battlePassTaskIds.length > 0) && (
                            <div
                              style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: 'var(--wiki-space-1)',
                              }}
                            >
                              {metaBadges.map((label) => (
                                <span key={label} className="md-pill num">
                                  {label}
                                </span>
                              ))}
                              {ev.ptShopId && (
                                <span className="md-pill num">shop #{ev.ptShopId}</span>
                              )}
                              {ev.battlePassTaskIds.length > 0 && (
                                <span className="md-pill num">
                                  BP #{ev.battlePassTaskIds.join(', #')}
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        {ev.rewardShow.length > 0 && (
                          <div
                            style={{
                              paddingTop: 'var(--wiki-space-2)',
                              borderTop: '1px solid var(--mtrl-sys-color-outline-variant)',
                            }}
                          >
                            <EventRewardList rewards={ev.rewardShow} compact />
                          </div>
                        )}
                      </div>
                    </InteractiveCard>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
