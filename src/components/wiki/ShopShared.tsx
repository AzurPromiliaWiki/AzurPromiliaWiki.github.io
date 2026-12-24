import { useMemo, useState } from 'react'
import { Chips, Chip } from 'material/react'
import { useI18n } from '@/contexts/I18nContext'
import { SHOP_DATA } from '@/data'
import {
  CHARACTER_BY_ID,
  EGG_BY_ID,
  EQUIPMENT_BY_ID,
  ITEM_BY_ID,
  KIBO_BY_ID,
  SOULESSENCE_BY_ID,
} from '@/data/indexes'
import { STARLIGHT_SHOP_GROUP_ID } from '@/data/eventSections'
import { SHOP_SUB_PAGES } from '@/data/shopSections'
import { formatMessage, resolveLocalizedText, type Locale, type TranslationSchema } from '@/i18n'
import type { ShopGood, ShopGroupData, ShopItemRef, ShopSuperscript, ShopTab } from '@/types/wiki'
import { DataTable } from './DataTable'
import { EntityLink, type EntityLinkKind } from './EntityLink'
import { InlineEmpty } from './StatePanel'
import type { SubPageNavChipItem } from './SubPageNavChips'
import { WikiSection } from './WikiSection'

const CURRENCY_DIAMOND_ID = 'currency-901'
const CURRENCY_STAR_ID = 'currency-902'

export function useShopSubPageNavItems(): SubPageNavChipItem[] {
  const { t, localePath } = useI18n()
  return useMemo(() => {
    const mallCount = SHOP_DATA.mallGroups.reduce(
      (sum, g) => sum + g.shops.reduce((s, sh) => s + sh.goods.length, 0),
      0,
    )
    const exchangeCount = SHOP_DATA.exchangeGroups
      .filter((g) => g.groupId !== STARLIGHT_SHOP_GROUP_ID)
      .reduce(
        (sum, g) => sum + g.shops.reduce((s, sh) => s + sh.goods.length, 0),
        0,
      )
    const worldCount = SHOP_DATA.worldGroups.reduce(
      (sum, g) => sum + g.shops.reduce((s, sh) => s + sh.goods.length, 0),
      0,
    )

    const countByKey = {
      mall: mallCount + SHOP_DATA.monthlyCards.length + SHOP_DATA.rechargeTiers.length,
      exchange: exchangeCount,
      world: worldCount,
    } as const

    return SHOP_SUB_PAGES.map((sec) => ({
      key: sec.key,
      to: localePath(`shop/${sec.path}`),
      label: t.shopSubPages[sec.key].title,
      count: countByKey[sec.key],
    }))
  }, [localePath, t.shopSubPages])
}

function getEntityKind(ref: ShopItemRef): EntityLinkKind | undefined {
  if (
    ref.typeId === 10 ||
    ref.typeId === 3 ||
    ref.typeId === 13 ||
    ref.typeId === 26 ||
    ref.typeId === 28 ||
    ref.typeId === 34 ||
    ref.typeId === 37 ||
    ref.typeId === 39 ||
    ref.typeId === 40 ||
    ref.typeId === 41
  ) {
    return 'item'
  }
  if (ref.typeId === 9) return 'soulessence'
  if (ref.typeId === 1) return 'character'
  if (ref.typeId === 14) return 'kiboEgg'
  if (ref.typeId === 30) return 'kibo'
  if (ref.typeId === 33) return 'equipment'
  return undefined
}

interface ShopItemRefListProps {
  refs: ShopItemRef[]
  emptyLabel?: string
}

