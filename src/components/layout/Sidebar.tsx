import {
  Box,
  Button,
  Chip,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material'
import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import { Link as RouterLink, useLocation } from 'react-router-dom'
import { ModuleIcon } from '@/components/wiki/ModuleIcon'
import { useI18n } from '@/contexts/I18nContext'
import { WIKI_MODULES } from '@/data'

interface SidebarProps {
  collapsed: boolean
  onToggleCollapse: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
}

const EXPANDED_WIDTH = 256
const COLLAPSED_WIDTH = 72

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const { t, localePath } = useI18n()
  const { pathname } = useLocation()

  const databaseModules = WIKI_MODULES.filter((m) => m.group === 'database')
  const worldModules = WIKI_MODULES.filter((m) => m.group === 'world')

  const isRouteActive = (targetPath: string, end = false) => {
    const normalizedCurrent = pathname.replace(/\/+$/, '')
    const normalizedTarget = targetPath.replace(/\/+$/, '')
    if (end) return normalizedCurrent === normalizedTarget
    return (
      normalizedCurrent === normalizedTarget ||
      normalizedCurrent.startsWith(`${normalizedTarget}/`)
    )
  }

  const renderNavContent = (isCompact: boolean, onNavigate?: () => void) => (
    <Box sx={{ flex: 1, overflowY: 'auto', py: 1 }}>
      <List
        dense
        subheader={
          !isCompact ? (
            <ListSubheader component="div" disableSticky>
              {t.nav.groups.overview}
            </ListSubheader>
          ) : undefined
        }
      >
        <Tooltip title={isCompact ? t.nav.home : ''} placement="right">
          <ListItemButton
            component={RouterLink}
            to={localePath()}
            selected={isRouteActive(localePath(), true)}
            onClick={onNavigate}
            sx={{ justifyContent: isCompact ? 'center' : 'flex-start' }}
          >
            <ListItemIcon sx={{ minWidth: isCompact ? 0 : 36 }}>
              <ModuleIcon module="home" size={18} />
            </ListItemIcon>
            {!isCompact && <ListItemText primary={t.nav.home} />}
          </ListItemButton>
        </Tooltip>
      </List>

      <Divider sx={{ my: 0.5 }} />

      <List
        dense
        subheader={
          !isCompact ? (
            <ListSubheader component="div" disableSticky>
              {t.nav.groups.database}
            </ListSubheader>
          ) : undefined
        }
      >
        {databaseModules.map((mod) => {
          const to = localePath(mod.path)
          return (
            <Tooltip key={mod.key} title={isCompact ? t.nav[mod.key] : ''} placement="right">
              <ListItemButton
                component={RouterLink}
                to={to}
                selected={isRouteActive(to)}
                onClick={onNavigate}
                sx={{ justifyContent: isCompact ? 'center' : 'flex-start' }}
              >
                <ListItemIcon sx={{ minWidth: isCompact ? 0 : 36 }}>
                  <ModuleIcon module={mod.key} size={18} />
                </ListItemIcon>
                {!isCompact && (
                  <>
                    <ListItemText primary={t.nav[mod.key]} />
                    <Chip label={mod.entries.length} size="small" variant="outlined" />
                  </>
                )}
              </ListItemButton>
            </Tooltip>
          )
        })}
      </List>

      <Divider sx={{ my: 0.5 }} />

      <List
        dense
        subheader={
          !isCompact ? (
            <ListSubheader component="div" disableSticky>
              {t.nav.groups.world}
            </ListSubheader>
          ) : undefined
        }
      >
        {worldModules.map((mod) => {
          const to = localePath(mod.path)
          return (
            <Tooltip key={mod.key} title={isCompact ? t.nav[mod.key] : ''} placement="right">
              <ListItemButton
                component={RouterLink}
                to={to}
                selected={isRouteActive(to)}
                onClick={onNavigate}
                sx={{ justifyContent: isCompact ? 'center' : 'flex-start' }}
              >
                <ListItemIcon sx={{ minWidth: isCompact ? 0 : 36 }}>
                  <ModuleIcon module={mod.key} size={18} />
                </ListItemIcon>
                {!isCompact && (
                  <>
                    <ListItemText primary={t.nav[mod.key]} />
                    <Chip label={mod.entries.length} size="small" variant="outlined" />
                  </>
                )}
              </ListItemButton>
            </Tooltip>
          )
        })}
      </List>
    </Box>
  )

  return (
    <>
      <Box
        component="aside"
        sx={{
          display: { xs: 'none', lg: 'flex' },
          flexDirection: 'column',
          flexShrink: 0,
          width: collapsed ? COLLAPSED_WIDTH : EXPANDED_WIDTH,
          position: 'sticky',
          top: 64,
          height: 'calc(100vh - 64px)',
          borderRight: 1,
          borderColor: 'divider',
          bgcolor: 'background.paper',
          transition: (theme) =>
            theme.transitions.create('width', {
              duration: theme.transitions.duration.shorter,
            }),
        }}
      >
        {renderNavContent(collapsed)}
        <Divider />
        <Box sx={{ p: 1, display: 'flex', justifyContent: 'center' }}>
          {collapsed ? (
            <Tooltip title={t.nav.expandSidebar} placement="right">
              <IconButton onClick={onToggleCollapse} aria-label={t.nav.expandSidebar} size="small">
                <PanelLeftOpen size={18} />
              </IconButton>
            </Tooltip>
          ) : (
            <Button
              fullWidth
              size="small"
              color="inherit"
              startIcon={<PanelLeftClose size={16} />}
              onClick={onToggleCollapse}
            >
              {t.nav.collapseSidebar}
            </Button>
          )}
        </Box>
      </Box>

      <Drawer
        anchor="left"
        open={mobileOpen}
        onClose={onCloseMobile}
        sx={{ display: { lg: 'none' } }}
        slotProps={{
          paper: {
            sx: { width: EXPANDED_WIDTH, maxWidth: '82vw' },
          },
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            {t.site.name}
          </Typography>
          <IconButton onClick={onCloseMobile} aria-label={t.nav.closeMenu} size="small">
            <X size={18} />
          </IconButton>
        </Toolbar>
        <Divider />
        {renderNavContent(false, onCloseMobile)}
      </Drawer>
    </>
  )
}
