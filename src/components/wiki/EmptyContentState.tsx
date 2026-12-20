import { Avatar, Button, Chip, Paper, Stack, Typography } from '@mui/material'
import { Database, Sparkles } from 'lucide-react'
import { Link as RouterLink } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'

interface EmptyContentStateProps {
  dataFile: string
}

export function EmptyContentState({ dataFile }: EmptyContentStateProps) {
  const { t, localePath } = useI18n()

  return (
    <Paper variant="outlined" sx={{ px: 3, py: 8, textAlign: 'center' }}>
      <Stack spacing={2} sx={{ maxWidth: 440, mx: 'auto' , alignItems: 'center' }}>
        <Avatar sx={{ width: 56, height: 56, bgcolor: 'action.selected', color: 'primary.main' }}>
          <Sparkles size={28} />
        </Avatar>

        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          {t.empty.title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t.empty.description}
        </Typography>

        <Chip
          icon={<Database size={14} />}
          label={`${t.empty.schemaHint}: ${dataFile}`}
          variant="outlined"
          size="small"
        />

        <Button component={RouterLink} to={localePath()} variant="outlined" size="small">
          {t.empty.backHome}
        </Button>
      </Stack>
    </Paper>
  )
}
