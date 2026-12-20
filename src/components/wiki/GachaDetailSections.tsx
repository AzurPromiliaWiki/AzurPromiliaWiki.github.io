import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { CHARACTERS, ITEMS_LIST, SOULESSENCES_LIST } from '@/data'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { GachaEntry, GachaMilestoneReward, GachaPoolTarget, ItemStack } from '@/types/wiki'
import { ElementBadge, RarityBadge, TagPill } from './WikiBadges'

const CHARACTER_BY_ID = new Map(CHARACTERS.map((c) => [c.id, c]))
const SOULESSENCE_BY_ID = new Map(SOULESSENCES_LIST.map((s) => [s.id, s]))
const ITEM_BY_ID = new Map(ITEMS_LIST.map((i) => [i.id, i]))

interface GachaTargetCardProps {
  target: GachaPoolTarget
  compact?: boolean
}

function GachaTargetCard({ target, compact = false }: GachaTargetCardProps) {
  const { locale, t, localePath } = useI18n()

  if (target.kind === 'character') {
    const char = CHARACTER_BY_ID.get(target.id)
    const name = char ? resolveLocalizedText(char.name, locale) : target.id
    const href = char ? localePath(`characters/${char.slug}`) : undefined
    const body = (
      <div
        className={`group flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white/80 transition hover:border-celestial-300 hover:shadow-sm dark:border-slate-700/80 dark:bg-slate-900/70 dark:hover:border-celestial-500/60 ${
          compact ? 'p-2' : 'p-3'
        }`}
      >
        {char?.iconUrl && (
          <div
            className={`shrink-0 overflow-hidden rounded-xl border border-slate-200/80 bg-gradient-to-br from-celestial-50 via-white to-astral-50 dark:border-slate-700/80 dark:from-slate-800 dark:via-slate-900 dark:to-celestial-950/60 ${
              compact ? 'h-11 w-11' : 'h-14 w-14'
            }`}
          >
            <img
              src={char.iconUrl}
              alt={name}
              loading="lazy"
              className="h-full w-full object-cover object-top"
            />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="truncate font-semibold text-slate-900 transition group-hover:text-celestial-600 dark:text-white dark:group-hover:text-celestial-300">
              {name}
            </span>
            {target.isUp && <TagPill label={t.detail.gachaUpBadge} tone="accent" />}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-1">
            <RarityBadge rarity={target.rarity} />
            <TagPill label={t.detail.gachaKindCharacter} />
            {!compact && char?.elements?.map((el) => <ElementBadge key={el} element={el} />)}
            {!compact && char?.profession && (
              <TagPill label={t.professions[char.profession]} />
            )}
          </div>
        </div>
      </div>
    )
    return href ? <Link to={href}>{body}</Link> : body
  }

  const se = SOULESSENCE_BY_ID.get(target.id)
  const name = se ? resolveLocalizedText(se.name, locale) : target.id
  const href = se ? localePath(`soulessences/${se.slug}`) : undefined
  const body = (
    <div
      className={`group flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white/80 transition hover:border-celestial-300 hover:shadow-sm dark:border-slate-700/80 dark:bg-slate-900/70 dark:hover:border-celestial-500/60 ${
        compact ? 'p-2' : 'p-3'
      }`}
    >
      {se?.iconUrl && (
        <div
          className={`shrink-0 overflow-hidden rounded-xl border border-slate-200/80 bg-gradient-to-br from-celestial-50 via-white to-astral-50 dark:border-slate-700/80 dark:from-slate-800 dark:via-slate-900 dark:to-celestial-950/60 ${
            compact ? 'h-11 w-11' : 'h-14 w-14'
          }`}
        >
          <img src={se.iconUrl} alt={name} loading="lazy" className="h-full w-full object-cover" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="truncate font-semibold text-slate-900 transition group-hover:text-celestial-600 dark:text-white dark:group-hover:text-celestial-300">
            {name}
          </span>
          {target.isUp && <TagPill label={t.detail.gachaUpBadge} tone="accent" />}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-1">
          <RarityBadge rarity={target.rarity} />
          <TagPill label={t.detail.gachaKindSoulessence} />
          {!compact && se?.profession && <TagPill label={t.professions[se.profession]} />}
        </div>
      </div>
    </div>
  )
  return href ? <Link to={href}>{body}</Link> : body
}

function RewardStackPills({ items }: { items: ItemStack[] }) {
  const { locale, localePath } = useI18n()
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((stack) => {
        const linked = ITEM_BY_ID.get(stack.itemId)
        const label = linked ? resolveLocalizedText(linked.name, locale) : stack.itemId
        const badge = (
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/90 bg-slate-50/90 px-2 py-0.5 text-xs text-slate-700 transition hover:border-celestial-300 hover:text-celestial-600 dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-celestial-500/50 dark:hover:text-celestial-300">
            {linked?.iconUrl && (
              <img
                src={linked.iconUrl}
                alt={label}
                loading="lazy"
                className="h-4 w-4 shrink-0 object-contain"
              />
            )}
            <span>{label}</span>
            <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              ×{stack.amount.toLocaleString()}
            </span>
          </span>
        )
        return linked ? (
          <Link key={`${stack.itemId}-${stack.amount}`} to={localePath(`items/${linked.slug}`)}>
            {badge}
          </Link>
        ) : (
          <span key={`${stack.itemId}-${stack.amount}`}>{badge}</span>
        )
      })}
    </div>
  )
}

interface GachaDetailTabProps {
  entry: GachaEntry
}

export function GachaOverviewTab({ entry }: GachaDetailTabProps) {
  const { locale, t } = useI18n()
  const probs = entry.probabilities
  const upSsrRatio = probs?.upSsrCharacterRatio ?? probs?.upSsrSoulessenceRatio
  const upSrRatio = probs?.upSrCharacterRatio ?? probs?.upSrSoulessenceRatio

  return (
    <div className="space-y-6">
      {entry.featuredTargets.length > 0 && (
        <section>
          <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
            {t.detail.gachaFeaturedTitle}
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {entry.featuredTargets.map((target) => (
              <GachaTargetCard key={target.id} target={target} />
            ))}
          </div>
        </section>
      )}

      {entry.guarantees.length > 0 && (
        <section>
          <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
            {t.detail.gachaGuaranteeTitle}
          </h3>
          <div className="space-y-2.5">
            {entry.guarantees.map((rule) => (
              <div
                key={rule.id}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/40"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {formatMessage(t.detail.gachaPityCount, { count: rule.count })}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {rule.baseProbability !== undefined && (
                      <TagPill
                        label={formatMessage(t.detail.gachaBaseRate, {
                          rate: Number(rule.baseProbability.toFixed(2)),
                        })}
                        tone="accent"
                      />
                    )}
                    <TagPill
                      label={
                        rule.isInheritable ? t.detail.gachaInheritable : t.detail.gachaNotInheritable
                      }
                    />
                    <TagPill
                      label={rule.isRepeatable ? t.detail.gachaRepeatable : t.detail.gachaOneTime}
                    />
                  </div>
                </div>
                {rule.description && (
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                    {resolveLocalizedText(rule.description, locale)}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {probs && (
        <section>
          <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
            {t.detail.gachaProbTitle}
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-amber-200/80 bg-amber-50/60 p-4 dark:border-amber-500/30 dark:bg-amber-950/20">
              <div className="text-xs font-medium text-amber-700 dark:text-amber-300">
                {t.detail.gachaSsrRate}
              </div>
              <div className="mt-1 font-mono text-2xl font-bold text-amber-600 dark:text-amber-300">
                {probs.ssr}%
              </div>
              {upSsrRatio !== undefined && (
                <div className="mt-1 text-xs text-amber-700/80 dark:text-amber-300/80">
                  {formatMessage(t.detail.gachaUpRatio, { ratio: upSsrRatio })}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-purple-200/80 bg-purple-50/60 p-4 dark:border-purple-500/30 dark:bg-purple-950/20">
              <div className="text-xs font-medium text-purple-700 dark:text-purple-300">
                {t.detail.gachaSrRate}
              </div>
              <div className="mt-1 font-mono text-2xl font-bold text-purple-600 dark:text-purple-300">
                {probs.sr}%
              </div>
              {upSrRatio !== undefined && (
                <div className="mt-1 text-xs text-purple-700/80 dark:text-purple-300/80">
                  {formatMessage(t.detail.gachaUpRatio, { ratio: upSrRatio })}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-sky-200/80 bg-sky-50/60 p-4 dark:border-sky-500/30 dark:bg-sky-950/20">
              <div className="text-xs font-medium text-sky-700 dark:text-sky-300">
                {t.detail.gachaRRate}
              </div>
              <div className="mt-1 font-mono text-2xl font-bold text-sky-600 dark:text-sky-300">
                {probs.r}%
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}

export function GachaPoolTab({ entry }: GachaDetailTabProps) {
  const { t } = useI18n()
  const ssrTargets = entry.poolTargets.filter((item) => item.rarity === 5)
  const srTargets = entry.poolTargets.filter((item) => item.rarity === 4)
  const rTargets = entry.poolTargets.filter((item) => item.rarity === 3)

  const groups: Array<{ key: string; title: string; items: GachaPoolTarget[] }> = [
    { key: 'ssr', title: t.detail.gachaPoolSsr, items: ssrTargets },
    { key: 'sr', title: t.detail.gachaPoolSr, items: srTargets },
    { key: 'r', title: t.detail.gachaPoolR, items: rTargets },
  ].filter((g) => g.items.length > 0)

  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <section key={group.key}>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{group.title}</h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {group.items.length}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {group.items.map((target) => (
              <GachaTargetCard key={target.id} target={target} compact />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

function MilestoneRewardList({
  title,
  items,
  countTemplate,
}: {
  title: string
  items: GachaMilestoneReward[]
  countTemplate: string
}) {
  const { t } = useI18n()
  return (
    <section>
      <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">{title}</h3>
      <div className="space-y-2">
        {items.map((row) => (
          <div
            key={`${row.stage}-${row.count}`}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/40"
          >
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-100">
                {formatMessage(countTemplate, { count: row.count })}
              </span>
              {row.isKeyStage && <TagPill label={t.detail.gachaKeyStage} tone="accent" />}
            </div>
            <RewardStackPills items={row.rewards} />
          </div>
        ))}
      </div>
    </section>
  )
}

export function GachaRewardsTab({ entry }: GachaDetailTabProps) {
  const { t } = useI18n()
  return (
    <div className="space-y-6">
      {entry.selfChooseTargets && entry.selfChooseTargets.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            {t.detail.gachaSelfChooseTitle}
          </h3>
          {entry.selfChooseThreshold && entry.selfChooseLoop && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {formatMessage(t.detail.gachaSelfChooseHint, {
                threshold: entry.selfChooseThreshold,
                loop: entry.selfChooseLoop,
              })}
            </p>
          )}
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {entry.selfChooseTargets.map((target) => (
              <GachaTargetCard key={target.id} target={target} compact />
            ))}
          </div>
        </section>
      )}

      {entry.selfChooseUpTargets && entry.selfChooseUpTargets.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            {t.detail.gachaSelfChooseUpTitle}
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {t.detail.gachaSelfChooseUpHint}
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {entry.selfChooseUpTargets.map((target) => (
              <GachaTargetCard key={target.id} target={target} compact />
            ))}
          </div>
        </section>
      )}

      {entry.stepRewards && entry.stepRewards.length > 0 && (
        <MilestoneRewardList
          title={t.detail.gachaStepRewardsTitle}
          items={entry.stepRewards}
          countTemplate={t.detail.gachaPullCount}
        />
      )}

      {entry.upRewards && entry.upRewards.length > 0 && (
        <MilestoneRewardList
          title={t.detail.gachaUpRewardsTitle}
          items={entry.upRewards}
          countTemplate={t.detail.gachaUpCount}
        />
      )}
    </div>
  )
}
