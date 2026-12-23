import { useI18n } from '@/contexts/I18nContext'
import { CHARACTER_BY_ID, SOULESSENCE_BY_ID } from '@/data/indexes'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { GachaEntry, GachaMilestoneReward, GachaPoolTarget } from '@/types/wiki'
import { InteractiveCard, SectionCard } from './SectionCard'
import { ElementBadge, ItemStackList, RarityThumb, TagPill } from './WikiBadges'
import { WikiSection } from './WikiSection'

interface GachaTargetCardProps {
  target: GachaPoolTarget
  compact?: boolean
}

function GachaTargetCard({ target, compact = false }: GachaTargetCardProps) {
  const { locale, t, localePath } = useI18n()
  const isChar = target.kind === 'character'
  const char = isChar ? CHARACTER_BY_ID.get(target.id) : undefined
  const se = !isChar ? SOULESSENCE_BY_ID.get(target.id) : undefined
  const linked = char ?? se
  const name = linked ? resolveLocalizedText(linked.name, locale) : target.id
  const href = char
    ? localePath(`characters/${char.slug}`)
    : se
      ? localePath(`soulessences/${se.slug}`)
      : undefined
  const size = compact ? 44 : 56

  const body = (
    <div className="row-nowrap">
      {linked?.iconUrl && <RarityThumb entry={linked} size={size} padding={isChar ? 0 : 4} />}
      <div style={{ minWidth: 0, flex: 1 }}>
        <div className="row" style={{ gap: 6 }}>
          <h3 className="truncate t-title-sm">{name}</h3>
          {target.isUp && <TagPill label={t.detail.gachaUpBadge} tone="accent" />}
        </div>
        <div className="row" style={{ gap: 6, marginTop: 6 }}>
          <TagPill label={isChar ? t.detail.gachaKindCharacter : t.detail.gachaKindSoulessence} />
          {!compact && char?.elements?.map((el) => <ElementBadge key={el} element={el} />)}
          {!compact && char?.profession && <TagPill label={t.professions[char.profession]} />}
          {!compact && se?.profession && <TagPill label={t.professions[se.profession]} />}
        </div>
      </div>
    </div>
  )

  return href ? (
    <InteractiveCard to={href} compact={compact}>
      {body}
    </InteractiveCard>
  ) : (
    <SectionCard>{body}</SectionCard>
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
    <div className="stack-lg">
      {entry.featuredTargets.length > 0 && (
        <WikiSection title={t.detail.gachaFeaturedTitle}>
          <div className="grid-2">
            {entry.featuredTargets.map((target) => (
              <GachaTargetCard key={target.id} target={target} />
            ))}
          </div>
        </WikiSection>
      )}

      {entry.guarantees.length > 0 && (
        <WikiSection title={t.detail.gachaGuaranteeTitle}>
          <div className="stack">
            {entry.guarantees.map((rule) => (
              <SectionCard
                key={rule.id}
                title={formatMessage(t.detail.gachaPityCount, { count: rule.count })}
                actions={
                  <>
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
                  </>
                }
              >
                {rule.description && (
                  <p className="muted t-body-md">{resolveLocalizedText(rule.description, locale)}</p>
                )}
              </SectionCard>
            ))}
          </div>
        </WikiSection>
      )}

      {probs && (
        <WikiSection title={t.detail.gachaProbTitle}>
          <div className="grid-3">
            <SectionCard>
              <div className="t-label-md" style={{ color: 'var(--mtrl-sys-color-warning)' }}>
                {t.detail.gachaSsrRate}
              </div>
              <div
                className="mono num t-headline-sm"
                style={{ fontWeight: 600, color: 'var(--mtrl-sys-color-warning)' }}
              >
                {probs.ssr}%
              </div>
              {upSsrRatio !== undefined && (
                <div className="muted t-body-sm">
                  {formatMessage(t.detail.gachaUpRatio, { ratio: upSsrRatio })}
                </div>
              )}
            </SectionCard>
            <SectionCard>
              <div className="t-label-md" style={{ color: 'var(--mtrl-sys-color-secondary)' }}>
                {t.detail.gachaSrRate}
              </div>
              <div
                className="mono num t-headline-sm"
                style={{ fontWeight: 600, color: 'var(--mtrl-sys-color-secondary)' }}
              >
                {probs.sr}%
              </div>
              {upSrRatio !== undefined && (
                <div className="muted t-body-sm">
                  {formatMessage(t.detail.gachaUpRatio, { ratio: upSrRatio })}
                </div>
              )}
            </SectionCard>
            <SectionCard>
              <div className="t-label-md" style={{ color: 'var(--mtrl-sys-color-info)' }}>
                {t.detail.gachaRRate}
              </div>
              <div
                className="mono num t-headline-sm"
                style={{ fontWeight: 600, color: 'var(--mtrl-sys-color-info)' }}
              >
                {probs.r}%
              </div>
            </SectionCard>
          </div>
        </WikiSection>
      )}
    </div>
  )
}

export function GachaPoolTab({ entry }: GachaDetailTabProps) {
  const { t } = useI18n()
  const groups = [
    { key: 'ssr', title: t.detail.gachaPoolSsr, items: entry.poolTargets.filter((i) => i.rarity === 5) },
    { key: 'sr', title: t.detail.gachaPoolSr, items: entry.poolTargets.filter((i) => i.rarity === 4) },
    { key: 'r', title: t.detail.gachaPoolR, items: entry.poolTargets.filter((i) => i.rarity === 3) },
  ].filter((g) => g.items.length > 0)

  return (
    <div className="stack-lg">
      {groups.map((group) => (
        <WikiSection
          key={group.key}
          title={group.title}
          meta={<span className="md-pill num">{group.items.length}</span>}
        >
          <div className="grid-3">
            {group.items.map((target) => (
              <GachaTargetCard key={target.id} target={target} compact />
            ))}
          </div>
        </WikiSection>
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
    <WikiSection title={title}>
      <div className="static-list">
        {items.map((row) => (
          <div key={`${row.stage}-${row.count}`} className="static-row inline">
            <div className="row">
              <span className="mono num t-title-sm">
                {formatMessage(countTemplate, { count: row.count })}
              </span>
              {row.isKeyStage && <TagPill label={t.detail.gachaKeyStage} tone="accent" />}
            </div>
            <ItemStackList items={row.rewards} />
          </div>
        ))}
      </div>
    </WikiSection>
  )
}

export function GachaRewardsTab({ entry }: GachaDetailTabProps) {
  const { t } = useI18n()
  return (
    <div className="stack-lg">
      {entry.selfChooseTargets && entry.selfChooseTargets.length > 0 && (
        <WikiSection
          title={t.detail.gachaSelfChooseTitle}
          description={
            entry.selfChooseThreshold && entry.selfChooseLoop
              ? formatMessage(t.detail.gachaSelfChooseHint, {
                  threshold: entry.selfChooseThreshold,
                  loop: entry.selfChooseLoop,
                })
              : undefined
          }
        >
          <div className="grid-3">
            {entry.selfChooseTargets.map((target) => (
              <GachaTargetCard key={target.id} target={target} compact />
            ))}
          </div>
        </WikiSection>
      )}

      {entry.selfChooseUpTargets && entry.selfChooseUpTargets.length > 0 && (
        <WikiSection
          title={t.detail.gachaSelfChooseUpTitle}
          description={t.detail.gachaSelfChooseUpHint}
        >
          <div className="grid-3">
            {entry.selfChooseUpTargets.map((target) => (
              <GachaTargetCard key={target.id} target={target} compact />
            ))}
          </div>
        </WikiSection>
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
