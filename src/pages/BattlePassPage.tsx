import { useMemo, useState } from 'react'
import { Chip, Chips } from 'material/react'
import { DataTable } from '@/components/wiki/DataTable'
import { EntityLink } from '@/components/wiki/EntityLink'
import { KeyValueGrid } from '@/components/wiki/KeyValueGrid'
import { PageHeader } from '@/components/wiki/PageHeader'
import { SectionCard } from '@/components/wiki/SectionCard'
import {
  formatRawDateTime,
  ShopItemRefList,
  useShopSubPageNavItems,
} from '@/components/wiki/ShopShared'
import { InlineEmpty } from '@/components/wiki/StatePanel'
import { SubPageNavChips } from '@/components/wiki/SubPageNavChips'
import { WikiSection } from '@/components/wiki/WikiSection'
import { useI18n } from '@/contexts/I18nContext'
import { SHOP_DATA } from '@/data'
import { usePageSeo } from '@/hooks/usePageSeo'
import { formatMessage, resolveLocalizedText } from '@/i18n'

type TaskFilter = 'all' | '1' | '2' | '3'

export function BattlePassPage() {
  const { t, locale, localePath } = useI18n()
  const subCopy = t.shopSubPages['battle-pass']
  const navItems = useShopSubPageNavItems()
  const [taskFilter, setTaskFilter] = useState<TaskFilter>('all')

  const breadcrumbs = useMemo(
    () => [
      { name: t.site.name, path: '' },
      { name: t.modules.shop.title, path: 'shop' },
      { name: subCopy.title, path: 'shop/battle-pass' },
    ],
    [subCopy.title, t.modules.shop.title, t.site.name],
  )
  const headerBreadcrumbs = useMemo(
    () => [
      { label: t.site.name, to: localePath() },
      { label: t.modules.shop.title, to: localePath('shop') },
      { label: subCopy.title },
    ],
    [localePath, subCopy.title, t.modules.shop.title, t.site.name],
  )

  usePageSeo({
    title: `${subCopy.title} - ${t.modules.shop.title}`,
    description: subCopy.description,
    path: 'shop/battle-pass',
    breadcrumbs,
  })

  const season = SHOP_DATA.battlePasses[0]

  const filteredTasks = useMemo(() => {
    if (!season) return []
    if (taskFilter === 'all') return season.tasks
    return season.tasks.filter((task) => String(task.type) === taskFilter)
  }, [season, taskFilter])

  const taskTypeLabel = (type: 1 | 2 | 3) => {
    if (type === 1) return t.shop.bpTaskDaily
    if (type === 2) return t.shop.bpTaskWeekly
    return t.shop.bpTaskSeason
  }

  return (
    <div className="stack-lg">
      <PageHeader
        module="shop"
        category={t.modules.shop.category}
        title={subCopy.title}
        description={subCopy.description}
        breadcrumbs={headerBreadcrumbs}
      />
      <SubPageNavChips ariaLabel={t.modules.shop.title} items={navItems} />

      {!season ? (
        <InlineEmpty message={t.shop.emptyTab} />
      ) : (
        <>
          <WikiSection title={t.shop.bpOverviewTitle}>
            <div className="stack">
              <KeyValueGrid
                variant="tiles"
                columns={4}
                items={[
                  {
                    label: t.shop.bpPeriod,
                    value: (
                      <span className="num t-body-sm">
                        {formatRawDateTime(season.startTime) ?? '—'} ~{' '}
                        {formatRawDateTime(season.endTime) ?? '—'}
                      </span>
                    ),
                  },
                  {
                    label: t.shop.bpLevelUpExp,
                    value: <span className="num">{season.levelUpExp ?? '—'}</span>,
                  },
                  {
                    label: t.shop.bpWeeklyExpLimit,
                    value: <span className="num">{season.weeklyExpLimit ?? '—'}</span>,
                  },
                  {
                    label: t.shop.bpLuxuryLevelBonus,
                    value: (
                      <span className="num">
                        {season.luxuryLevelReward ? `+${season.luxuryLevelReward}` : '—'}
                      </span>
                    ),
                  },
                  {
                    label: t.shop.bpShortTermExp,
                    value: <span className="num">{season.shortTermLevelUpExp ?? '—'}</span>,
                  },
                  {
                    label: t.shop.bpBuyLevelCost,
                    value: season.buyLevelCost ? (
                      <ShopItemRefList refs={season.buyLevelCost} />
                    ) : (
                      '—'
                    ),
                  },
                  {
                    label: t.shop.bpTierPrices,
                    value: (
                      <span className="num">
                        {season.tier1PriceConst ?? '—'} / {season.tier2PriceConst ?? '—'}
                      </span>
                    ),
                  },
                  {
                    label: t.shop.bpTasksTitle,
                    value: (
                      <span className="num">
                        {formatMessage(t.shop.taskCountUnit, { count: season.tasks.length })}
                      </span>
                    ),
                  },
                ]}
              />

              <div className="grid-2" style={{ gap: 12 }}>
                <SectionCard>
                  <h3 className="t-title-sm">
                    {resolveLocalizedText(season.advancedName, locale)} · {t.shop.bpAdvancedInstant}
                  </h3>
                  <ShopItemRefList refs={season.advancedRewards} />
                </SectionCard>
                <SectionCard>
                  <h3 className="t-title-sm">
                    {resolveLocalizedText(season.luxuryName, locale)} · {t.shop.bpLuxuryExtra}
                  </h3>
                  <ShopItemRefList refs={season.luxuryRewards} />
                </SectionCard>
              </div>

              {season.importantRewards.length > 0 && (
                <SectionCard>
                  <h3 className="t-title-sm">{t.shop.bpFeaturedRewards}</h3>
                  <ShopItemRefList refs={season.importantRewards} />
                </SectionCard>
              )}
            </div>
          </WikiSection>

          {season.selectableSoulessenceIds.length > 0 && (
            <WikiSection title={t.shop.bpSoulessenceSelectTitle}>
              <SectionCard>
                <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                  {season.selectableSoulessenceIds.map((seId) => (
                    <EntityLink key={seId} kind="soulessence" id={`soulessence-${seId}`} />
                  ))}
                </div>
              </SectionCard>
            </WikiSection>
          )}

          <WikiSection level="major" title={`${resolveLocalizedText(season.commonName, locale)} / ${resolveLocalizedText(season.advancedName, locale)}`}>
            <DataTable>
              <thead>
                <tr>
                  <th style={{ width: 96 }}>{t.shop.bpLevelLabel}</th>
                  <th>{t.shop.bpCommonTrack}</th>
                  <th>{t.shop.bpAdvancedTrack}</th>
                </tr>
              </thead>
              <tbody>
                {season.rewards.map((tier) => (
                  <tr key={tier.level}>
                    <td>
                      <div className="row" style={{ gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                        <span className="num" style={{ fontWeight: tier.isSpecial ? 600 : 400 }}>
                          Lv.{tier.level}
                        </span>
                        {tier.isSpecial && (
                          <span className="md-pill accent">{t.shop.bpSpecialTag}</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <ShopItemRefList refs={tier.commonRewards} emptyLabel="—" />
                    </td>
                    <td>
                      <ShopItemRefList refs={tier.advancedRewards} emptyLabel="—" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          </WikiSection>

          <WikiSection level="major" title={t.shop.bpTasksTitle}>
            <div className="stack">
              <Chips
                className="filter-chips"
                selection="single"
                selectionRequired
                aria-label={t.shop.bpTasksTitle}
                onChange={(e) => {
                  const val = e.detail.value
                  if (val === '1' || val === '2' || val === '3') setTaskFilter(val)
                  else setTaskFilter('all')
                }}
              >
                <Chip value="all" selected={taskFilter === 'all'}>
                  {t.filters.filterAll}
                </Chip>
                <Chip value="1" selected={taskFilter === '1'}>
                  {t.shop.bpTaskDaily}
                </Chip>
                <Chip value="2" selected={taskFilter === '2'}>
                  {t.shop.bpTaskWeekly}
                </Chip>
                <Chip value="3" selected={taskFilter === '3'}>
                  {t.shop.bpTaskSeason}
                </Chip>
              </Chips>

              <DataTable>
                <thead>
                  <tr>
                    <th style={{ width: 140 }}>{t.shop.colTier}</th>
                    <th>{t.shop.bpColTask}</th>
                    <th style={{ width: 110 }}>{t.shop.bpColExp}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTasks.map((task) => (
                    <tr key={task.id}>
                      <td>
                        <span className="md-pill">{taskTypeLabel(task.type)}</span>
                      </td>
                      <td className="t-body-md">
                        {resolveLocalizedText(task.description, locale) ?? String(task.id)}
                      </td>
                      <td className="num">+{task.exp}</td>
                    </tr>
                  ))}
                </tbody>
              </DataTable>
            </div>
          </WikiSection>
        </>
      )}
    </div>
  )
}
