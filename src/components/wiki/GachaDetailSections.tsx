import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { CHARACTERS, SOULESSENCES_LIST } from '@/data'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { GachaEntry, GachaMilestoneReward, GachaPoolTarget } from '@/types/wiki'
import { ElementBadge, ItemStackList, RarityThumb, TagPill } from './WikiBadges'

const CHARACTER_BY_ID = new Map(CHARACTERS.map((c) => [c.id, c]))
const SOULESSENCE_BY_ID = new Map(SOULESSENCES_LIST.map((s) => [s.id, s]))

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
      {linked?.iconUrl && (
        <RarityThumb entry={linked} size={size} padding={isChar ? 0 : 4} />
      )}
      <div style={{ minWidth: 0, flex: 1 }}>
        <div className="row" style={{ gap: 6 }}>
          <strong className="truncate" style={{ fontSize: 14 }}>{name}</strong>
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
    <Link to={href} className="card-link" style={{ padding: compact ? 10 : 14 }}>
      {body}
    </Link>
  ) : (
    <div className="surface-sub" style={{ padding: compact ? 10 : 14 }}>
      {body}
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
    <div className="stack-lg">
      {entry.featuredTargets.length > 0 && (
        <section className="stack-sm">
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.gachaFeaturedTitle}</h3>
          <div className="grid-2">
            {entry.featuredTargets.map((target) => (
              <GachaTargetCard key={target.id} target={target} />
            ))}
          </div>
        </section>
      )}

      {entry.guarantees.length > 0 && (
        <section className="stack-sm">
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.gachaGuaranteeTitle}</h3>
          {entry.guarantees.map((rule) => (
            <div key={rule.id} className="surface-sub stack-sm">
              <div className="row-between">
                <strong style={{ fontSize: 14 }}>
                  {formatMessage(t.detail.gachaPityCount, { count: rule.count })}
                </strong>
                <div className="row" style={{ gap: 6 }}>
                  {rule.baseProbability !== undefined && (
                    <TagPill
                      label={formatMessage(t.detail.gachaBaseRate, {
                        rate: Number(rule.baseProbability.toFixed(2)),
                      })}
                      tone="accent"
                    />
                  )}
                  <TagPill
                    label={rule.isInheritable ? t.detail.gachaInheritable : t.detail.gachaNotInheritable}
                  />
                  <TagPill label={rule.isRepeatable ? t.detail.gachaRepeatable : t.detail.gachaOneTime} />
                </div>
              </div>
              {rule.description && (
                <p className="muted" style={{ fontSize: 14, lineHeight: '20px' }}>
                  {resolveLocalizedText(rule.description, locale)}
                </p>
              )}
            </div>
          ))}
        </section>
      )}

      {probs && (
        <section className="stack-sm">
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.gachaProbTitle}</h3>
          <div className="grid-3">
            <div className="surface-sub">
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--mtrl-sys-color-warning)' }}>
                {t.detail.gachaSsrRate}
              </div>
              <div className="mono" style={{ fontSize: 24, fontWeight: 700, color: 'var(--mtrl-sys-color-warning)' }}>
                {probs.ssr}%
              </div>
              {upSsrRatio !== undefined && (
                <div className="muted" style={{ fontSize: 12 }}>
                  {formatMessage(t.detail.gachaUpRatio, { ratio: upSsrRatio })}
                </div>
              )}
            </div>
            <div className="surface-sub">
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--mtrl-sys-color-secondary)' }}>
                {t.detail.gachaSrRate}
              </div>
              <div className="mono" style={{ fontSize: 24, fontWeight: 700, color: 'var(--mtrl-sys-color-secondary)' }}>
                {probs.sr}%
              </div>
              {upSrRatio !== undefined && (
                <div className="muted" style={{ fontSize: 12 }}>
                  {formatMessage(t.detail.gachaUpRatio, { ratio: upSrRatio })}
                </div>
              )}
            </div>
            <div className="surface-sub">
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--mtrl-sys-color-info)' }}>
                {t.detail.gachaRRate}
              </div>
              <div className="mono" style={{ fontSize: 24, fontWeight: 700, color: 'var(--mtrl-sys-color-info)' }}>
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
  const groups = [
    { key: 'ssr', title: t.detail.gachaPoolSsr, items: entry.poolTargets.filter((i) => i.rarity === 5) },
    { key: 'sr', title: t.detail.gachaPoolSr, items: entry.poolTargets.filter((i) => i.rarity === 4) },
    { key: 'r', title: t.detail.gachaPoolR, items: entry.poolTargets.filter((i) => i.rarity === 3) },
  ].filter((g) => g.items.length > 0)

  return (
    <div className="stack-lg">
      {groups.map((group) => (
        <section key={group.key} className="stack-sm">
          <div className="row-between">
            <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{group.title}</h3>
            <span className="md-pill">{group.items.length}</span>
          </div>
          <div className="grid-3">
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
    <section className="stack-sm">
      <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{title}</h3>
      {items.map((row) => (
        <div key={`${row.stage}-${row.count}`} className="surface-sub row-between">
          <div className="row">
            <span className="mono" style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500 }}>
              {formatMessage(countTemplate, { count: row.count })}
            </span>
            {row.isKeyStage && <TagPill label={t.detail.gachaKeyStage} tone="accent" />}
          </div>
          <ItemStackList items={row.rewards} />
        </div>
      ))}
    </section>
  )
}

export function GachaRewardsTab({ entry }: GachaDetailTabProps) {
  const { t } = useI18n()
  return (
    <div className="stack-lg">
      {entry.selfChooseTargets && entry.selfChooseTargets.length > 0 && (
        <section className="stack-sm">
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.gachaSelfChooseTitle}</h3>
          {entry.selfChooseThreshold && entry.selfChooseLoop && (
            <p className="muted" style={{ fontSize: 12 }}>
              {formatMessage(t.detail.gachaSelfChooseHint, {
                threshold: entry.selfChooseThreshold,
                loop: entry.selfChooseLoop,
              })}
            </p>
          )}
          <div className="grid-3">
            {entry.selfChooseTargets.map((target) => (
              <GachaTargetCard key={target.id} target={target} compact />
            ))}
          </div>
        </section>
      )}

      {entry.selfChooseUpTargets && entry.selfChooseUpTargets.length > 0 && (
        <section className="stack-sm">
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.gachaSelfChooseUpTitle}</h3>
          <p className="muted" style={{ fontSize: 12 }}>{t.detail.gachaSelfChooseUpHint}</p>
          <div className="grid-3">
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
