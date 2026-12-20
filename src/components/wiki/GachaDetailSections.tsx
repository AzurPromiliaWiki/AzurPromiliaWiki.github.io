import {
  Avatar,
  Box,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Paper,
  Stack,
  Typography,
} from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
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

  const content = (
    <CardContent sx={{ p: compact ? 1.25 : 1.75, '&:last-child': { pb: compact ? 1.25 : 1.75 } }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        {linked?.iconUrl && (
          <Avatar
            variant="rounded"
            src={linked.iconUrl}
            alt={name}
            sx={{
              width: compact ? 44 : 56,
              height: compact ? 44 : 56,
              '& img': { objectPosition: isChar ? 'top' : 'center' },
            }}
          />
        )}
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Stack direction="row" spacing={0.75} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
            <Typography variant="subtitle2" noWrap sx={{ fontWeight: 600 }}>
              {name}
            </Typography>
            {target.isUp && <TagPill label={t.detail.gachaUpBadge} tone="accent" />}
          </Stack>
          <Stack direction="row" spacing={0.5} useFlexGap sx={{ mt: 0.75 , alignItems: 'center', flexWrap: 'wrap' }}>
            <RarityBadge rarity={target.rarity} />
            <TagPill
              label={isChar ? t.detail.gachaKindCharacter : t.detail.gachaKindSoulessence}
            />
            {!compact && char?.elements?.map((el) => <ElementBadge key={el} element={el} />)}
            {!compact && char?.profession && <TagPill label={t.professions[char.profession]} />}
            {!compact && se?.profession && <TagPill label={t.professions[se.profession]} />}
          </Stack>
        </Box>
      </Stack>
    </CardContent>
  )

  return (
    <Card variant="outlined">
      {href ? (
        <CardActionArea component={RouterLink} to={href}>
          {content}
        </CardActionArea>
      ) : (
        content
      )}
    </Card>
  )
}

