import {
  Avatar,
  Box,
  Breadcrumbs,
  Button,
  Chip,
  Divider,
  Link,
  Paper,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import { ArrowLeft, Layers } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { DUNGEONS_LIST, EQUIPMENT_LIST, GACHA_LIST, ITEMS_LIST, KIBO_LIST } from '@/data'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type {
  AnyWikiEntry,
  DungeonDrop,
  DungeonEntry,
  EquipmentEntry,
  GachaEntry,
  ItemEntry,
  ItemStack,
  KiboEntry,
  WikiModuleKey,
} from '@/types/wiki'
import {
  CharacterBuildsTab,
  CharacterOutfitsTab,
  CharacterProfileBondTab,
  CharacterProgressionTab,
  CharacterSkillsTab,
} from './CharacterDetailSections'
import { GachaOverviewTab, GachaPoolTab, GachaRewardsTab } from './GachaDetailSections'
import { ModuleIcon } from './ModuleIcon'
import {
  SoulessenceReadingTab,
  SoulessenceSkillTab,
  SoulessenceStatsTab,
} from './SoulessenceDetailSections'
import { ElementBadge, RarityBadge, TagPill } from './WikiBadges'

const KIBO_BY_ID = new Map(KIBO_LIST.map((item) => [item.id, item]))
const ITEM_BY_ID = new Map(ITEMS_LIST.map((item) => [item.id, item]))
const EQUIPMENT_BY_ID = new Map(EQUIPMENT_LIST.map((eq) => [eq.id, eq]))

interface ReverseDropSource {
  dungeon: DungeonEntry
  stageCodes: string[]
}

const DROP_SOURCES_BY_REF: Map<string, ReverseDropSource[]> = (() => {
  const map = new Map<string, Map<string, ReverseDropSource>>()
  for (const dungeon of DUNGEONS_LIST) {
    for (const stage of dungeon.stages) {
      const stageLabel =
        stage.code ?? (stage.difficulty ? `Lv.${stage.recommendedLevel ?? stage.difficulty}` : '')
      for (const drop of stage.drops) {
        if (drop.refId === 'currency-10') continue
        let byDungeon = map.get(drop.refId)
        if (!byDungeon) {
          byDungeon = new Map()
          map.set(drop.refId, byDungeon)
        }
        let rec = byDungeon.get(dungeon.id)
        if (!rec) {
          rec = { dungeon, stageCodes: [] }
          byDungeon.set(dungeon.id, rec)
        }
        if (stageLabel && !rec.stageCodes.includes(stageLabel)) {
          rec.stageCodes.push(stageLabel)
        }
      }
    }
  }
  const result = new Map<string, ReverseDropSource[]>()
  for (const [refId, byDungeon] of map.entries()) {
    result.set(refId, [...byDungeon.values()])
  }
  return result
})()

const GACHA_SOURCES_BY_TARGET: Map<string, GachaEntry[]> = (() => {
  const map = new Map<string, GachaEntry[]>()
  for (const gacha of GACHA_LIST) {
    for (const target of gacha.featuredTargets) {
      let list = map.get(target.id)
      if (!list) {
        list = []
        map.set(target.id, list)
      }
      if (!list.some((item) => item.id === gacha.id)) {
        list.push(gacha)
      }
    }
  }
  for (const list of map.values()) {
    list.sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || (a.gameId ?? 0) - (b.gameId ?? 0))
  }
  return map
})()

interface DetailPageShellProps {
  module: WikiModuleKey
  entry?: AnyWikiEntry
  slug?: string
  tab?: string
}

interface InfoboxRow {
  label: string
  value: ReactNode
}

interface DetailTabSection {
  key: string
  label: string
  content: ReactNode
}