export function ShopItemRefList({ refs, emptyLabel }: ShopItemRefListProps) {
  const { locale } = useI18n()
  if (refs.length === 0) {
    return emptyLabel ? <span className="muted t-body-sm">{emptyLabel}</span> : null
  }
  return (
    <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
      {refs.map((ref, idx) => {
        const kind = getEntityKind(ref)
        const fallbackName = ref.name ? (resolveLocalizedText(ref.name, locale) ?? undefined) : undefined
        if (kind && ref.itemId) {
          return (
            <EntityLink
              key={`${ref.typeId}-${ref.id}-${idx}`}
              kind={kind}
              id={ref.itemId}
              fallbackLabel={fallbackName}
              count={ref.amount}
              compact
            />
          )
        }
        const rarityClass =
          ref.rarity && ref.rarity >= 1 && ref.rarity <= 5 ? ` rarity-${ref.rarity}` : ''
        return (
          <span
            key={`${ref.typeId}-${ref.id}-${idx}`}
            className={`md-pill${rarityClass}`}
            style={{ maxWidth: 240 }}
          >
            {ref.iconUrl && (
              <img
                src={ref.iconUrl}
                alt={fallbackName ?? ''}
                loading="lazy"
                style={{ width: 14, height: 14, flexShrink: 0, objectFit: 'contain' }}
              />
            )}
            <span className="truncate">{fallbackName ?? `#${ref.typeId}:${ref.id}`}</span>
            {ref.amount > 1 && (
              <span className="mono" style={{ fontSize: 11, opacity: 0.8 }}>
                ×{ref.amount}
              </span>
            )}
          </span>
        )
      })}
    </div>
  )
}

export function formatShopRefresh(
  refreshType: number | undefined,
  refreshParam: string | undefined,
  t: TranslationSchema,
): string | undefined {
  if (refreshType === 1) return t.shop.refreshPermanent
  if (refreshType === 3) return t.shop.refreshMonthly
  if (refreshType === 4) return t.shop.refreshDaily
  if (refreshType === 5) return t.shop.refreshWeekly
  if (refreshType === 6) {
    return formatMessage(t.shop.refreshPeriod, { param: refreshParam ?? '' })
  }
  return undefined
}

export function formatLimitBadge(
  good: ShopGood,
  locale: Locale,
  t: TranslationSchema,
): string {
  if (good.limitCount === -1) return t.shop.unlimitedLimit
  const raw = good.limitText ? resolveLocalizedText(good.limitText, locale) : undefined
  if (raw && good.limitCount !== undefined && good.limitCount > 0) {
    return raw
      .replace('{0}', String(good.limitCount))
      .replace('{1}', String(good.limitCount))
  }
  if (good.limitCount !== undefined && good.limitCount > 0) {
    return String(good.limitCount)
  }
  return '—'
}

export function formatSpecialTip(
  specialTips: string | undefined,
  superscripts: ShopSuperscript[],
  locale: Locale,
): { text: string; isDiscount: boolean } | undefined {
  if (!specialTips) return undefined
  const parts = specialTips.split('|').map((s) => s.trim()).filter(Boolean)
  const id = Number(parts[0])
  if (!Number.isFinite(id)) return undefined
  const sup = superscripts.find((s) => s.id === id)
  if (!sup) return undefined
  const template = resolveLocalizedText(sup.label, locale)
  if (!template) return undefined
  const param = parts[1] ?? ''
  const rawText = template.replace('{0}', param)
  const isDiscount = id === 101 || id === 102
  const text = id === 102 && param && !rawText.endsWith('%') ? `${rawText}%` : rawText
  return { text, isDiscount }
}

export function formatRawDateTime(raw: string | undefined): string | undefined {
  if (!raw || raw.length < 8) return undefined
  const y = raw.slice(0, 4)
  const m = raw.slice(4, 6)
  const d = raw.slice(6, 8)
  if (raw.length >= 13 && raw[8] === '-') {
    const hh = raw.slice(9, 11)
    const mm = raw.slice(11, 13)
    return `${y}-${m}-${d} ${hh}:${mm}`
  }
  return `${y}-${m}-${d}`
}

interface ShopGoodsTableProps {
  tab: ShopTab
  superscripts: ShopSuperscript[]
}

function resolveRefLabel(ref: ShopItemRef, locale: Locale): string | undefined {
  const kind = getEntityKind(ref)
  const id = ref.itemId
  if (kind && id) {
    const entry =
      kind === 'item'
        ? ITEM_BY_ID.get(id)
        : kind === 'kiboEgg'
          ? EGG_BY_ID.get(id)
          : kind === 'kibo'
            ? KIBO_BY_ID.get(id)
            : kind === 'equipment'
              ? EQUIPMENT_BY_ID.get(id)
              : kind === 'soulessence'
                ? SOULESSENCE_BY_ID.get(id)
                : kind === 'character'
                  ? CHARACTER_BY_ID.get(id)
                  : undefined
    const entName = entry ? resolveLocalizedText(entry.name, locale) : undefined
    if (entName) return entName
  }
  return ref.name ? (resolveLocalizedText(ref.name, locale) ?? undefined) : undefined
}