function RewardStackPills({ items }: { items: ItemStack[] }) {
  const { locale, localePath } = useI18n()
  return (
    <Stack direction="row" spacing={0.75} useFlexGap  sx={{ flexWrap: 'wrap' }}>
      {items.map((stack) => {
        const linked = ITEM_BY_ID.get(stack.itemId)
        const label = linked ? resolveLocalizedText(linked.name, locale) : stack.itemId
        const chipLabel = `${label} ×${stack.amount.toLocaleString()}`
        const avatar = linked?.iconUrl ? <Avatar src={linked.iconUrl} alt={label} /> : undefined
        return linked ? (
          <Chip
            key={`${stack.itemId}-${stack.amount}`}
            component={RouterLink}
            to={localePath(`items/${linked.slug}`)}
            clickable
            size="small"
            variant="outlined"
            avatar={avatar}
            label={chipLabel}
          />
        ) : (
          <Chip
            key={`${stack.itemId}-${stack.amount}`}
            size="small"
            variant="outlined"
            avatar={avatar}
            label={chipLabel}
          />
        )
      })}
    </Stack>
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
    <Stack spacing={3}>
      {entry.featuredTargets.length > 0 && (
        <Box component="section">
          <Typography variant="subtitle1" sx={{ mb: 1.5 , fontWeight: 600 }}>
            {t.detail.gachaFeaturedTitle}
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gap: 1.5,
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
            }}
          >
            {entry.featuredTargets.map((target) => (
              <GachaTargetCard key={target.id} target={target} />
            ))}
          </Box>
        </Box>
      )}

      {entry.guarantees.length > 0 && (
        <Box component="section">
          <Typography variant="subtitle1" sx={{ mb: 1.5 , fontWeight: 600 }}>
            {t.detail.gachaGuaranteeTitle}
          </Typography>
          <Stack spacing={1.5}>
            {entry.guarantees.map((rule) => (
              <Paper key={rule.id} variant="outlined" sx={{ p: 2 }}>
                <Stack
                  direction="row"
                  spacing={1}
                  useFlexGap
                 sx={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                    {formatMessage(t.detail.gachaPityCount, { count: rule.count })}
                  </Typography>
                  <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: 'wrap' }}>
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
                  </Stack>
                </Stack>
                {rule.description && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {resolveLocalizedText(rule.description, locale)}
                  </Typography>
                )}
              </Paper>
            ))}
          </Stack>
        </Box>
      )}

      {probs && (
        <Box component="section">
          <Typography variant="subtitle1" sx={{ mb: 1.5 , fontWeight: 600 }}>
            {t.detail.gachaProbTitle}
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gap: 1.5,
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
            }}
          >
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="caption" color="warning.main" sx={{ fontWeight: 600 }}>
                {t.detail.gachaSsrRate}
              </Typography>
              <Typography variant="h5" color="warning.main" sx={{ mt: 0.5 , fontWeight: 700, fontFamily: 'monospace' }}>
                {probs.ssr}%
              </Typography>
              {upSsrRatio !== undefined && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 , display: 'block' }}>
                  {formatMessage(t.detail.gachaUpRatio, { ratio: upSsrRatio })}
                </Typography>
              )}
            </Paper>

            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="caption" color="secondary.main" sx={{ fontWeight: 600 }}>
                {t.detail.gachaSrRate}
              </Typography>
              <Typography variant="h5" color="secondary.main" sx={{ mt: 0.5 , fontWeight: 700, fontFamily: 'monospace' }}>
                {probs.sr}%
              </Typography>
              {upSrRatio !== undefined && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 , display: 'block' }}>
                  {formatMessage(t.detail.gachaUpRatio, { ratio: upSrRatio })}
                </Typography>
              )}
            </Paper>

            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="caption" color="info.main" sx={{ fontWeight: 600 }}>
                {t.detail.gachaRRate}
              </Typography>
              <Typography variant="h5" color="info.main" sx={{ mt: 0.5 , fontWeight: 700, fontFamily: 'monospace' }}>
                {probs.r}%
              </Typography>
            </Paper>
          </Box>
        </Box>
      )}
    </Stack>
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
    <Stack spacing={3}>
      {groups.map((group) => (
        <Box component="section" key={group.key}>
          <Stack direction="row" sx={{ mb: 1.5 , justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              {group.title}
            </Typography>
            <Chip label={group.items.length} size="small" variant="outlined" />
          </Stack>
          <Box
            sx={{
              display: 'grid',
              gap: 1.5,
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
            }}
          >
            {group.items.map((target) => (
              <GachaTargetCard key={target.id} target={target} compact />
            ))}
          </Box>
        </Box>
      ))}
    </Stack>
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
    <Box component="section">
      <Typography variant="subtitle1" sx={{ mb: 1.5 , fontWeight: 600 }}>
        {title}
      </Typography>
      <Stack spacing={1}>
        {items.map((row) => (
          <Paper key={`${row.stage}-${row.count}`} variant="outlined" sx={{ px: 2, py: 1.5 }}>
            <Stack
              direction="row"
              spacing={1.5}
              useFlexGap
             sx={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <Typography variant="body2" sx={{ fontWeight: 600, fontFamily: 'monospace' }}>
                  {formatMessage(countTemplate, { count: row.count })}
                </Typography>
                {row.isKeyStage && <TagPill label={t.detail.gachaKeyStage} tone="accent" />}
              </Stack>
              <RewardStackPills items={row.rewards} />
            </Stack>
          </Paper>
        ))}
      </Stack>
    </Box>
  )
}

export function GachaRewardsTab({ entry }: GachaDetailTabProps) {
  const { t } = useI18n()
  return (
    <Stack spacing={3}>
      {entry.selfChooseTargets && entry.selfChooseTargets.length > 0 && (
        <Box component="section">
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            {t.detail.gachaSelfChooseTitle}
          </Typography>
          {entry.selfChooseThreshold && entry.selfChooseLoop && (
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 , display: 'block' }}>
              {formatMessage(t.detail.gachaSelfChooseHint, {
                threshold: entry.selfChooseThreshold,
                loop: entry.selfChooseLoop,
              })}
            </Typography>
          )}
          <Box
            sx={{
              mt: 1.5,
              display: 'grid',
              gap: 1.5,
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
            }}
          >
            {entry.selfChooseTargets.map((target) => (
              <GachaTargetCard key={target.id} target={target} compact />
            ))}
          </Box>
        </Box>
      )}

      {entry.selfChooseUpTargets && entry.selfChooseUpTargets.length > 0 && (
        <Box component="section">
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            {t.detail.gachaSelfChooseUpTitle}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 , display: 'block' }}>
            {t.detail.gachaSelfChooseUpHint}
          </Typography>
          <Box
            sx={{
              mt: 1.5,
              display: 'grid',
              gap: 1.5,
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
            }}
          >
            {entry.selfChooseUpTargets.map((target) => (
              <GachaTargetCard key={target.id} target={target} compact />
            ))}
          </Box>
        </Box>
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
    </Stack>
  )
}
