import {
  Avatar,
  Box,
  Card,
  CardActionArea,
  CardContent,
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
import { BookOpen, Sparkles } from 'lucide-react'
import { Fragment, useMemo, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { CHARACTERS } from '@/data'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { CharacterEntry, CharacterStatBonus, SoulessenceEntry } from '@/types/wiki'
import { ElementBadge, RarityBadge, TagPill } from './WikiBadges'

interface SoulessenceSectionProps {
  entry: SoulessenceEntry
}

interface RecommendedCharacterMatch {
  character: CharacterEntry
  isPrimary: boolean
}

const RECOMMENDED_CHARS_BY_SE: Map<string, RecommendedCharacterMatch[]> = (() => {
  const map = new Map<string, RecommendedCharacterMatch[]>()
  for (const ch of CHARACTERS) {
    for (const rec of ch.recommendedSoulessences ?? []) {
      const list = map.get(rec.id) ?? []
      list.push({ character: ch, isPrimary: Boolean(rec.isPrimary) })
      map.set(rec.id, list)
    }
  }
  for (const list of map.values()) {
    list.sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary))
  }
  return map
})()

function formatSoulessenceStatValue(bonus: CharacterStatBonus): string {
  if (bonus.isRatio) {
    return `${Number((bonus.value / 100).toFixed(2))}%`
  }
  return bonus.value.toLocaleString()
}

function renderInterpolatedDescription(template: string, params: string[]) {
  const tokens = template.split(/(\{\d+\})/g)
  return tokens.map((token, idx) => {
    const match = token.match(/^\{(\d+)\}$/)
    if (!match) {
      return <Fragment key={idx}>{token}</Fragment>
    }
    const paramIndex = Number(match[1])
    const value = params[paramIndex] ?? token
    return (
      <Box
        key={idx}
        component="span"
        sx={{
          mx: 0.25,
          px: 0.75,
          py: 0.25,
          borderRadius: 1,
          bgcolor: 'action.selected',
          color: 'primary.main',
          fontFamily: 'monospace',
          fontWeight: 700,
          fontSize: '0.85em',
        }}
      >
        {value}
      </Box>
    )
  })
}