function stripQtySuffix(text: string): string {
  return text.replace(/\s*[*×x]\s*\d+\s*$/i, '').trim()
}

export function ShopGoodsTable({ tab, superscripts }: ShopGoodsTableProps) {
  const { t, locale } = useI18n()

  if (tab.goods.length === 0) {
    return <InlineEmpty message={t.shop.emptyTab} />
  }

  return (
    <DataTable>
      <thead>
        <tr>
          <th style={{ minWidth: 220 }}>{t.shop.colItem}</th>
          <th style={{ minWidth: 160 }}>{t.shop.colCost}</th>
          <th style={{ minWidth: 130 }}>{t.shop.colLimit}</th>
          <th style={{ minWidth: 160 }}>{t.shop.colNote}</th>
        </tr>
      </thead>
      <tbody>
        {tab.goods.map((good) => {
          const name = resolveLocalizedText(good.name, locale) ?? String(good.goodsId)
          const tip = formatSpecialTip(good.specialTips, superscripts, locale)
          const refresh = formatShopRefresh(good.refreshType, good.refreshParam, t)
          const limit = formatLimitBadge(good, locale, t)
          const unlock = good.unlockDesc ? resolveLocalizedText(good.unlockDesc, locale) : undefined
          const hostelTag = good.hostelTag ? resolveLocalizedText(good.hostelTag, locale) : undefined
          const desc = good.description ? resolveLocalizedText(good.description, locale) : undefined
          const singleRef = good.items.length === 1 ? good.items[0] : undefined
          const singleRefLabel = singleRef ? resolveRefLabel(singleRef, locale) : undefined
          const strippedName = stripQtySuffix(name)
          const strippedRef = singleRefLabel ? stripQtySuffix(singleRefLabel) : undefined
          const isRedundantName = Boolean(
            strippedRef &&
              strippedName.length > 0 &&
              strippedRef.length > 0 &&
              (strippedName === strippedRef ||
                strippedRef.includes(strippedName) ||
                strippedName.includes(strippedRef)),
          )
          const showNonDiscountTip = Boolean(tip && !tip.isDiscount)

          return (
            <tr key={`${good.source}-${good.goodsId}`}>
              <td>
                <div className="stack-sm" style={{ gap: 6 }}>
                  {(!isRedundantName || good.items.length === 0) && (
                    <div className="row" style={{ gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                      <span className="t-body-md" style={{ fontWeight: 500 }}>
                        {name}
                      </span>
                      {showNonDiscountTip && <span className="md-pill accent">{tip!.text}</span>}
                      {hostelTag && <span className="md-pill">{hostelTag}</span>}
                    </div>
                  )}
                  {good.items.length > 0 && (
                    <div className="row" style={{ gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                      <ShopItemRefList refs={good.items} />
                      {isRedundantName && showNonDiscountTip && (
                        <span className="md-pill accent">{tip!.text}</span>
                      )}
                      {isRedundantName && hostelTag && <span className="md-pill">{hostelTag}</span>}
                    </div>
                  )}
                </div>
              </td>
              <td>
                <div className="row" style={{ gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                  {good.costs.length > 0 ? (
                    <ShopItemRefList refs={good.costs} />
                  ) : good.costPurchaseDiamondNum ? (
                    <>
                      <EntityLink
                        kind="item"
                        id={CURRENCY_STAR_ID}
                        count={good.costPurchaseDiamondNum}
                        compact
                      />
                      {good.costDiamondOriginal && good.costDiamondOriginal > good.costPurchaseDiamondNum && (
                        <span className="muted t-body-sm num" style={{ textDecoration: 'line-through' }}>
                          {t.shop.originalPriceLabel} {good.costDiamondOriginal}
                        </span>
                      )}
                    </>
                  ) : good.sdkDiamondEquiv && good.sdkDiamondEquiv.length > 0 ? (
                    <div className="stack-sm" style={{ gap: 2 }}>
                      <span className="muted t-label-md">{t.shop.sdkEquivLabel}</span>
                      <ShopItemRefList refs={good.sdkDiamondEquiv} />
                    </div>
                  ) : (
                    <span className="md-pill success">{t.shop.free}</span>
                  )}
                  {tip && tip.isDiscount && <span className="md-pill accent num">{tip.text}</span>}
                </div>
              </td>
              <td>
                <div className="stack-sm" style={{ gap: 4 }}>
                  <span className="t-body-md num">{limit}</span>
                  {refresh && <span className="muted t-body-sm">{refresh}</span>}
                </div>
              </td>
              <td>
                <div className="stack-sm" style={{ gap: 4 }}>
                  {unlock && <span className="t-body-sm">{unlock}</span>}
                  {!unlock && desc && desc !== name && (
                    <span className="muted t-body-sm">{desc}</span>
                  )}
                  {!unlock && !desc && good.purchaseSdkId && (
                    <span className="muted t-body-sm mono">SDK #{good.purchaseSdkId}</span>
                  )}
                  {!unlock && !desc && !good.purchaseSdkId && (
                    <span className="muted t-body-sm">—</span>
                  )}
                </div>
              </td>
            </tr>
          )
        })}
      </tbody>
    </DataTable>
  )
}

interface ShopGroupBrowserProps {
  groups: ShopGroupData[]
  superscripts: ShopSuperscript[]
}

export function ShopGroupBrowser({ groups, superscripts }: ShopGroupBrowserProps) {
  const { t, locale } = useI18n()
  const nonEmptyGroups = useMemo(
    () => groups.filter((g) => g.shops.some((s) => s.goods.length > 0)),
    [groups],
  )
  const [selectedGroupId, setSelectedGroupId] = useState<string>('all')

  const visibleGroups = useMemo(() => {
    if (selectedGroupId === 'all') return nonEmptyGroups
    return nonEmptyGroups.filter((g) => String(g.groupId) === selectedGroupId)
  }, [nonEmptyGroups, selectedGroupId])

  if (nonEmptyGroups.length === 0) return null

  return (
    <div className="stack-lg">
      {nonEmptyGroups.length > 1 && (
        <Chips
          className="filter-chips"
          selection="single"
          selectionRequired
          aria-label={t.shop.allGroups}
          onChange={(e) => {
            const val = e.detail.value
            setSelectedGroupId(typeof val === 'string' && val ? val : 'all')
          }}
        >
          <Chip value="all" selected={selectedGroupId === 'all'}>
            {t.shop.allGroups}
          </Chip>
          {nonEmptyGroups.map((group) => {
            const key = String(group.groupId)
            const label = resolveLocalizedText(group.name, locale) ?? key
            return (
              <Chip key={key} value={key} selected={selectedGroupId === key}>
                {label}
              </Chip>
            )
          })}
        </Chips>
      )}

      {visibleGroups.map((group) => {
        const groupName = resolveLocalizedText(group.name, locale) ?? String(group.groupId)
        const activeTabs = group.shops.filter((s) => s.goods.length > 0)
        return (
          <WikiSection key={group.groupId} level="major" title={groupName}>
            <div className="stack-lg">
              {activeTabs.map((tab) => {
                const tabName = resolveLocalizedText(tab.name, locale) ?? String(tab.shopId)
                const showSubTitle = activeTabs.length > 1 || tabName !== groupName
                return (
                  <div key={tab.shopId} className="stack">
                    {showSubTitle && (
                      <div className="row" style={{ gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                        <h3 className="t-title-md">{tabName}</h3>
                        <span className="md-pill num">
                          {formatMessage(t.shop.goodsCountUnit, { count: tab.goods.length })}
                        </span>
                      </div>
                    )}
                    <ShopGoodsTable tab={tab} superscripts={superscripts} />
                  </div>
                )
              })}
            </div>
          </WikiSection>
        )
      })}
    </div>
  )
}

export { CURRENCY_DIAMOND_ID, CURRENCY_STAR_ID }
