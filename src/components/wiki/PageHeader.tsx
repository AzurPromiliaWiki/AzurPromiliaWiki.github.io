import { Avatar, Box, Breadcrumbs, Chip, Link, Paper, Stack, Typography } from '@mui/material'
import type { ReactNode } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import type { WikiModuleKey } from '@/types/wiki'
import { ModuleIcon } from './ModuleIcon'

interface PageHeaderProps {
  module: WikiModuleKey
  category: string
  title: string
  description: string
  trailing?: ReactNode
}

export function PageHeader({
  module,
  category,
  title,
  description,
  trailing,
}: PageHeaderProps) {
  const { t, localePath } = useI18n()

  return (
    <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
      <Breadcrumbs aria-label="Breadcrumb" sx={{ mb: 2 }}>
        <Link component={RouterLink} to={localePath()} underline="hover" color="inherit" variant="body2">
          {t.nav.home}
        </Link>
        <Typography variant="body2" color="text.primary">
          {title}
        </Typography>
      </Breadcrumbs>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
       sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'flex-start' } }}>
        <Stack direction="row" spacing={2} sx={{ alignItems: 'flex-start' }}>
          <Avatar variant="rounded" sx={{ width: 48, height: 48, bgcolor: 'primary.main' }}>
            <ModuleIcon module={module} size={24} />
          </Avatar>
          <Box>
            <Chip label={category} size="small" color="primary" variant="outlined" />
            <Typography variant="h4" sx={{ mt: 1 , fontWeight: 700 }}>
              {title}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, maxWidth: 680 }}>
              {description}
            </Typography>
          </Box>
        </Stack>

        {trailing && <Box sx={{ flexShrink: 0 }}>{trailing}</Box>}
      </Stack>
    </Paper>
  )
}
