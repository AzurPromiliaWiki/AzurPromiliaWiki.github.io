import { Avatar, Button, Paper, Stack, Typography } from '@mui/material'
import { ArrowLeft, Compass } from 'lucide-react'
import { Link as RouterLink } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'

export function NotFoundPage() {
  const { t, localePath } = useI18n()

  return (
    <Paper variant="outlined" sx={{ px: 3, py: 10, textAlign: 'center' }}>
      <Stack spacing={2} sx={{ alignItems: 'center' }}>
        <Avatar sx={{ width: 64, height: 64, bgcolor: 'primary.main' }}>
          <Compass size={32} />
        </Avatar>
        <Typography variant="overline" color="primary.main" sx={{ fontFamily: 'monospace', fontWeight: 700 }}>
          {t.notFound.code}
        </Typography>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          {t.notFound.title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 440 }}>
          {t.notFound.description}
        </Typography>
        <Button
          component={RouterLink}
          to={localePath()}
          variant="contained"
          startIcon={<ArrowLeft size={16} />}
        >
          {t.notFound.backHome}
        </Button>
      </Stack>
    </Paper>
  )
}