function ItemStackList({ items }: { items: ItemStack[] }) {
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

function KiboEvolutionSection({ entry }: { entry: KiboEntry }) {
  const { locale, t, localePath } = useI18n()
  const evo = entry.evolution
  const fromKibo = evo?.fromId ? KIBO_BY_ID.get(evo.fromId) : undefined
  const nextKibos = (evo?.nextIds ?? [])
    .map((id) => ({ id, kibo: KIBO_BY_ID.get(id) }))
    .filter((item) => item.id)
  const starsoulItem = entry.starsoulItemId ? ITEM_BY_ID.get(entry.starsoulItemId) : undefined

  return (
    <Stack spacing={2}>
      {entry.howToGet && (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
            {t.detail.howToGet}
          </Typography>
          <Typography variant="body2" sx={{ mt: 0.75 }}>
            {resolveLocalizedText(entry.howToGet, locale)}
          </Typography>
        </Paper>
      )}

      {evo && (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Box
            sx={{
              display: 'grid',
              gap: 1.5,
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
            }}
          >
            {evo.groupName && (
              <Box>
                <Typography variant="caption" color="text.secondary">
                  {t.detail.evolutionFamily}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {resolveLocalizedText(evo.groupName, locale)}
                </Typography>
              </Box>
            )}
            {evo.levelNeed !== undefined && (
              <Box>
                <Typography variant="caption" color="text.secondary">
                  {t.detail.evolutionLevel}
                </Typography>
                <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                  Lv.{evo.levelNeed}
                </Typography>
              </Box>
            )}
            {evo.fromId && (
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5 , display: 'block' }}>
                  {t.detail.evolvesFrom}
                </Typography>
                {fromKibo ? (
                  <Chip
                    component={RouterLink}
                    to={localePath(`kibo/${fromKibo.slug}`)}
                    clickable
                    size="small"
                    color="primary"
                    variant="outlined"
                    label={resolveLocalizedText(fromKibo.name, locale)}
                  />
                ) : (
                  <Typography variant="caption" color="text.secondary">
                    {evo.fromId}
                  </Typography>
                )}
              </Box>
            )}
            {nextKibos.length > 0 && (
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5 , display: 'block' }}>
                  {t.detail.evolvesTo}
                </Typography>
                <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: 'wrap' }}>
                  {nextKibos.map(({ id, kibo }) =>
                    kibo ? (
                      <Chip
                        key={id}
                        component={RouterLink}
                        to={localePath(`kibo/${kibo.slug}`)}
                        clickable
                        size="small"
                        color="primary"
                        variant="outlined"
                        label={resolveLocalizedText(kibo.name, locale)}
                      />
                    ) : (
                      <Typography key={id} variant="caption" color="text.secondary">
                        {id}
                      </Typography>
                    ),
                  )}
                </Stack>
              </Box>
            )}
          </Box>

          {evo.items && evo.items.length > 0 && (
            <>
              <Divider sx={{ my: 1.5 }} />
              <Typography variant="caption" color="text.secondary" sx={{ mb: 1 , display: 'block' }}>
                {t.detail.evolutionItems}
              </Typography>
              <ItemStackList items={evo.items} />
            </>
          )}
        </Paper>
      )}

      {(starsoulItem ||
        entry.innateDnaIds?.length ||
        entry.specialDnaIds?.length ||
        entry.recommendedDnaIds?.length) && (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography variant="caption" color="text.secondary" sx={{ mb: 1.5 , fontWeight: 600, display: 'block' }}>
            {t.detail.dnaSummary}
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gap: 1.5,
              gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' },
            }}
          >
            {starsoulItem && (
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  {t.detail.starsoulItem}
                </Typography>
                <Link
                  component={RouterLink}
                  to={localePath(`items/${starsoulItem.slug}`)}
                  variant="body2"
                  underline="hover"
                 sx={{ fontWeight: 600 }}>
                  {resolveLocalizedText(starsoulItem.name, locale)}
                </Link>
              </Box>
            )}
            {entry.innateDnaIds && entry.innateDnaIds.length > 0 && (
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  {t.detail.innateDna}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {formatMessage(t.detail.dnaCount, { count: entry.innateDnaIds.length })}
                </Typography>
              </Box>
            )}
            {entry.specialDnaIds && entry.specialDnaIds.length > 0 && (
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  {t.detail.specialDna}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {formatMessage(t.detail.dnaCount, { count: entry.specialDnaIds.length })}
                </Typography>
              </Box>
            )}
            {entry.recommendedDnaIds && entry.recommendedDnaIds.length > 0 && (
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  {t.detail.recommendedDna}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {formatMessage(t.detail.dnaCount, { count: entry.recommendedDnaIds.length })}
                </Typography>
              </Box>
            )}
          </Box>
        </Paper>
      )}
    </Stack>
  )
}

