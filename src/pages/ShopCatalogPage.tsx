import { useMemo } from 'react'
import { DataTable } from '@/components/wiki/DataTable'
import { EntityLink } from '@/components/wiki/EntityLink'
import { KeyValueGrid } from '@/components/wiki/KeyValueGrid'
import { PageHeader } from '@/components/wiki/PageHeader'
import { SectionCard } from '@/components/wiki/SectionCard'
import {
  CURRENCY_STAR_ID,
  ShopGroupBrowser,
  ShopItemRefList,
  useShopSubPageNavItems,
} from '@/components/wiki/ShopShared'
import { SubPageNavChips } from '@/components/wiki/SubPageNavChips'
import { WikiSection } from '@/components/wiki/WikiSection'
import { useI18n } from '@/contexts/I18nContext'
import { STARLIGHT_SHOP_GROUP_ID } from '@/data/eventSections'
import { ALL_EXPLORE_SHOP_GROUP_IDS } from '@/data/shopSections'
import { SHOP_DATA } from '@/data'
import { usePageSeo } from '@/hooks/usePageSeo'
import { formatMessage, resolveLocalizedText } from '@/i18n'

interface ShopCatalogPageProps {
  section: 'mall' | 'exchange'
}

export function ShopCatalogPage({ section }: ShopCatalogPageProps) {
  const { t, locale, localePath } = useI18n()
  const subCopy = t.shopSubPages[section]
  const navItems = useShopSubPageNavItems()
  const breadcrumbs = useMemo(
    () => [
      { name: t.site.name, path: '' },
      { name: t.modules.shop.title, path: 'shop' },
      { name: subCopy.title, path: `shop/${section}` },
    ],
    [section, subCopy.title, t.modules.shop.title, t.site.name],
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
    path: `shop/${section}`,
    breadcrumbs,
  })

  const groups =
    section === 'mall'
      ? SHOP_DATA.mallGroups
      : SHOP_DATA.exchangeGroups.filter(
          (g) => g.groupId !== STARLIGHT_SHOP_GROUP_ID && !ALL_EXPLORE_SHOP_GROUP_IDS.has(g.groupId),
        )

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

      {section === 'mall' && (
        <>
          <SectionCard tone="subtle">
            <p className="muted t-body-sm" style={{ margin: 0 }}>
              {t.shop.priceNote}
            </p>
          </SectionCard>

          {SHOP_DATA.monthlyCards.length > 0 && (
            <WikiSection title={t.shop.monthlyCardTitle}>
              <div className="stack">
                {SHOP_DATA.monthlyCards.map((card) => (
                  <SectionCard key={card.id}>
                    <div className="row-between" style={{ flexWrap: 'wrap', gap: 8 }}>
                      <h3 className="t-title-sm">
                        {resolveLocalizedText(card.name, locale) ?? String(card.id)}
                      </h3>
                      <span className="muted t-body-sm mono">SDK #{card.purchaseSdkId}</span>
                    </div>
                    <KeyValueGrid
                      variant="tiles"
                      columns={4}
                      items={[
                        {
                          label: t.shop.monthlyCardDuration,
                          value: (
                            <span className="num">
                              {formatMessage(t.shop.daysUnit, { count: card.durationDays })}
                            </span>
                          ),
                        },
                        {
                          label: t.shop.monthlyCardMaxStack,
                          value: (
                            <span className="num">
                              {formatMessage(t.shop.daysUnit, { count: card.maxStackDays })}
                            </span>
                          ),
                        },
                        {
                          label: t.shop.monthlyCardInstant,
                          value: <ShopItemRefList refs={card.instantRewards} />,
                        },
                        {
                          label: t.shop.monthlyCardDaily,
                          value: <ShopItemRefList refs={card.dailyRewards} />,
                        },
                      ]}
                    />
                  </SectionCard>
                ))}
              </div>
            </WikiSection>
          )}

          {SHOP_DATA.rechargeTiers.length > 0 && (
            <WikiSection title={t.shop.rechargeTitle}>
              <DataTable>
                <thead>
                  <tr>
                    <th>{t.shop.colTier}</th>
                    <th>{t.shop.colBaseAmount}</th>
                    <th>{t.shop.colFirstBonus}</th>
                    <th>{t.shop.colRegularBonus}</th>
                    <th>SDK</th>
                  </tr>
                </thead>
                <tbody>
                  {SHOP_DATA.rechargeTiers.map((tier) => (
                    <tr key={tier.purchaseSdkId}>
                      <td className="t-body-md" style={{ fontWeight: 500 }}>
                        {resolveLocalizedText(tier.name, locale) ?? String(tier.purchaseSdkId)}
                      </td>
                      <td>
                        <EntityLink
                          kind="item"
                          id={CURRENCY_STAR_ID}
                          count={tier.diamondNum}
                          compact
                        />
                      </td>
                      <td className="num">+{tier.firstRechargeBonus}</td>
                      <td className="num">{tier.rechargeBonus > 0 ? `+${tier.rechargeBonus}` : '—'}</td>
                      <td className="muted mono t-body-sm">#{tier.purchaseSdkId}</td>
                    </tr>
                  ))}
                </tbody>
              </DataTable>
            </WikiSection>
          )}

          {SHOP_DATA.loginGiftpacks.length > 0 && (
            <WikiSection title={t.shop.loginGiftpackTitle}>
              <DataTable>
                <thead>
                  <tr>
                    <th style={{ width: 120 }}>{t.shop.colTier}</th>
                    <th>{t.shop.colItem}</th>
                  </tr>
                </thead>
                <tbody>
                  {SHOP_DATA.loginGiftpacks.map((pack) => (
                    <tr key={pack.id}>
                      <td className="t-body-md num">
                        {formatMessage(t.shop.loginGiftpackDay, { day: pack.day })}
                      </td>
                      <td>
                        <ShopItemRefList refs={pack.rewards} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </DataTable>
            </WikiSection>
          )}
        </>
      )}

      <ShopGroupBrowser groups={groups} superscripts={SHOP_DATA.superscripts} />
    </div>
  )
}
