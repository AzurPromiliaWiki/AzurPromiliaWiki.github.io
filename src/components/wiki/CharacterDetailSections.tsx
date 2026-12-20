import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Avatar,
  Box,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Divider,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import { ChevronDown, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { EQUIPMENT_LIST, ITEMS_LIST, KIBO_LIST, SOULESSENCES_LIST } from '@/data'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { CharacterEntry, CharacterStatBonus, ItemStack } from '@/types/wiki'
import { ModuleIcon } from './ModuleIcon'
import { ElementBadge, RarityBadge, TagPill } from './WikiBadges'

const KIBO_BY_ID = new Map(KIBO_LIST.map((item) => [item.id, item]))
const SOULESSENCE_BY_ID = new Map(SOULESSENCES_LIST.map((se) => [se.id, se]))
const ITEM_BY_ID = new Map(ITEMS_LIST.map((item) => [item.id, item]))
const EQUIPMENT_BY_ID = new Map(EQUIPMENT_LIST.map((eq) => [eq.id, eq]))

function stripUnityRichText(text: string): string {
  return text
    .replace(/<img\b[^>]*\/?>/gi, '')
    .replace(/<\/?(?:color|link|size|b|i)(?:=[^>]*)?>/gi, '')
    .trim()
}

function formatStatValue(bonus: CharacterStatBonus): string {
  if (bonus.isRatio) {
    return `+${Number((bonus.value / 100).toFixed(2))}%`
  }
  return `+${bonus.value.toLocaleString()}`
}

interface StatBonusPillsProps {
  bonuses: CharacterStatBonus[]
}

function StatBonusPills({ bonuses }: StatBonusPillsProps) {
  const { locale } = useI18n()
  return (
    <Stack direction="row" spacing={0.75} useFlexGap  sx={{ flexWrap: 'wrap' }}>
      {bonuses.map((bonus) => (
        <Chip
          key={`${bonus.attrId}-${bonus.value}`}
          size="small"
          color="primary"
          variant="outlined"
          label={`${resolveLocalizedText(bonus.name, locale)} ${formatStatValue(bonus)}`}
        />
      ))}
    </Stack>
  )
}

interface CompactItemStacksProps {
  items: ItemStack[]
}

function CompactItemStacks({ items }: CompactItemStacksProps) {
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

interface CharacterSectionProps {
  entry: CharacterEntry
}

export function CharacterSkillsTab({ entry }: CharacterSectionProps) {
  const { locale, t } = useI18n()
  const skills = entry.skills ?? []
  if (skills.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t.detail.noExtraData}
      </Typography>
    )
  }

  const skillRoleMap = t.skillRoles as Record<string, string>

  return (
    <Stack spacing={2}>
      {skills.map((skill) => {
        const roleLabel = skillRoleMap[skill.role] ?? skill.role
        const description = skill.description
          ? stripUnityRichText(resolveLocalizedText(skill.description, locale))
          : ''
        const levelsWithData = (skill.levels ?? []).filter(
          (lv) =>
            (lv.values && lv.values.length > 0) ||
            lv.goldCost ||
            (lv.items && lv.items.length > 0),
        )

        return (
          <Paper key={skill.id} variant="outlined" sx={{ p: 2 }}>
            <Stack
              direction="row"
              spacing={1.5}
              useFlexGap
             sx={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
              <Stack direction="row" spacing={1.25} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                {skill.iconUrl && (
                  <Avatar
                    variant="rounded"
                    src={skill.iconUrl}
                    alt={resolveLocalizedText(skill.name, locale)}
                    sx={{ width: 40, height: 40, bgcolor: 'grey.900', p: 0.5, '& img': { objectFit: 'contain' } }}
                  />
                )}
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  {resolveLocalizedText(skill.name, locale)}
                </Typography>
                <TagPill label={roleLabel} tone="accent" />
                {skill.element && <ElementBadge element={skill.element} />}
              </Stack>

              <Stack direction="row" spacing={1.5} useFlexGap sx={{ flexWrap: 'wrap' }}>
                {skill.cooldownMs !== undefined && skill.cooldownMs > 0 && (
                  <Typography variant="caption" color="text.secondary">
                    {t.detail.cooldown}:{' '}
                    {formatMessage(t.detail.secondsUnit, {
                      value: Number((skill.cooldownMs / 1000).toFixed(1)),
                    })}
                  </Typography>
                )}
                {skill.spCost !== undefined && skill.spCost > 0 && (
                  <Typography variant="caption" color="text.secondary">
                    {t.detail.spCost}: {skill.spCost}
                  </Typography>
                )}
                {skill.maxLevel !== undefined && (
                  <Typography variant="caption" color="text.secondary">
                    {t.detail.maxSkillLevel}: Lv.{skill.maxLevel}
                  </Typography>
                )}
              </Stack>
            </Stack>

            {description && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5, whiteSpace: 'pre-line' }}>
                {description}
              </Typography>
            )}

            {levelsWithData.length > 0 && (
              <Accordion variant="outlined" disableGutters sx={{ mt: 1.5, '&:before': { display: 'none' } }}>
                <AccordionSummary expandIcon={<ChevronDown size={16} />}>
                  <Typography variant="caption" sx={{ fontWeight: 600 }}>
                    {t.detail.skillScaling} (Lv.1–{levelsWithData[levelsWithData.length - 1]?.level})
                  </Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ p: 0 }}>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 600 }}>{t.detail.level}</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>{t.detail.skillScaling}</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>{t.detail.cost}</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {levelsWithData.map((lv) => (
                          <TableRow key={lv.level}>
                            <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600, whiteSpace: 'nowrap' }}>
                              Lv.{lv.level}
                            </TableCell>
                            <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                              {lv.values && lv.values.length > 0 ? lv.values.join(' / ') : '—'}
                            </TableCell>
                            <TableCell>
                              <CompactItemStacks
                                items={[
                                  ...(lv.goldCost !== undefined && lv.goldCost > 0
                                    ? [{ itemId: 'currency-2', amount: lv.goldCost }]
                                    : []),
                                  ...(lv.items ?? []),
                                ]}
                              />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </AccordionDetails>
              </Accordion>
            )}
          </Paper>
        )
      })}
    </Stack>
  )
}