function KiboHomesteadSection({ entry }: { entry: KiboEntry }) {
  const { t } = useI18n()
  const hs = entry.homestead
  if (!hs) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t.detail.noExtraData}
      </Typography>
    )
  }

  return (
    <Stack spacing={2}>
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Box
          sx={{
            display: 'grid',
            gap: 1.5,
            gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' },
          }}
        >
          {hs.size && (
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                {t.detail.homesteadSize}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {t.homesteadSizes[hs.size]}
              </Typography>
            </Box>
          )}
          {hs.satiety !== undefined && (
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                {t.detail.satiety}
              </Typography>
              <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                {hs.satiety}
              </Typography>
            </Box>
          )}
          {hs.moveSpeed !== undefined && (
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                {t.detail.moveSpeed}
              </Typography>
              <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                {hs.moveSpeed}
              </Typography>
            </Box>
          )}
          {hs.farmExp !== undefined && (
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                {t.detail.farmExp}
              </Typography>
              <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                {hs.farmExp}
              </Typography>
            </Box>
          )}
        </Box>
      </Paper>

      {hs.laborDetails && hs.laborDetails.length > 0 && (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>{t.detail.homesteadRoles}</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{t.detail.laborScore}</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{t.detail.laborUpper}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {hs.laborDetails.map((detail) => (
                <TableRow key={detail.role}>
                  <TableCell>
                    <TagPill label={t.homesteadRoles[detail.role]} tone="accent" />
                  </TableCell>
                  <TableCell sx={{ fontFamily: 'monospace' }}>
                    {detail.scoreRange[0]} – {detail.scoreRange[1]}
                  </TableCell>
                  <TableCell sx={{ fontFamily: 'monospace' }}>
                    {detail.upperRange ? `${detail.upperRange[0]} – ${detail.upperRange[1]}` : '—'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Stack>
  )
}

function EquipmentProgressionSection({ entry }: { entry: EquipmentEntry }) {
  const { locale, t } = useI18n()
  const levels = entry.upgradeLevels ?? []

  return (
    <Stack spacing={2}>
      {entry.obtainWay && (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
            {t.detail.obtainWay}
          </Typography>
          <Typography variant="body2" sx={{ mt: 0.75 }}>
            {resolveLocalizedText(entry.obtainWay, locale)}
          </Typography>
        </Paper>
      )}

      {levels.length > 0 ? (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>{t.detail.level}</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{t.detail.substats}</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{t.detail.smeltPoint}</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{t.detail.cost}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {levels.map((lvl) => (
                <TableRow key={lvl.level}>
                  <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600 }}>+{lvl.level}</TableCell>
                  <TableCell sx={{ fontFamily: 'monospace' }}>{lvl.entries}</TableCell>
                  <TableCell sx={{ fontFamily: 'monospace' }}>{lvl.smeltPoint}</TableCell>
                  <TableCell>
                    {lvl.cost && lvl.cost.length > 0 ? <ItemStackList items={lvl.cost} /> : '—'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <Typography variant="body2" color="text.secondary">
          {t.detail.noExtraData}
        </Typography>
      )}
      <DropSourcesBlock refId={entry.id} />
    </Stack>
  )
}

function DungeonDropList({ drops }: { drops: DungeonDrop[] }) {
  const { locale, localePath } = useI18n()
  return (
    <Stack direction="row" spacing={0.75} useFlexGap  sx={{ flexWrap: 'wrap' }}>
      {drops.map((drop) => {
        const linked =
          drop.kind === 'item' ? ITEM_BY_ID.get(drop.refId) : EQUIPMENT_BY_ID.get(drop.refId)
        const label = linked ? resolveLocalizedText(linked.name, locale) : drop.refId
        const countLabel =
          drop.minAmount !== undefined && drop.maxAmount !== undefined
            ? `×${drop.minAmount}–${drop.maxAmount}`
            : drop.amount !== undefined
              ? `×${drop.amount.toLocaleString()}`
              : undefined
        const chipLabel = countLabel ? `${label} ${countLabel}` : label
        const avatar = linked?.iconUrl ? <Avatar src={linked.iconUrl} alt={label} /> : undefined
        const color = drop.isMain ? 'primary' : 'default'

        if (!linked) {
          return (
            <Chip
              key={`${drop.kind}:${drop.refId}`}
              size="small"
              variant="outlined"
              color={color}
              avatar={avatar}
              label={chipLabel}
            />
          )
        }
        const target =
          drop.kind === 'item'
            ? localePath(`items/${linked.slug}`)
            : localePath(`equipment/${linked.slug}`)
        return (
          <Chip
            key={`${drop.kind}:${drop.refId}`}
            component={RouterLink}
            to={target}
            clickable
            size="small"
            variant="outlined"
            color={color}
            avatar={avatar}
            label={chipLabel}
          />
        )
      })}
    </Stack>
  )
}

function GachaSourcesBlock({ targetId }: { targetId: string }) {
  const { locale, t, localePath } = useI18n()
  const sources = GACHA_SOURCES_BY_TARGET.get(targetId)
  if (!sources || sources.length === 0) return null

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block' }}>
        {t.detail.gachaSources}
      </Typography>
      <Typography variant="caption" color="text.disabled" sx={{ mt: 0.25 , display: 'block' }}>
        {t.detail.gachaSourcesHint}
      </Typography>
      <Stack direction="row" spacing={1} useFlexGap  sx={{ mt: 1.5 , flexWrap: 'wrap' }}>
        {sources.map((gacha) => {
          const typeLabel = resolveLocalizedText(gacha.typeName, locale)
          const bannerName = resolveLocalizedText(gacha.name, locale)
          const displayLabel =
            typeLabel && typeLabel !== bannerName ? `${typeLabel} · ${bannerName}` : bannerName
          return (
            <Chip
              key={gacha.id}
              component={RouterLink}
              to={localePath(`gacha/${gacha.slug}`)}
              clickable
              variant="outlined"
              color="primary"
              avatar={gacha.iconUrl ? <Avatar src={gacha.iconUrl} alt={bannerName} /> : undefined}
              label={`${displayLabel} · ${t.detail.gachaUpBadge}`}
            />
          )
        })}
      </Stack>
    </Paper>
  )
}

function DropSourcesBlock({ refId }: { refId: string }) {
  const { locale, t, localePath } = useI18n()
  const sources = DROP_SOURCES_BY_REF.get(refId)
  if (!sources || sources.length === 0) return null

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block' }}>
        {t.detail.dropSources}
      </Typography>
      <Typography variant="caption" color="text.disabled" sx={{ mt: 0.25 , display: 'block' }}>
        {t.detail.dropSourcesHint}
      </Typography>
      <Stack direction="row" spacing={1} useFlexGap  sx={{ mt: 1.5 , flexWrap: 'wrap' }}>
        {sources.map(({ dungeon, stageCodes }) => {
          const name = resolveLocalizedText(dungeon.name, locale)
          const codes =
            stageCodes.length > 0
              ? ` (${stageCodes.slice(0, 4).join(' / ')}${stageCodes.length > 4 ? ` +${stageCodes.length - 4}` : ''})`
              : ''
          return (
            <Chip
              key={dungeon.id}
              component={RouterLink}
              to={localePath(`dungeons/${dungeon.slug}`)}
              clickable
              variant="outlined"
              avatar={dungeon.iconUrl ? <Avatar src={dungeon.iconUrl} alt={name} /> : undefined}
              label={`${name} · ${t.dungeonCategories[dungeon.category]}${codes}`}
            />
          )
        })}
      </Stack>
    </Paper>
  )
}

function DungeonStagesSection({ entry }: { entry: DungeonEntry }) {
  const { locale, t } = useI18n()
  if (entry.stages.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t.detail.noExtraData}
      </Typography>
    )
  }

  return (
    <Stack spacing={2}>
      {entry.stages.map((stage) => {
        const stageName = stage.name ? resolveLocalizedText(stage.name, locale) : undefined
        const targetText = stage.target ? resolveLocalizedText(stage.target, locale) : undefined
        const headerLabel = stage.code
          ? stageName
            ? `${stage.code} · ${stageName}`
            : `${resolveLocalizedText(entry.name, locale)} ${stage.code}`
          : (stageName ?? stage.id)

        return (
          <Paper key={stage.id} variant="outlined" sx={{ p: 2 }}>
            <Stack
              direction="row"
              spacing={1.5}
              useFlexGap
             sx={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
              <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  {headerLabel}
                </Typography>
                {stage.isSurprise && <TagPill label={t.detail.surpriseStage} tone="accent" />}
              </Stack>
              <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                {stage.recommendedLevel !== undefined && (
                  <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                    Lv.{stage.recommendedLevel}
                  </Typography>
                )}
                {stage.staminaCost && <ItemStackList items={[stage.staminaCost]} />}
              </Stack>
            </Stack>

            {targetText && (
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1 , display: 'block' }}>
                {t.detail.objective}: {targetText}
              </Typography>
            )}

            {stage.drops.length > 0 && (
              <Box sx={{ mt: 1.5 }}>
                <Typography variant="overline" color="text.secondary" sx={{ display: 'block' }}>
                  {t.detail.clearDrops}
                </Typography>
                <DungeonDropList drops={stage.drops} />
              </Box>
            )}

            {stage.starRewards && stage.starRewards.length > 0 && (
              <>
                <Divider sx={{ my: 1.5 }} />
                <Typography variant="overline" color="text.secondary" sx={{ display: 'block' }}>
                  {t.detail.firstClearStars}
                </Typography>
                <Stack direction="row" spacing={1} useFlexGap sx={{ mt: 0.75 , flexWrap: 'wrap' }}>
                  {stage.starRewards.map((rewards, idx) => (
                    <Paper key={`${stage.id}-star-${idx + 1}`} variant="outlined" sx={{ px: 1.25, py: 0.75 }}>
                      <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                        <Typography variant="caption" color="warning.main" sx={{ fontFamily: 'monospace', fontWeight: 700 }}>
                          {idx + 1}★
                        </Typography>
                        <DungeonDropList drops={rewards} />
                      </Stack>
                    </Paper>
                  ))}
                </Stack>
              </>
            )}
          </Paper>
        )
      })}
    </Stack>
  )
}

function ItemLoreSection({ entry }: { entry: ItemEntry }) {
  const { locale, t } = useI18n()
  const hasDropSources = (DROP_SOURCES_BY_REF.get(entry.id)?.length ?? 0) > 0
  if (!entry.specialDesc && !entry.obtainWay && !hasDropSources) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t.detail.noExtraData}
      </Typography>
    )
  }

  return (
    <Stack spacing={2}>
      {entry.specialDesc && (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
            {t.detail.specialDesc}
          </Typography>
          <Typography variant="body2" sx={{ mt: 0.75, whiteSpace: 'pre-line' }}>
            {resolveLocalizedText(entry.specialDesc, locale)}
          </Typography>
        </Paper>
      )}
      {entry.obtainWay && (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
            {t.detail.obtainWay}
          </Typography>
          <Typography variant="body2" sx={{ mt: 0.75, whiteSpace: 'pre-line' }}>
            {resolveLocalizedText(entry.obtainWay, locale)}
          </Typography>
        </Paper>
      )}
      <DropSourcesBlock refId={entry.id} />
    </Stack>
  )
}

