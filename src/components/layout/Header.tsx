import { AppBar, Box, Button, Chip, IconButton, Stack, Toolbar, Typography } from '@mui/material'
import { Menu, Search, Sparkles } from 'lucide-react'
import { Link as RouterLink } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { LanguageSwitcher } from './LanguageSwitcher'
import { ThemeToggle } from './ThemeToggle'

interface HeaderProps {
  onOpenMobileMenu: () => void
  onOpenSearch: () => void
}

export function Header({ onOpenMobileMenu, onOpenSearch }: HeaderProps) {
  const { t, localePath } = useI18n()

  return (
    <AppBar position="sticky">
      <Toolbar sx={{ gap: 1.5 }}>
        <IconButton
          color="inherit"
          edge="start"
          onClick={onOpenMobileMenu}
          aria-label={t.nav.openMenu}
          sx={{ display: { lg: 'none' } }}
        >
          <Menu size={20} />
        </IconButton>

        <Box
          component={RouterLink}
          to={localePath()}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            color: 'inherit',
            textDecoration: 'none',
            mr: 'auto',
          }}
        >
          <Sparkles size={22} />
          <Box>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <Typography variant="subtitle1" noWrap sx={{ fontWeight: 700 }}>
                {t.site.name}
              </Typography>
              <Chip
                label={t.site.badge}
                size="small"
                variant="outlined"
                sx={{
                  display: { xs: 'none', md: 'inline-flex' },
                  color: 'inherit',
                  borderColor: 'currentColor',
                  height: 20,
                }}
              />
            </Stack>
            <Typography
              variant="caption"
              sx={{ display: { xs: 'none', sm: 'block' }, opacity: 0.85, lineHeight: 1.2 }}
            >
              {t.site.subtitle}
            </Typography>
          </Box>
        </Box>

        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Button
            color="inherit"
            variant="outlined"
            size="small"
            startIcon={<Search size={16} />}
            onClick={onOpenSearch}
            aria-label={t.header.searchPlaceholder}
            sx={{
              borderColor: 'rgba(255,255,255,0.35)',
              textTransform: 'none',
              display: { xs: 'none', sm: 'inline-flex' },
              justifyContent: 'space-between',
              minWidth: { sm: 200, md: 240 },
            }}
          >
            <Typography variant="body2" noWrap sx={{ mr: 1 }}>
              {t.header.searchPlaceholder}
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.8, fontFamily: 'monospace' }}>
              {t.header.searchShortcut}
            </Typography>
          </Button>

          <IconButton
            color="inherit"
            onClick={onOpenSearch}
            aria-label={t.header.searchPlaceholder}
            sx={{ display: { xs: 'inline-flex', sm: 'none' } }}
          >
            <Search size={20} />
          </IconButton>

          <LanguageSwitcher />
          <ThemeToggle />
        </Stack>
      </Toolbar>
    </AppBar>
  )
}