export function CharacterProgressionTab({ entry }: CharacterSectionProps) {
  const { locale, localePath, t } = useI18n()
  const grades = entry.grades ?? []
  const ascensions = entry.ascensions ?? []
  const talentRanks = entry.talentRanks ?? []

  if (grades.length === 0 && ascensions.length === 0 && talentRanks.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t.detail.noExtraData}
      </Typography>
    )
  }

  return (
    <Stack spacing={3}>
      {talentRanks.length > 0 && (
        <Box component="section">
          <Typography variant="subtitle1" sx={{ mb: 1.5 , fontWeight: 700 }}>
            {t.detail.talentRankTitle}
          </Typography>
          <Stack spacing={2}>
            {talentRanks.map((tr) => (
              <Paper key={tr.rank} variant="outlined" sx={{ p: 2 }}>
                <Stack spacing={1.25} sx={{ pb: 1.5 }}>
                  <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                    <TagPill
                      label={formatMessage(t.detail.talentRankTier, { rank: tr.rank })}
                      tone="accent"
                    />
                    {tr.levelLimit > 1 && (
                      <TagPill
                        label={formatMessage(t.detail.requiredLevel, { level: tr.levelLimit })}
                      />
                    )}
                    {tr.statBonuses && tr.statBonuses.length > 0 && (
                      <StatBonusPills bonuses={tr.statBonuses} />
                    )}
                  </Stack>
                  {tr.breakthroughCosts && tr.breakthroughCosts.length > 0 && (
                    <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        {t.detail.talentBreakthroughCost}:
                      </Typography>
                      <CompactItemStacks items={tr.breakthroughCosts} />
                    </Stack>
                  )}
                </Stack>

                <Divider />

                <Box
                  sx={{
                    mt: 1.5,
                    display: 'grid',
                    gap: 1.25,
                    gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
                  }}
                >
                  {tr.nodes.map((node, idx) => {
                    const runeItem = ITEM_BY_ID.get(node.runeItemId)
                    const runeLabel = runeItem
                      ? resolveLocalizedText(runeItem.name, locale)
                      : node.runeItemId
                    return (
                      <Paper key={`${tr.rank}-${node.runeId}-${idx}`} variant="outlined" sx={{ p: 1.5 }}>
                        <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                          {runeItem ? (
                            <Chip
                              component={RouterLink}
                              to={localePath(`items/${runeItem.slug}`)}
                              clickable
                              size="small"
                              variant="outlined"
                              avatar={runeItem.iconUrl ? <Avatar src={runeItem.iconUrl} alt={runeLabel} /> : undefined}
                              label={runeLabel}
                            />
                          ) : (
                            <Typography variant="caption" sx={{ fontWeight: 600 }}>
                              {runeLabel}
                            </Typography>
                          )}
                          {node.skillLevelBonus !== undefined && (
                            <TagPill
                              label={formatMessage(t.detail.skillLevelBonus, {
                                bonus: node.skillLevelBonus,
                              })}
                              tone="accent"
                            />
                          )}
                        </Stack>
                        {node.statBonuses && node.statBonuses.length > 0 && (
                          <Box sx={{ mt: 1 }}>
                            <StatBonusPills bonuses={node.statBonuses} />
                          </Box>
                        )}
                        {((node.particleCosts && node.particleCosts.length > 0) ||
                          (node.coinCost !== undefined && node.coinCost > 0)) && (
                          <Box sx={{ mt: 1 }}>
                            <CompactItemStacks
                              items={[
                                ...(node.particleCosts ?? []),
                                ...(node.coinCost !== undefined && node.coinCost > 0
                                  ? [{ itemId: 'currency-2', amount: node.coinCost }]
                                  : []),
                              ]}
                            />
                          </Box>
                        )}
                      </Paper>
                    )
                  })}
                </Box>
              </Paper>
            ))}
          </Stack>
        </Box>
      )}

      {grades.length > 0 && (
        <Box component="section">
          <Typography variant="subtitle1" sx={{ mb: 1.5 , fontWeight: 700 }}>
            {t.detail.resonanceTitle}
          </Typography>
          <Stack spacing={1.5}>
            {grades.map((grade) => {
              const desc = stripUnityRichText(resolveLocalizedText(grade.description, locale))
              return (
                <Paper key={grade.grade} variant="outlined" sx={{ p: 2 }}>
                  <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                    <TagPill
                      label={formatMessage(t.detail.resonanceTier, { tier: grade.grade })}
                      tone="accent"
                    />
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      {resolveLocalizedText(grade.title, locale)}
                    </Typography>
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1, whiteSpace: 'pre-line' }}>
                    {desc}
                  </Typography>
                  {grade.statBonuses && grade.statBonuses.length > 0 && (
                    <Box sx={{ mt: 1.25 }}>
                      <StatBonusPills bonuses={grade.statBonuses} />
                    </Box>
                  )}
                  {grade.quoteBody && (
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      component="blockquote"
                      sx={{
                        m: 0,
                        mt: 1.25,
                        pl: 1.5,
                        borderLeft: 2,
                        borderColor: 'primary.main',
                        fontStyle: 'italic',
                        display: 'block',
                      }}
                    >
                      {resolveLocalizedText(grade.quoteBody, locale)}
                    </Typography>
                  )}
                </Paper>
              )
            })}
          </Stack>
        </Box>
      )}

      {ascensions.length > 0 && (
        <Box component="section">
          <Typography variant="subtitle1" sx={{ mb: 1.5 , fontWeight: 700 }}>
            {t.detail.ascensionTitle}
          </Typography>
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>{t.detail.ascensionTitle}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{t.detail.levelCap}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{t.detail.statBonuses}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{t.detail.cost}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {ascensions.map((asc) => (
                  <TableRow key={asc.rank}>
                    <TableCell sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {formatMessage(t.detail.ascensionRank, { rank: asc.rank })}
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
                      Lv.{asc.levelLimit}
                    </TableCell>
                    <TableCell>
                      {asc.statBonuses && asc.statBonuses.length > 0 ? (
                        <StatBonusPills bonuses={asc.statBonuses} />
                      ) : (
                        '—'
                      )}
                    </TableCell>
                    <TableCell>
                      {(asc.coinCost !== undefined && asc.coinCost > 0) ||
                      (asc.items && asc.items.length > 0) ? (
                        <CompactItemStacks
                          items={[
                            ...(asc.coinCost !== undefined && asc.coinCost > 0
                              ? [{ itemId: 'currency-2', amount: asc.coinCost }]
                              : []),
                            ...(asc.items ?? []),
                          ]}
                        />
                      ) : (
                        '—'
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}
    </Stack>
  )
}

export function CharacterBuildsTab({ entry }: CharacterSectionProps) {
  const { locale, localePath, t } = useI18n()
  const builds = entry.recommendedEquipment ?? []
  const soulessences = entry.recommendedSoulessences ?? []
  const kiboIds = entry.recommendedKiboIds ?? []

  if (builds.length === 0 && soulessences.length === 0 && kiboIds.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t.detail.noExtraData}
      </Typography>
    )
  }

  return (
    <Stack spacing={3}>
      {builds.length > 0 && (
        <Stack spacing={2} component="section">
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            {t.detail.recommendedEquipmentTab}
          </Typography>
          {builds.map((build) => (
            <Paper key={build.caseId} variant="outlined" sx={{ p: 2 }}>
              <Stack
                direction="row"
                spacing={1}
                useFlexGap
                sx={{ mb: 1.5 , justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}
              >
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  {resolveLocalizedText(build.name, locale)}
                </Typography>
                <TagPill
                  label={formatMessage(t.detail.recommendedStarSenseLevel, {
                    level: build.recommendedLevel,
                  })}
                  tone="accent"
                />
              </Stack>
              <Box
                sx={{
                  display: 'grid',
                  gap: 1.25,
                  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
                }}
              >
                {build.equipmentIds.map((eqId) => {
                  const eq = EQUIPMENT_BY_ID.get(eqId)
                  if (!eq) {
                    return (
                      <Paper key={eqId} variant="outlined" sx={{ p: 1.5 }}>
                        <Typography variant="caption" color="text.secondary">
                          {eqId}
                        </Typography>
                      </Paper>
                    )
                  }

                  const eqName = resolveLocalizedText(eq.name, locale)
                  return (
                    <Card key={eqId} variant="outlined">
                      <CardActionArea component={RouterLink} to={localePath(`equipment/${eq.slug}`)}>
                        <CardContent sx={{ p: 1.25, '&:last-child': { pb: 1.25 } }}>
                          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                            <Avatar
                              variant="rounded"
                              src={eq.iconUrl}
                              alt={eqName}
                              sx={{ width: 44, height: 44, bgcolor: 'action.hover', '& img': { objectFit: 'contain' } }}
                            >
                              <ModuleIcon module="equipment" size={20} />
                            </Avatar>
                            <Box sx={{ minWidth: 0, flex: 1 }}>
                              <Typography variant="subtitle2" noWrap sx={{ fontWeight: 600 }}>
                                {eqName}
                              </Typography>
                              <Stack direction="row" spacing={0.5} useFlexGap sx={{ mt: 0.5 , flexWrap: 'wrap' }}>
                                {eq.slot && <TagPill label={t.equipmentSlots[eq.slot]} />}
                                {eq.rarity !== undefined && <RarityBadge rarity={eq.rarity} />}
                              </Stack>
                              {eq.setName && (
                                <Typography variant="caption" color="text.secondary" noWrap  sx={{ mt: 0.5 , display: 'block' }}>
                                  {resolveLocalizedText(eq.setName, locale)}
                                </Typography>
                              )}
                            </Box>
                          </Stack>
                        </CardContent>
                      </CardActionArea>
                    </Card>
                  )
                })}
              </Box>
            </Paper>
          ))}
        </Stack>
      )}

      {soulessences.length > 0 && (
        <Box component="section">
          <Typography variant="subtitle1" sx={{ mb: 1.5 , fontWeight: 700 }}>
            {t.detail.recommendedSoulessences}
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gap: 1.25,
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
            }}
          >
            {soulessences.map((se) => {
              const linked = SOULESSENCE_BY_ID.get(se.id)
              const iconUrl = linked?.iconUrl ?? se.iconUrl
              const label = resolveLocalizedText(linked?.name ?? se.name, locale)
              const inner = (
                <CardContent sx={{ p: 1.25, '&:last-child': { pb: 1.25 } }}>
                  <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                    <Stack direction="row" spacing={1.25} sx={{ minWidth: 0 , alignItems: 'center' }}>
                      <Avatar variant="rounded" src={iconUrl} alt={label} sx={{ width: 36, height: 36 }}>
                        <Sparkles size={16} />
                      </Avatar>
                      <Typography variant="subtitle2" noWrap sx={{ fontWeight: 600 }}>
                        {label}
                      </Typography>
                    </Stack>
                    <Stack direction="row" spacing={0.5} sx={{ flexShrink: 0 }}>
                      {se.isPrimary && <TagPill label={t.detail.primaryRecommendation} tone="accent" />}
                      {se.rarity !== undefined && <RarityBadge rarity={se.rarity} />}
                    </Stack>
                  </Stack>
                </CardContent>
              )
              return (
                <Card key={se.id} variant="outlined">
                  {linked ? (
                    <CardActionArea component={RouterLink} to={localePath(`soulessences/${linked.slug}`)}>
                      {inner}
                    </CardActionArea>
                  ) : (
                    inner
                  )}
                </Card>
              )
            })}
          </Box>
        </Box>
      )}

      {kiboIds.length > 0 && (
        <Box component="section">
          <Typography variant="subtitle1" sx={{ mb: 1.5 , fontWeight: 700 }}>
            {t.detail.recommendedKibo}
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gap: 1.25,
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
            }}
          >
            {kiboIds.map((kiboId) => {
              const kibo = KIBO_BY_ID.get(kiboId)
              if (!kibo) {
                return (
                  <Paper key={kiboId} variant="outlined" sx={{ p: 1.5 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                      {kiboId}
                    </Typography>
                  </Paper>
                )
              }
              const kiboName = resolveLocalizedText(kibo.name, locale)
              const codexLabel =
                kibo.codexNumber !== undefined
                  ? `#${String(kibo.codexNumber).padStart(3, '0')}${kibo.codexSuffix ?? ''}`
                  : undefined
              return (
                <Card key={kiboId} variant="outlined">
                  <CardActionArea component={RouterLink} to={localePath(`kibo/${kibo.slug}`)}>
                    <CardContent sx={{ p: 1.25, '&:last-child': { pb: 1.25 } }}>
                      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                        <Avatar
                          variant="rounded"
                          src={kibo.iconUrl}
                          alt={kiboName}
                          sx={{ width: 44, height: 44, bgcolor: 'action.hover', '& img': { objectFit: 'contain' } }}
                        >
                          <ModuleIcon module="kibo" size={20} />
                        </Avatar>
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
                            {codexLabel && (
                              <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                                {codexLabel}
                              </Typography>
                            )}
                            <Typography variant="subtitle2" noWrap sx={{ fontWeight: 600 }}>
                              {kiboName}
                            </Typography>
                          </Stack>
                          {kibo.elements && kibo.elements.length > 0 && (
                            <Stack direction="row" spacing={0.5} sx={{ mt: 0.5 }}>
                              {kibo.elements.map((el) => (
                                <ElementBadge key={el} element={el} />
                              ))}
                            </Stack>
                          )}
                        </Box>
                      </Stack>
                    </CardContent>
                  </CardActionArea>
                </Card>
              )
            })}
          </Box>
        </Box>
      )}
    </Stack>
  )
}

export function CharacterProfileBondTab({ entry }: CharacterSectionProps) {
  const { locale, localePath, t } = useI18n()
  const profile = entry.profile
  const stories = entry.stories ?? []
  const plots = entry.plots ?? []
  const voiceLines = entry.voiceLines ?? []
  const favorability = entry.favorability ?? []
  const favoriteGiftIds = entry.favoriteGiftIds ?? []

  if (
    !profile &&
    stories.length === 0 &&
    plots.length === 0 &&
    voiceLines.length === 0 &&
    favorability.length === 0
  ) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t.detail.noExtraData}
      </Typography>
    )
  }

  return (
    <Stack spacing={3}>
      {profile && (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Box
            sx={{
              display: 'grid',
              gap: 1.5,
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
            }}
          >
            {profile.birthday && (
              <Box>
                <Typography variant="caption" color="text.secondary">
                  {t.detail.birthday}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {resolveLocalizedText(profile.birthday, locale)}
                </Typography>
              </Box>
            )}
            {profile.race && (
              <Box>
                <Typography variant="caption" color="text.secondary">
                  {t.detail.race}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {resolveLocalizedText(profile.race, locale)}
                </Typography>
              </Box>
            )}
            {profile.cv && (
              <Box sx={{ gridColumn: { sm: '1 / -1' } }}>
                <Typography variant="caption" color="text.secondary" sx={{ mb: 0.75 , display: 'block' }}>
                  {t.detail.voiceActors}
                </Typography>
                <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: 'wrap' }}>
                  {profile.cv.zh && <TagPill label={`CN: ${profile.cv.zh}`} />}
                  {profile.cv.ja && <TagPill label={`JP: ${profile.cv.ja}`} />}
                  {profile.cv.en && <TagPill label={`EN: ${profile.cv.en}`} />}
                  {profile.cv.kr && <TagPill label={`KR: ${profile.cv.kr}`} />}
                </Stack>
              </Box>
            )}
          </Box>
          {profile.introduction && (
            <>
              <Divider sx={{ my: 1.5 }} />
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block' }}>
                {t.detail.characterIntro}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, whiteSpace: 'pre-line' }}>
                {resolveLocalizedText(profile.introduction, locale)}
              </Typography>
            </>
          )}
        </Paper>
      )}

      {favoriteGiftIds.length > 0 && (
        <Box component="section">
          <Typography variant="subtitle1" sx={{ mb: 1.25 , fontWeight: 700 }}>
            {t.detail.favoriteGifts}
          </Typography>
          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
            {favoriteGiftIds.map((giftId) => {
              const gift = ITEM_BY_ID.get(giftId)
              if (!gift) return null
              const giftName = resolveLocalizedText(gift.name, locale)
              return (
                <Chip
                  key={giftId}
                  component={RouterLink}
                  to={localePath(`items/${gift.slug}`)}
                  clickable
                  variant="outlined"
                  avatar={gift.iconUrl ? <Avatar src={gift.iconUrl} alt={giftName} /> : undefined}
                  label={giftName}
                />
              )
            })}
          </Stack>
        </Box>
      )}

      {favorability.length > 0 && (
        <Box component="section">
          <Typography variant="subtitle1" sx={{ mb: 1.25 , fontWeight: 700 }}>
            {t.detail.favorabilityTitle}
          </Typography>
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>{t.detail.level}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{t.detail.statBonuses}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{t.detail.rewards}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {favorability.map((fav) => (
                  <TableRow key={fav.level}>
                    <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {formatMessage(t.detail.favorabilityLevel, { level: fav.level })}
                    </TableCell>
                    <TableCell>
                      <Stack spacing={0.5}>
                        {fav.statBonuses && fav.statBonuses.length > 0 && (
                          <StatBonusPills bonuses={fav.statBonuses} />
                        )}
                        {fav.info && (
                          <Typography variant="caption" color="text.secondary">
                            {resolveLocalizedText(fav.info, locale)}
                          </Typography>
                        )}
                      </Stack>
                    </TableCell>
                    <TableCell>
                      {fav.rewards && fav.rewards.length > 0 ? (
                        <CompactItemStacks items={fav.rewards} />
                      ) : (
                        '—'
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {plots.length > 0 && (
        <Box component="section">
          <Typography variant="subtitle1" sx={{ mb: 1.25 , fontWeight: 700 }}>
            {t.detail.plotsTitle}
          </Typography>
          <Stack spacing={1.25}>
            {plots.map((plot) => (
              <Paper key={plot.id} variant="outlined" sx={{ p: 2 }}>
                <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                  {plot.code && <TagPill label={plot.code} tone="accent" />}
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    {resolveLocalizedText(plot.title, locale)}
                  </Typography>
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1, whiteSpace: 'pre-line' }}>
                  {resolveLocalizedText(plot.text, locale)}
                </Typography>
              </Paper>
            ))}
          </Stack>
        </Box>
      )}

      {stories.length > 0 && (
        <Box component="section">
          <Typography variant="subtitle1" sx={{ mb: 1.25 , fontWeight: 700 }}>
            {t.detail.storiesTitle}
          </Typography>
          <Stack spacing={1}>
            {stories.map((story) => (
              <Accordion key={story.id} variant="outlined" disableGutters sx={{ '&:before': { display: 'none' } }}>
                <AccordionSummary expandIcon={<ChevronDown size={18} />}>
                  <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                      {resolveLocalizedText(story.title, locale)}
                    </Typography>
                    {story.unlockCondition && (
                      <TagPill label={resolveLocalizedText(story.unlockCondition, locale)} />
                    )}
                  </Stack>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-line' }}>
                    {resolveLocalizedText(story.text, locale)}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </Stack>
        </Box>
      )}

      {voiceLines.length > 0 && (
        <Box component="section">
          <Typography variant="subtitle1" sx={{ mb: 1.25 , fontWeight: 700 }}>
            {t.detail.voiceLinesTitle}
          </Typography>
          <Stack spacing={1}>
            {voiceLines.map((voice) => (
              <Paper key={voice.id} variant="outlined" sx={{ p: 2 }}>
                <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    {resolveLocalizedText(voice.title, locale)}
                  </Typography>
                  {voice.unlockCondition && (
                    <TagPill label={resolveLocalizedText(voice.unlockCondition, locale)} />
                  )}
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, whiteSpace: 'pre-line' }}>
                  {resolveLocalizedText(voice.text, locale)}
                </Typography>
              </Paper>
            ))}
          </Stack>
        </Box>
      )}
    </Stack>
  )
}

export function CharacterOutfitsTab({ entry }: CharacterSectionProps) {
  const { locale, t } = useI18n()
  const outfits = entry.outfits ?? []
  const [selectedIdx, setSelectedIdx] = useState(0)

  if (outfits.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t.detail.noExtraData}
      </Typography>
    )
  }

  const active = outfits[selectedIdx] ?? outfits[0]
  const activeName = active.name ? resolveLocalizedText(active.name, locale) : t.detail.defaultOutfit
  const activeSplash = active.splashUrl ?? entry.splashUrl ?? active.iconUrl

  return (
    <Stack spacing={2}>
      {outfits.length > 1 && (
        <ToggleButtonGroup
          size="small"
          exclusive
          value={selectedIdx}
          onChange={(_, next: number | null) => {
            if (next !== null) setSelectedIdx(next)
          }}
          sx={{ flexWrap: 'wrap' }}
        >
          {outfits.map((outfit, idx) => (
            <ToggleButton key={outfit.clothingId} value={idx}>
              {outfit.name ? resolveLocalizedText(outfit.name, locale) : t.detail.defaultOutfit}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      )}

      <Card variant="outlined">
        {activeSplash && (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 2, bgcolor: 'action.hover' }}>
            <Box
              component="img"
              src={activeSplash}
              alt={activeName}
              loading="lazy"
              sx={{ maxHeight: 440, maxWidth: '100%', objectFit: 'contain' }}
            />
          </Box>
        )}
        <CardContent>
          <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              {activeName}
            </Typography>
            {active.rarity !== undefined && <RarityBadge rarity={active.rarity} />}
          </Stack>
          {active.description && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1, whiteSpace: 'pre-line' }}>
              {resolveLocalizedText(active.description, locale)}
            </Typography>
          )}
          {active.gachaQuote && (
            <Paper variant="outlined" sx={{ mt: 2, p: 1.5 }}>
              <Typography variant="caption" color="primary.main" sx={{ fontWeight: 600, display: 'block' }}>
                {t.detail.gachaQuote}
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5, fontStyle: 'italic' }}>
                “{resolveLocalizedText(active.gachaQuote, locale)}”
              </Typography>
            </Paper>
          )}
        </CardContent>
      </Card>
    </Stack>
  )
}
