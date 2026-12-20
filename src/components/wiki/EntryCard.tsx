import {
  Avatar,
  Box,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  ListItemButton,
  Stack,
  Typography,
} from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { CHARACTERS, EQUIPMENT_LIST, ITEMS_LIST, SOULESSENCES_LIST } from '@/data'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { AnyWikiEntry } from '@/types/wiki'
import { ElementBadge, RarityBadge, TagPill } from './WikiBadges'

const ITEM_BY_ID = new Map(ITEMS_LIST.map((item) => [item.id, item]))
const EQUIPMENT_BY_ID = new Map(EQUIPMENT_LIST.map((eq) => [eq.id, eq]))
const CHARACTER_BY_ID = new Map(CHARACTERS.map((char) => [char.id, char]))
const SOULESSENCE_BY_ID = new Map(SOULESSENCES_LIST.map((se) => [se.id, se]))

interface EntryCardProps {
  entry: AnyWikiEntry
  viewMode: 'grid' | 'list'
}

export function EntryCard({ entry, viewMode }: EntryCardProps) {
  const { locale, t, localePath } = useI18n()
  const title = resolveLocalizedText(entry.name, locale)
  const summary = resolveLocalizedText(entry.summary, locale)
  const to = localePath(`${entry.module}/${entry.slug}`)
  const isCharacter = entry.module === 'characters'
  const isSoulessence = entry.module === 'soulessences'
  const isGacha = entry.module === 'gacha'

  const previewText = (() => {
    if (entry.module === 'soulessences' && entry.skill) {
      const desc = resolveLocalizedText(entry.skill.description, locale)
      if (desc) {
        const params = entry.skill.ranks[0]?.params ?? []
        return desc.replace(/\{(\d+)\}/g, (match, idxStr: string) => params[Number(idxStr)] ?? match)
      }
    }
    return summary
  })()

  const renderThumbnail = (size: number) => {
    if (!entry.iconUrl) return null
    return (
      <Box
        sx={{
          width: size,
          height: size,
          flexShrink: 0,
          overflow: 'hidden',
          borderRadius: 1.5,
          border: 1,
          borderColor: 'divider',
          bgcolor: 'action.hover',
          p: isCharacter || isSoulessence || isGacha ? 0 : 0.75,
        }}
      >
        <Box
          component="img"
          src={entry.iconUrl}
          alt={title}
          loading="lazy"
          sx={{
            width: '100%',
            height: '100%',
            display: 'block',
            objectFit: isCharacter || isSoulessence || isGacha ? 'cover' : 'contain',
            objectPosition: isCharacter ? 'top' : 'center',
          }}
        />
      </Box>
    )
  }

  const renderBadges = () => {
    if (entry.module === 'characters') {
      return (
        <Stack direction="row" spacing={0.75} useFlexGap  sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
          {entry.rarity !== undefined && <RarityBadge rarity={entry.rarity} />}
          {entry.elements?.map((el) => <ElementBadge key={el} element={el} />)}
          {entry.profession && <TagPill label={t.professions[entry.profession]} tone="accent" />}
          {entry.weaponType && <TagPill label={t.weaponTypes[entry.weaponType]} />}
          {entry.faction && <TagPill label={resolveLocalizedText(entry.faction, locale)} />}
        </Stack>
      )
    }

    if (entry.module === 'kibo') {
      return (
        <Stack direction="row" spacing={0.75} useFlexGap  sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
          {entry.codexNumber !== undefined && (
            <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
              #{String(entry.codexNumber).padStart(3, '0')}
              {entry.codexSuffix ?? ''}
            </Typography>
          )}
          {entry.elements?.map((el) => <ElementBadge key={el} element={el} />)}
          {entry.stage && <TagPill label={t.kiboStages[entry.stage]} tone="accent" />}
          {entry.tier !== undefined && <TagPill label={`T${entry.tier}`} />}
          {entry.homesteadRoles?.slice(0, 2).map((role) => (
            <TagPill key={role} label={t.homesteadRoles[role]} />
          ))}
        </Stack>
      )
    }

    if (entry.module === 'soulessences') {
      const maxStatPoint = entry.stats?.[entry.stats.length - 1]
      const uniqueSubstat = maxStatPoint?.bonuses.find(
        (b) => b.attrId !== 1 && b.attrId !== 3 && b.attrId !== 5,
      )
      return (
        <Stack direction="row" spacing={0.75} useFlexGap  sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
          {entry.rarity !== undefined && <RarityBadge rarity={entry.rarity} />}
          <TagPill
            label={
              entry.profession
                ? t.professions[entry.profession]
                : t.detail.soulessenceProfessionAll
            }
            tone={entry.profession ? 'accent' : 'neutral'}
          />
          {uniqueSubstat && (
            <TagPill
              label={`${resolveLocalizedText(uniqueSubstat.name, locale)} ${
                uniqueSubstat.isRatio
                  ? `${Number((uniqueSubstat.value / 100).toFixed(2))}%`
                  : uniqueSubstat.value.toLocaleString()
              }`}
            />
          )}
        </Stack>
      )
    }

    if (entry.module === 'equipment') {
      return (
        <Stack direction="row" spacing={0.75} useFlexGap  sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
          {entry.rarity !== undefined && <RarityBadge rarity={entry.rarity} />}
          {entry.slot && <TagPill label={t.equipmentSlots[entry.slot]} tone="accent" />}
          {entry.quality && <TagPill label={t.equipmentQualities[entry.quality]} />}
          {entry.setName && <TagPill label={resolveLocalizedText(entry.setName, locale)} />}
        </Stack>
      )
    }

    if (entry.module === 'items') {
      return (
        <Stack direction="row" spacing={0.75} useFlexGap  sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
          {entry.rarity !== undefined && <RarityBadge rarity={entry.rarity} />}
          {entry.category && <TagPill label={t.itemCategories[entry.category]} tone="accent" />}
          {entry.sourceTable === 'currency' && <TagPill label={t.itemSourceTables.currency} />}
        </Stack>
      )
    }

    if (entry.module === 'dungeons') {
      const levelText =
        entry.minLevel !== undefined
          ? entry.maxLevel !== undefined && entry.maxLevel !== entry.minLevel
            ? `Lv.${entry.minLevel}–${entry.maxLevel}`
            : `Lv.${entry.minLevel}`
          : undefined
      return (
        <Stack direction="row" spacing={0.75} useFlexGap  sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
          <TagPill label={t.dungeonCategories[entry.category]} tone="accent" />
          {levelText && <TagPill label={levelText} />}
          <TagPill
            label={formatMessage(t.detail.stageCountUnit, { count: entry.stages.length })}
          />
        </Stack>
      )
    }

    if (entry.module === 'gacha') {
      const mainPity = entry.guarantees.find((g) => g.count >= 30)?.count
      return (
        <Stack direction="row" spacing={0.75} useFlexGap  sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
          <TagPill label={t.gachaCategories[entry.category]} tone="accent" />
          {mainPity !== undefined && (
            <TagPill label={formatMessage(t.detail.gachaPityCount, { count: mainPity })} />
          )}
          {entry.pullLimit !== undefined && (
            <TagPill
              label={formatMessage(t.detail.gachaPullLimitValue, { count: entry.pullLimit })}
            />
          )}
        </Stack>
      )
    }

    return null
  }

  const renderDungeonDropPreview = () => {
    if (entry.module !== 'dungeons' || !entry.featuredDrops || entry.featuredDrops.length === 0) {
      return null
    }
    const maxShown = viewMode === 'list' ? 4 : 3
    const shown = entry.featuredDrops.slice(0, maxShown)
    const extra = entry.featuredDrops.length - shown.length
    return (
      <Stack direction="row" spacing={0.75} useFlexGap  sx={{ mt: 1.25 , flexWrap: 'wrap', alignItems: 'center' }}>
        {shown.map((drop) => {
          const linked =
            drop.kind === 'item' ? ITEM_BY_ID.get(drop.refId) : EQUIPMENT_BY_ID.get(drop.refId)
          const label = linked ? resolveLocalizedText(linked.name, locale) : drop.refId
          return (
            <Chip
              key={`${drop.kind}:${drop.refId}`}
              size="small"
              variant="outlined"
              avatar={linked?.iconUrl ? <Avatar src={linked.iconUrl} alt={label} /> : undefined}
              label={label}
              sx={{ maxWidth: 160 }}
            />
          )
        })}
        {extra > 0 && (
          <Typography variant="caption" color="text.secondary">
            +{extra}
          </Typography>
        )}
      </Stack>
    )
  }

  const renderGachaFeaturedPreview = () => {
    if (entry.module !== 'gacha' || entry.featuredTargets.length === 0) {
      return null
    }
    const maxShown = viewMode === 'list' ? 4 : 3
    const shown = entry.featuredTargets.slice(0, maxShown)
    const extra = entry.featuredTargets.length - shown.length
    return (
      <Stack direction="row" spacing={0.75} useFlexGap  sx={{ mt: 1.25 , flexWrap: 'wrap', alignItems: 'center' }}>
        {shown.map((target) => {
          const linked =
            target.kind === 'character'
              ? CHARACTER_BY_ID.get(target.id)
              : SOULESSENCE_BY_ID.get(target.id)
          const label = linked ? resolveLocalizedText(linked.name, locale) : target.id
          return (
            <Chip
              key={target.id}
              size="small"
              variant="outlined"
              avatar={linked?.iconUrl ? <Avatar src={linked.iconUrl} alt={label} /> : undefined}
              label={`★${target.rarity} ${label}`}
              sx={{ maxWidth: 160 }}
            />
          )
        })}
        {extra > 0 && (
          <Typography variant="caption" color="text.secondary">
            +{extra}
          </Typography>
        )}
      </Stack>
    )
  }

  if (viewMode === 'list') {
    return (
      <ListItemButton component={RouterLink} to={to} sx={{ py: 1.5, px: 2.5, gap: 2 }}>
        {renderThumbnail(44)}
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Stack direction="row" spacing={1} useFlexGap  sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              {title}
            </Typography>
            {renderBadges()}
          </Stack>
          {previewText && (
            <Typography variant="caption" color="text.secondary" noWrap  sx={{ mt: 0.5 , display: 'block' }}>
              {previewText}
            </Typography>
          )}
          {renderDungeonDropPreview()}
          {renderGachaFeaturedPreview()}
        </Box>
      </ListItemButton>
    )
  }

  return (
    <Card variant="outlined" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardActionArea
        component={RouterLink}
        to={to}
        sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start' }}
      >
        <CardContent sx={{ width: '100%' }}>
          <Stack direction="row" spacing={1.75} sx={{ alignItems: 'flex-start' }}>
            {renderThumbnail(isCharacter ? 64 : isSoulessence ? 56 : 48)}
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Box sx={{ mb: 1 }}>{renderBadges()}</Box>
              <Typography variant="subtitle1" noWrap sx={{ fontWeight: 700 }}>
                {title}
              </Typography>
            </Box>
          </Stack>
          {previewText && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                mt: 1.25,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {previewText}
            </Typography>
          )}
          {renderDungeonDropPreview()}
          {renderGachaFeaturedPreview()}
        </CardContent>
      </CardActionArea>
    </Card>
  )
}