interface DetailPageContentProps {
  module: WikiModuleKey
  entry: AnyWikiEntry
  tab?: string
}

function DetailPageContent({ module, entry, tab }: DetailPageContentProps) {
  const { locale, t, localePath } = useI18n()
  const moduleText = t.modules[module]
  const title = resolveLocalizedText(entry.name, locale)
  const summary = resolveLocalizedText(entry.summary, locale)

  const tabs: DetailTabSection[] = []
  const infoboxRows: InfoboxRow[] = []

  if (entry.gameId !== undefined) {
    infoboxRows.push({
      label: t.detail.gameId,
      value: (
        <Typography variant="caption" sx={{ fontFamily: 'monospace' }}>
          {entry.gameId}
        </Typography>
      ),
    })
  }

  if (entry.module === 'characters') {
    if (entry.rarity !== undefined) {
      infoboxRows.push({ label: t.detail.rarity, value: <RarityBadge rarity={entry.rarity} /> })
    }
    if (entry.elements && entry.elements.length > 0) {
      infoboxRows.push({
        label: t.detail.elements,
        value: (
          <Stack direction="row" spacing={0.5} useFlexGap sx={{ justifyContent: 'flex-end', flexWrap: 'wrap' }}>
            {entry.elements.map((el) => (
              <ElementBadge key={el} element={el} />
            ))}
          </Stack>
        ),
      })
    }
    if (entry.profession) {
      infoboxRows.push({
        label: t.detail.profession,
        value: <TagPill label={t.professions[entry.profession]} tone="accent" />,
      })
    }
    if (entry.weaponType) {
      infoboxRows.push({
        label: t.detail.weaponType,
        value: t.weaponTypes[entry.weaponType],
      })
    }
    if (entry.faction) {
      infoboxRows.push({
        label: t.detail.faction,
        value: resolveLocalizedText(entry.faction, locale),
      })
    }
    if (entry.swapType) {
      infoboxRows.push({
        label: t.detail.swapType,
        value: t.swapTypes[entry.swapType],
      })
    }
    if (entry.gender) {
      infoboxRows.push({
        label: t.detail.gender,
        value: t.genders[entry.gender],
      })
    }
    if (entry.profile?.race) {
      infoboxRows.push({
        label: t.detail.race,
        value: resolveLocalizedText(entry.profile.race, locale),
      })
    }
    if (entry.profile?.birthday) {
      infoboxRows.push({
        label: t.detail.birthday,
        value: resolveLocalizedText(entry.profile.birthday, locale),
      })
    }
    if (entry.companionKiboId) {
      const kibo = KIBO_BY_ID.get(entry.companionKiboId)
      infoboxRows.push({
        label: t.detail.companionKibo,
        value: kibo ? (
          <Link
            component={RouterLink}
            to={localePath(`kibo/${kibo.slug}`)}
            underline="hover"
           sx={{ fontWeight: 600 }}>
            {resolveLocalizedText(kibo.name, locale)}
          </Link>
        ) : (
          entry.companionKiboId
        ),
      })
    }
    tabs.push({
      key: 'skills',
      label: t.detail.skillsTab,
      content: <CharacterSkillsTab entry={entry} />,
    })
    if (
      (entry.grades && entry.grades.length > 0) ||
      (entry.ascensions && entry.ascensions.length > 0) ||
      (entry.talentRanks && entry.talentRanks.length > 0)
    ) {
      tabs.push({
        key: 'progression',
        label: t.detail.resonanceAscensionTab,
        content: <CharacterProgressionTab entry={entry} />,
      })
    }
    if (
      (entry.recommendedEquipment && entry.recommendedEquipment.length > 0) ||
      (entry.recommendedSoulessences && entry.recommendedSoulessences.length > 0) ||
      (entry.recommendedKiboIds && entry.recommendedKiboIds.length > 0)
    ) {
      tabs.push({
        key: 'builds',
        label: t.detail.buildsTab,
        content: <CharacterBuildsTab entry={entry} />,
      })
    }
    if (
      entry.profile ||
      (entry.stories && entry.stories.length > 0) ||
      (entry.plots && entry.plots.length > 0) ||
      (entry.voiceLines && entry.voiceLines.length > 0) ||
      (entry.favorability && entry.favorability.length > 0)
    ) {
      tabs.push({
        key: 'profile-bond',
        label: t.detail.profileBondTab,
        content: <CharacterProfileBondTab entry={entry} />,
      })
    }
    if (entry.outfits && entry.outfits.length > 0) {
      tabs.push({
        key: 'outfits',
        label: t.detail.outfitsTab,
        content: <CharacterOutfitsTab entry={entry} />,
      })
    }
  } else if (entry.module === 'kibo') {
    if (entry.codexNumber !== undefined) {
      infoboxRows.push({
        label: t.detail.codexNumber,
        value: (
          <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
            #{String(entry.codexNumber).padStart(3, '0')}
            {entry.codexSuffix ?? ''}
          </Typography>
        ),
      })
    }
    if (entry.elements && entry.elements.length > 0) {
      infoboxRows.push({
        label: t.detail.elements,
        value: (
          <Stack direction="row" spacing={0.5} useFlexGap sx={{ justifyContent: 'flex-end', flexWrap: 'wrap' }}>
            {entry.elements.map((el) => (
              <ElementBadge key={el} element={el} />
            ))}
          </Stack>
        ),
      })
    }
    if (entry.stage) {
      infoboxRows.push({
        label: t.detail.stage,
        value: <TagPill label={t.kiboStages[entry.stage]} tone="accent" />,
      })
    }
    if (entry.tier !== undefined) {
      infoboxRows.push({ label: t.detail.tier, value: `T${entry.tier}` })
    }
    if (entry.races && entry.races.length > 0) {
      infoboxRows.push({
        label: t.detail.races,
        value: (
          <Stack direction="row" spacing={0.5} useFlexGap sx={{ justifyContent: 'flex-end', flexWrap: 'wrap' }}>
            {entry.races.map((race) => (
              <TagPill key={race} label={t.kiboRaces[race]} />
            ))}
          </Stack>
        ),
      })
    }
    if (entry.tags && entry.tags.length > 0) {
      infoboxRows.push({
        label: t.detail.tags,
        value: (
          <Stack direction="row" spacing={0.5} useFlexGap sx={{ justifyContent: 'flex-end', flexWrap: 'wrap' }}>
            {entry.tags.map((tag) => (
              <TagPill key={tag} label={t.kiboTags[tag]} />
            ))}
          </Stack>
        ),
      })
    }
    if (entry.homesteadRoles && entry.homesteadRoles.length > 0) {
      infoboxRows.push({
        label: t.detail.homesteadRoles,
        value: (
          <Stack direction="row" spacing={0.5} useFlexGap sx={{ justifyContent: 'flex-end', flexWrap: 'wrap' }}>
            {entry.homesteadRoles.map((role) => (
              <TagPill key={role} label={t.homesteadRoles[role]} tone="accent" />
            ))}
          </Stack>
        ),
      })
    }
    if (entry.catchable !== undefined) {
      infoboxRows.push({
        label: t.detail.catchable,
        value: entry.catchable ? t.detail.yes : t.detail.no,
      })
    }
    if (entry.isMutation !== undefined) {
      infoboxRows.push({
        label: t.detail.mutation,
        value: entry.isMutation ? t.detail.yes : t.detail.no,
      })
    }

    tabs.push({
      key: 'evolution',
      label: t.detail.evolutionTab,
      content: <KiboEvolutionSection entry={entry} />,
    })
    if (entry.homestead) {
      tabs.push({
        key: 'homestead',
        label: t.detail.homesteadTab,
        content: <KiboHomesteadSection entry={entry} />,
      })
    }
  } else if (entry.module === 'equipment') {
    if (entry.rarity !== undefined) {
      infoboxRows.push({ label: t.detail.rarity, value: <RarityBadge rarity={entry.rarity} /> })
    }
    if (entry.quality) {
      infoboxRows.push({
        label: t.detail.quality,
        value: t.equipmentQualities[entry.quality],
      })
    }
    if (entry.slot) {
      infoboxRows.push({
        label: t.detail.slot,
        value: <TagPill label={t.equipmentSlots[entry.slot]} tone="accent" />,
      })
    }
    if (entry.element) {
      infoboxRows.push({
        label: t.detail.elements,
        value: <ElementBadge element={entry.element} />,
      })
    }
    if (entry.setName) {
      infoboxRows.push({
        label: t.detail.set,
        value: resolveLocalizedText(entry.setName, locale),
      })
    }
    if (entry.maxLevel !== undefined) {
      infoboxRows.push({
        label: t.detail.maxLevel,
        value: <Typography variant="caption" sx={{ fontFamily: 'monospace' }}>+{entry.maxLevel}</Typography>,
      })
    }
    if (entry.smeltPoint !== undefined) {
      infoboxRows.push({
        label: t.detail.smeltPoint,
        value: <Typography variant="caption" sx={{ fontFamily: 'monospace' }}>{entry.smeltPoint}</Typography>,
      })
    }
    tabs.push({
      key: 'progression',
      label: t.detail.progressionTab,
      content: <EquipmentProgressionSection entry={entry} />,
    })
  } else if (entry.module === 'items') {
    if (entry.rarity !== undefined) {
      infoboxRows.push({ label: t.detail.rarity, value: <RarityBadge rarity={entry.rarity} /> })
    }
    if (entry.category) {
      infoboxRows.push({
        label: t.detail.category,
        value: <TagPill label={t.itemCategories[entry.category]} tone="accent" />,
      })
    }
    if (entry.sourceTable) {
      infoboxRows.push({
        label: t.detail.sourceTable,
        value: t.itemSourceTables[entry.sourceTable],
      })
    }
    if (entry.grade !== undefined) {
      infoboxRows.push({ label: t.detail.grade, value: entry.grade })
    }
    if (entry.stackNum !== undefined) {
      infoboxRows.push({
        label: t.detail.stackNum,
        value: (
          <Typography variant="caption" sx={{ fontFamily: 'monospace' }}>
            {entry.stackNum.toLocaleString()}
          </Typography>
        ),
      })
    }
    if (entry.maxNum !== undefined) {
      infoboxRows.push({
        label: t.detail.maxNum,
        value: (
          <Typography variant="caption" sx={{ fontFamily: 'monospace' }}>
            {entry.maxNum.toLocaleString()}
          </Typography>
        ),
      })
    }
    tabs.push({
      key: 'lore',
      label: t.detail.loreTab,
      content: <ItemLoreSection entry={entry} />,
    })
  } else if (entry.module === 'soulessences') {
    if (entry.rarity !== undefined) {
      infoboxRows.push({ label: t.detail.rarity, value: <RarityBadge rarity={entry.rarity} /> })
    }
    infoboxRows.push({
      label: t.detail.soulessenceProfessionRestriction,
      value: (
        <TagPill
          label={
            entry.profession
              ? t.professions[entry.profession]
              : t.detail.soulessenceProfessionAll
          }
          tone={entry.profession ? 'accent' : 'neutral'}
        />
      ),
    })
    const maxAscLevel = entry.ascensions?.[entry.ascensions.length - 1]?.levelLimit
    if (maxAscLevel !== undefined) {
      infoboxRows.push({
        label: t.detail.maxLevel,
        value: <Typography variant="caption" sx={{ fontFamily: 'monospace' }}>Lv.{maxAscLevel}</Typography>,
      })
    }
    if (entry.obtainWay) {
      infoboxRows.push({
        label: t.detail.obtainWay,
        value: resolveLocalizedText(entry.obtainWay, locale),
      })
    }
    if (entry.fodderExp !== undefined) {
      infoboxRows.push({
        label: t.detail.soulessenceFodderExp,
        value: (
          <Typography variant="caption" sx={{ fontFamily: 'monospace' }}>
            {entry.fodderExp.toLocaleString()}
          </Typography>
        ),
      })
    }
    if (entry.decomposed && entry.decomposed.length > 0) {
      infoboxRows.push({
        label: t.detail.soulessenceDecomposed,
        value: (
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <ItemStackList items={entry.decomposed} />
          </Box>
        ),
      })
    }
    if (entry.inHandbook !== undefined) {
      infoboxRows.push({
        label: t.detail.soulessenceHandbook,
        value: entry.inHandbook ? t.detail.yes : t.detail.no,
      })
    }
    tabs.push({
      key: 'skill',
      label: t.detail.soulessenceSkillTab,
      content: <SoulessenceSkillTab entry={entry} />,
    })
    tabs.push({
      key: 'stats',
      label: t.detail.soulessenceStatsTab,
      content: <SoulessenceStatsTab entry={entry} />,
    })
    if (entry.reading) {
      tabs.push({
        key: 'reading',
        label: t.detail.soulessenceReadingTab,
        content: <SoulessenceReadingTab entry={entry} />,
      })
    }
  } else if (entry.module === 'dungeons') {
    infoboxRows.push({
      label: t.detail.dungeonCategory,
      value: <TagPill label={t.dungeonCategories[entry.category]} tone="accent" />,
    })
    if (entry.minLevel !== undefined) {
      const levelText =
        entry.maxLevel !== undefined && entry.maxLevel !== entry.minLevel
          ? `Lv.${entry.minLevel}–${entry.maxLevel}`
          : `Lv.${entry.minLevel}`
      infoboxRows.push({
        label: t.detail.levelRange,
        value: <Typography variant="caption" sx={{ fontFamily: 'monospace' }}>{levelText}</Typography>,
      })
    }
    if (entry.staminaCost) {
      infoboxRows.push({
        label: t.detail.staminaCost,
        value: (
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <ItemStackList items={[entry.staminaCost]} />
          </Box>
        ),
      })
    }
    infoboxRows.push({
      label: t.detail.stageCount,
      value: formatMessage(t.detail.stageCountUnit, { count: entry.stages.length }),
    })
    tabs.push({
      key: 'stages',
      label: t.detail.stagesTab,
      content: <DungeonStagesSection entry={entry} />,
    })
  } else if (entry.module === 'gacha') {
    infoboxRows.push({
      label: t.detail.gachaCategory,
      value: <TagPill label={t.gachaCategories[entry.category]} tone="accent" />,
    })
    if (entry.costItemId) {
      infoboxRows.push({
        label: t.detail.gachaCostItem,
        value: (
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <ItemStackList items={[{ itemId: entry.costItemId, amount: 1 }]} />
          </Box>
        ),
      })
    }
    if (entry.pullLimit !== undefined) {
      infoboxRows.push({
        label: t.detail.gachaPullLimit,
        value: formatMessage(t.detail.gachaPullLimitValue, { count: entry.pullLimit }),
      })
    }
    if (entry.onlyTenPull) {
      infoboxRows.push({
        label: t.detail.gachaOnlyTenPull,
        value: t.detail.yes,
      })
    }
    if (entry.tenPullDiscount !== undefined) {
      infoboxRows.push({
        label: t.detail.gachaTenPullDiscount,
        value: formatMessage(t.detail.gachaTenPullDiscountValue, {
          discount: entry.tenPullDiscount,
        }),
      })
    }
    if (entry.specialRule === 'FIRST_FREE') {
      infoboxRows.push({
        label: t.detail.gachaFirstFree,
        value: t.detail.yes,
      })
    }

    tabs.push({
      key: 'pool',
      label: t.detail.gachaPoolTab,
      content: <GachaPoolTab entry={entry} />,
    })

    const hasRewardsTab = Boolean(
      (entry.selfChooseTargets && entry.selfChooseTargets.length > 0) ||
        (entry.selfChooseUpTargets && entry.selfChooseUpTargets.length > 0) ||
        (entry.stepRewards && entry.stepRewards.length > 0) ||
        (entry.upRewards && entry.upRewards.length > 0),
    )
    if (hasRewardsTab) {
      tabs.push({
        key: 'rewards',
        label: t.detail.gachaRewardsTab,
        content: <GachaRewardsTab entry={entry} />,
      })
    }
  }

  const [portraitIdx, setPortraitIdx] = useState(0)
  const characterPortraits = entry.module === 'characters' ? (entry.portraits ?? []) : []
  const activePortraitUrl = characterPortraits[portraitIdx]?.iconUrl ?? entry.iconUrl
  const isCharacter = entry.module === 'characters'
  const isSoulessence = entry.module === 'soulessences'
  const isGacha = entry.module === 'gacha'

  const overviewContent = (
    <Stack spacing={3}>
      {(isSoulessence || isGacha) && entry.coverUrl && (
        <Box
          sx={{
            overflow: 'hidden',
            borderRadius: 2,
            border: 1,
            borderColor: 'divider',
            bgcolor: 'grey.900',
          }}
        >
          <Box
            component="img"
            src={entry.coverUrl}
            alt={title}
            sx={{
              display: 'block',
              width: '100%',
              maxHeight: 420,
              objectFit: 'cover',
              objectPosition: 'top',
            }}
          />
        </Box>
      )}

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} sx={{ alignItems: 'flex-start' }}>
        {activePortraitUrl && (
          <Stack spacing={1.25} sx={{ flexShrink: 0, mx: { xs: 'auto', md: 0 } , alignItems: 'center' }}>
            <Box
              sx={{
                width: isCharacter || isSoulessence ? 176 : 128,
                height: isCharacter || isSoulessence ? 176 : 128,
                overflow: 'hidden',
                borderRadius: 2,
                border: 1,
                borderColor: 'divider',
                bgcolor: 'action.hover',
                p: isCharacter || isSoulessence ? 0 : 1.5,
              }}
            >
              <Box
                component="img"
                src={activePortraitUrl}
                alt={title}
                sx={{
                  width: '100%',
                  height: '100%',
                  display: 'block',
                  objectFit: isCharacter || isSoulessence ? 'cover' : 'contain',
                  objectPosition: isCharacter ? 'top' : 'center',
                }}
              />
            </Box>
            {characterPortraits.length > 1 && (
              <ToggleButtonGroup
                size="small"
                exclusive
                value={portraitIdx}
                onChange={(_, next: number | null) => {
                  if (next !== null) setPortraitIdx(next)
                }}
              >
                {characterPortraits.map((portrait, idx) => (
                  <ToggleButton key={portrait.clothingId} value={idx}>
                    #{idx + 1}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            )}
          </Stack>
        )}

        <Stack spacing={2.5} sx={{ minWidth: 0, flex: 1, width: '100%' }}>
          {summary && (
            <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-line', lineHeight: 1.7 }}>
              {summary}
            </Typography>
          )}
          {infoboxRows.length > 0 && (
            <Box>
              <Typography variant="overline" color="text.secondary" sx={{ display: 'block' }}>
                {t.detail.infoboxTitle}
              </Typography>
              <Box
                component="dl"
                sx={{
                  m: 0,
                  mt: 0.5,
                  display: 'grid',
                  columnGap: 4,
                  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
                }}
              >
                {infoboxRows.map((row) => (
                  <Stack
                    key={row.label}
                    direction="row"
                    spacing={1.5}
                    sx={{ py: 1, borderBottom: 1, borderColor: 'divider' , justifyContent: 'space-between', alignItems: 'center' }}
                  >
                    <Typography component="dt" variant="caption" color="text.secondary" sx={{ flexShrink: 0 }}>
                      {row.label}
                    </Typography>
                    <Box component="dd" sx={{ m: 0, textAlign: 'right', fontSize: '0.8125rem', fontWeight: 500 }}>
                      {row.value}
                    </Box>
                  </Stack>
                ))}
              </Box>
            </Box>
          )}
        </Stack>
      </Stack>

      {(isCharacter || isSoulessence) && <GachaSourcesBlock targetId={entry.id} />}

      {entry.module === 'gacha' && (
        <>
          <Divider />
          <GachaOverviewTab entry={entry} />
        </>
      )}

      {'sections' in entry && entry.sections && entry.sections.length > 0 && (
        <>
          <Divider />
          <Stack spacing={2.5}>
            {entry.sections.map((section) => (
              <Box component="section" key={section.id}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  {resolveLocalizedText(section.heading, locale)}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1, whiteSpace: 'pre-line', lineHeight: 1.7 }}>
                  {resolveLocalizedText(section.body, locale)}
                </Typography>
              </Box>
            ))}
          </Stack>
        </>
      )}
    </Stack>
  )

  const allTabs: DetailTabSection[] = [
    {
      key: 'overview',
      label: t.detail.overviewTab,
      content: overviewContent,
    },
    ...tabs,
  ]

  const currentTab = (tab ? allTabs.find((item) => item.key === tab) : undefined) ?? allTabs[0]

  return (
    <Stack spacing={3}>
      <Breadcrumbs aria-label="Breadcrumb">
        <Link component={RouterLink} to={localePath()} underline="hover" color="inherit" variant="body2">
          {t.nav.home}
        </Link>
        <Link component={RouterLink} to={localePath(module)} underline="hover" color="inherit" variant="body2">
          {moduleText.title}
        </Link>
        <Typography variant="body2" color="text.primary">
          {title}
        </Typography>
      </Breadcrumbs>

      <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
        <Box sx={{ p: 3, pb: 2 }}>
          <Stack direction="row" spacing={2} sx={{ alignItems: 'flex-start' }}>
            {entry.iconUrl ? (
              <Box
                sx={{
                  width: 64,
                  height: 64,
                  flexShrink: 0,
                  overflow: 'hidden',
                  borderRadius: 1.5,
                  border: 1,
                  borderColor: 'divider',
                  bgcolor: 'action.hover',
                  p: isCharacter || isSoulessence ? 0 : 0.75,
                }}
              >
                <Box
                  component="img"
                  src={entry.iconUrl}
                  alt={title}
                  sx={{
                    width: '100%',
                    height: '100%',
                    display: 'block',
                    objectFit: isCharacter || isSoulessence ? 'cover' : 'contain',
                    objectPosition: isCharacter ? 'top' : 'center',
                  }}
                />
              </Box>
            ) : (
              <Avatar variant="rounded" sx={{ width: 48, height: 48, bgcolor: 'primary.main' }}>
                <ModuleIcon module={module} size={24} />
              </Avatar>
            )}

            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                <Typography variant="caption" color="primary.main" sx={{ fontWeight: 600 }}>
                  {moduleText.category}
                </Typography>
                {'rarity' in entry && entry.rarity !== undefined && (
                  <RarityBadge rarity={entry.rarity} />
                )}
                {'elements' in entry &&
                  entry.elements?.map((el) => <ElementBadge key={el} element={el} />)}
              </Stack>
              <Typography variant="h4" sx={{ mt: 0.5 , fontWeight: 700 }}>
                {title}
              </Typography>
            </Box>
          </Stack>
        </Box>

        <Divider />

        <Tabs
          value={currentTab.key}
          variant="scrollable"
          scrollButtons="auto"
          aria-label="Entry sections"
          sx={{ px: 2 }}
        >
          {allTabs.map((tabItem) => {
            const to =
              tabItem.key === 'overview'
                ? localePath(`${module}/${entry.slug}`)
                : localePath(`${module}/${entry.slug}/${tabItem.key}`)
            return (
              <Tab
                key={tabItem.key}
                value={tabItem.key}
                label={tabItem.label}
                component={RouterLink}
                to={to}
              />
            )
          })}
        </Tabs>
      </Paper>

      <Paper variant="outlined" sx={{ p: 3 }}>
        {currentTab.content}
      </Paper>
    </Stack>
  )
}

export function DetailPageShell({ module, entry, slug, tab }: DetailPageShellProps) {
  const { t, localePath } = useI18n()

  if (!entry) {
    return (
      <Paper variant="outlined" sx={{ px: 3, py: 8, textAlign: 'center' }}>
        <Stack spacing={2} sx={{ alignItems: 'center' }}>
          <Avatar sx={{ width: 56, height: 56 }}>
            <Layers size={28} />
          </Avatar>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            {t.detail.notFoundTitle}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 440 }}>
            {t.detail.notFoundDescription}
            {slug ? ` (${slug})` : ''}
          </Typography>
          <Button
            component={RouterLink}
            to={localePath(module)}
            variant="contained"
            startIcon={<ArrowLeft size={16} />}
          >
            {t.detail.backToList}
          </Button>
        </Stack>
      </Paper>
    )
  }

  return <DetailPageContent key={entry.id} module={module} entry={entry} tab={tab} />
}