export function SoulessenceSkillTab({ entry }: SoulessenceSectionProps) {
  const { locale, localePath, t } = useI18n()
  const skill = entry.skill
  const ranks = skill?.ranks ?? []
  const [selectedIdx, setSelectedIdx] = useState(0)

  const activeRank = ranks[selectedIdx] ?? ranks[0]
  const recommendedCharacters = useMemo(
    () => RECOMMENDED_CHARS_BY_SE.get(entry.id) ?? [],
    [entry.id],
  )

  if (!skill && recommendedCharacters.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t.detail.noExtraData}
      </Typography>
    )
  }

  const descTemplate = skill ? resolveLocalizedText(skill.description, locale) : ''
  const paramCount = activeRank?.params.length ?? 0

  return (
    <Stack spacing={3}>
      {skill && (
        <Stack spacing={2.5} component="section">
          <Paper variant="outlined" sx={{ p: 2.5 }}>
            <Stack
              direction="row"
              spacing={2}
              useFlexGap
             sx={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
              <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                {skill.iconUrl ? (
                  <Avatar
                    variant="rounded"
                    src={skill.iconUrl}
                    alt={resolveLocalizedText(skill.name, locale)}
                    sx={{ width: 44, height: 44, bgcolor: 'action.hover', '& img': { objectFit: 'contain' } }}
                  />
                ) : (
                  <Avatar variant="rounded" sx={{ width: 44, height: 44, bgcolor: 'primary.main' }}>
                    <Sparkles size={20} />
                  </Avatar>
                )}
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    {resolveLocalizedText(skill.name, locale)}
                  </Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <TagPill
                      label={
                        entry.profession
                          ? t.professions[entry.profession]
                          : t.detail.soulessenceProfessionAll
                      }
                      tone={entry.profession ? 'accent' : 'neutral'}
                    />
                  </Box>
                </Box>
              </Stack>

              {ranks.length > 1 && (
                <ToggleButtonGroup
                  size="small"
                  exclusive
                  value={selectedIdx}
                  onChange={(_, next: number | null) => {
                    if (next !== null) setSelectedIdx(next)
                  }}
                >
                  {ranks.map((rk, idx) => (
                    <ToggleButton key={rk.grade} value={idx}>
                      {formatMessage(t.detail.soulessenceRankLabel, { rank: rk.grade })}
                    </ToggleButton>
                  ))}
                </ToggleButtonGroup>
              )}
            </Stack>

            {descTemplate && (
              <Typography variant="body2" sx={{ mt: 2, whiteSpace: 'pre-line', lineHeight: 1.7 }}>
                {renderInterpolatedDescription(descTemplate, activeRank?.params ?? [])}
              </Typography>
            )}
          </Paper>

          {ranks.length > 1 && paramCount > 0 && (
            <Box>
              <Typography variant="overline" color="text.secondary" sx={{ mb: 1 , display: 'block' }}>
                {t.detail.soulessenceAllRanks}
              </Typography>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      {ranks.map((rk) => (
                        <TableCell key={rk.grade} sx={{ fontWeight: 600 }}>
                          {formatMessage(t.detail.soulessenceRankLabel, { rank: rk.grade })}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {Array.from({ length: paramCount }, (_, pIdx) => (
                      <TableRow key={pIdx}>
                        {ranks.map((rk, rIdx) => (
                          <TableCell
                            key={rk.grade}
                            sx={{
                              fontFamily: 'monospace',
                              fontWeight: rIdx === selectedIdx ? 700 : 400,
                              color: rIdx === selectedIdx ? 'primary.main' : 'text.primary',
                              bgcolor: rIdx === selectedIdx ? 'action.selected' : undefined,
                            }}
                          >
                            {rk.params[pIdx] ?? '-'}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}
        </Stack>
      )}

      {recommendedCharacters.length > 0 && (
        <>
          <Divider />
          <Box component="section">
            <Typography variant="subtitle1" sx={{ mb: 1.5 , fontWeight: 700 }}>
              {t.detail.recommendedCharacters}
            </Typography>
            <Box
              sx={{
                display: 'grid',
                gap: 1.5,
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
              }}
            >
              {recommendedCharacters.map(({ character, isPrimary }) => {
                const charName = resolveLocalizedText(character.name, locale)
                return (
                  <Card key={character.id} variant="outlined">
                    <CardActionArea component={RouterLink} to={localePath(`characters/${character.slug}`)}>
                      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                        <Stack direction="row" spacing={1.5} sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                          <Stack direction="row" spacing={1.5} sx={{ minWidth: 0 , alignItems: 'center' }}>
                            {character.iconUrl && (
                              <Avatar
                                variant="rounded"
                                src={character.iconUrl}
                                alt={charName}
                                sx={{ width: 44, height: 44, '& img': { objectPosition: 'top' } }}
                              />
                            )}
                            <Box sx={{ minWidth: 0 }}>
                              <Typography variant="subtitle2" noWrap sx={{ fontWeight: 600 }}>
                                {charName}
                              </Typography>
                              <Stack direction="row" spacing={0.5} useFlexGap sx={{ mt: 0.5 , alignItems: 'center', flexWrap: 'wrap' }}>
                                {character.rarity !== undefined && (
                                  <RarityBadge rarity={character.rarity} />
                                )}
                                {character.elements?.map((el) => (
                                  <ElementBadge key={el} element={el} />
                                ))}
                              </Stack>
                            </Box>
                          </Stack>
                          {isPrimary && (
                            <TagPill label={t.detail.primaryRecommendation} tone="accent" />
                          )}
                        </Stack>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                )
              })}
            </Box>
          </Box>
        </>
      )}
    </Stack>
  )
}

export function SoulessenceStatsTab({ entry }: SoulessenceSectionProps) {
  const { locale, t } = useI18n()
  const stats = entry.stats ?? []
  const ascensions = entry.ascensions ?? []
  const [selectedIdx, setSelectedIdx] = useState(Math.max(0, stats.length - 1))

  if (stats.length === 0 && ascensions.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t.detail.noExtraData}
      </Typography>
    )
  }

  const activePoint = stats[selectedIdx] ?? stats[0]
  const attrColumns = stats[0]?.bonuses ?? []

  return (
    <Stack spacing={3}>
      {stats.length > 0 && activePoint && (
        <Stack spacing={2} component="section">
          <Stack
            direction="row"
            spacing={1.5}
            useFlexGap
           sx={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              {t.detail.soulessenceStatLevel}
            </Typography>
            <ToggleButtonGroup
              size="small"
              exclusive
              value={selectedIdx}
              onChange={(_, next: number | null) => {
                if (next !== null) setSelectedIdx(next)
              }}
              sx={{ flexWrap: 'wrap' }}
            >
              {stats.map((pt, idx) => (
                <ToggleButton key={pt.level} value={idx} sx={{ fontFamily: 'monospace' }}>
                  Lv.{pt.level}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Stack>

          <Box
            sx={{
              display: 'grid',
              gap: 1.5,
              gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' },
            }}
          >
            {activePoint.bonuses.map((bonus) => (
              <Paper key={bonus.attrId} variant="outlined" sx={{ p: 1.75 }}>
                <Typography variant="caption" color="text.secondary">
                  {resolveLocalizedText(bonus.name, locale)}
                  {bonus.isRatio ? ' %' : ''}
                </Typography>
                <Typography variant="h6" sx={{ mt: 0.5 , fontWeight: 700, fontFamily: 'monospace' }}>
                  {formatSoulessenceStatValue(bonus)}
                </Typography>
              </Paper>
            ))}
          </Box>

          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>{t.detail.level}</TableCell>
                  {attrColumns.map((col) => (
                    <TableCell key={col.attrId} sx={{ fontWeight: 600 }}>
                      {resolveLocalizedText(col.name, locale)}
                      {col.isRatio ? ' (%)' : ''}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {stats.map((pt, idx) => (
                  <TableRow key={pt.level} selected={idx === selectedIdx}>
                    <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                      Lv.{pt.level}
                    </TableCell>
                    {pt.bonuses.map((bonus) => (
                      <TableCell key={bonus.attrId} sx={{ fontFamily: 'monospace' }}>
                        {formatSoulessenceStatValue(bonus)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Stack>
      )}

      {ascensions.length > 0 && (
        <>
          <Divider />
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
                    <TableCell sx={{ fontWeight: 600 }}>{t.detail.cost}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {ascensions.map((asc) => (
                    <TableRow key={asc.rank}>
                      <TableCell sx={{ fontWeight: 600 }}>
                        {formatMessage(t.detail.ascensionRank, { rank: asc.rank })}
                      </TableCell>
                      <TableCell sx={{ fontFamily: 'monospace' }}>Lv.{asc.levelLimit}</TableCell>
                      <TableCell sx={{ fontFamily: 'monospace' }}>
                        {asc.coinCost ? asc.coinCost.toLocaleString() : '—'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </>
      )}
    </Stack>
  )
}

export function SoulessenceReadingTab({ entry }: SoulessenceSectionProps) {
  const { locale, t } = useI18n()
  const summary = resolveLocalizedText(entry.summary, locale)
  const reading = entry.reading

  if (!summary && !reading) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t.detail.noExtraData}
      </Typography>
    )
  }

  return (
    <Stack spacing={2.5}>
      {summary && (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography variant="body2" sx={{ whiteSpace: 'pre-line', lineHeight: 1.7 }}>
            {summary}
          </Typography>
        </Paper>
      )}

      {reading && (
        <Paper component="article" variant="outlined" sx={{ p: 2.5 }}>
          <Stack direction="row" spacing={1} color="primary.main" sx={{ alignItems: 'center' }}>
            <BookOpen size={18} />
            <Typography variant="subtitle1" color="text.primary" sx={{ fontWeight: 700 }}>
              {reading.title
                ? resolveLocalizedText(reading.title, locale)
                : resolveLocalizedText(entry.name, locale)}
            </Typography>
          </Stack>
          {reading.intro && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                mt: 1.5,
                pl: 1.5,
                borderLeft: 2,
                borderColor: 'primary.main',
                fontStyle: 'italic',
              }}
            >
              {resolveLocalizedText(reading.intro, locale)}
            </Typography>
          )}
          <Typography variant="body2" sx={{ mt: 2, whiteSpace: 'pre-line', lineHeight: 1.8 }}>
            {resolveLocalizedText(reading.text, locale)}
          </Typography>
        </Paper>
      )}
    </Stack>
  )
}
