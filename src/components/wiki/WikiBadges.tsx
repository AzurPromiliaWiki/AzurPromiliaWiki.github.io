import { Box, Chip, type ChipProps } from '@mui/material'
import { Star } from 'lucide-react'
import { useI18n } from '@/contexts/I18nContext'
import type { ElementKey } from '@/types/wiki'

const ELEMENT_ICON_URLS: Record<ElementKey, string> = {
  none: '/images/UI/Icon/PetElem/tex_icon_petelem_wu.png',
  fire: '/images/UI/Icon/PetElem/tex_icon_petelem_fire.png',
  water: '/images/UI/Icon/PetElem/tex_icon_petelem_water.png',
  wood: '/images/UI/Icon/PetElem/tex_icon_petelem_wood.png',
  wind: '/images/UI/Icon/PetElem/tex_icon_petelem_wind.png',
  thunder: '/images/UI/Icon/PetElem/tex_icon_petelem_thunder.png',
  earth: '/images/UI/Icon/PetElem/tex_icon_petelem_earth.png',
  ice: '/images/UI/Icon/PetElem/tex_icon_petelem_ice.png',
  light: '/images/UI/Icon/PetElem/tex_icon_petelem_light.png',
  dark: '/images/UI/Icon/PetElem/tex_icon_petelem_dark.png',
}

const RARITY_COLORS: Record<number, ChipProps['color']> = {
  1: 'default',
  2: 'success',
  3: 'info',
  4: 'secondary',
  5: 'warning',
}

interface ElementBadgeProps {
  element: ElementKey
}

export function ElementBadge({ element }: ElementBadgeProps) {
  const { t } = useI18n()
  const label = t.elements[element]
  return (
    <Box
      component="img"
      src={ELEMENT_ICON_URLS[element]}
      alt={label}
      title={label}
      loading="lazy"
      sx={{ width: 20, height: 20, flexShrink: 0, objectFit: 'contain' }}
    />
  )
}

interface RarityBadgeProps {
  rarity: number
}

export function RarityBadge({ rarity }: RarityBadgeProps) {
  const clamped = Math.min(5, Math.max(1, rarity))
  const color = RARITY_COLORS[clamped] ?? 'default'
  return (
    <Chip
      size="small"
      variant="outlined"
      color={color}
      icon={<Star size={12} fill="currentColor" />}
      label={rarity}
    />
  )
}

interface TagPillProps {
  label: string
  tone?: 'neutral' | 'accent'
}

export function TagPill({ label, tone = 'neutral' }: TagPillProps) {
  return (
    <Chip
      size="small"
      variant="outlined"
      color={tone === 'accent' ? 'primary' : 'default'}
      label={label}
    />
  )
}
