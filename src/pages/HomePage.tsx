import {
  Avatar,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Divider,
  Paper,
  Stack,
  Typography,
} from '@mui/material'
import { ArrowRight, BookMarked, Globe2, Layers, Search, Sparkles } from 'lucide-react'
import { Link as RouterLink, useOutletContext } from 'react-router-dom'
import type { WikiLayoutOutletContext } from '@/components/layout/WikiLayout'
import { ModuleIcon } from '@/components/wiki/ModuleIcon'
import { useI18n } from '@/contexts/I18nContext'
import { WIKI_MODULES } from '@/data'

export function HomePage() {
  const { t, localePath } = useI18n()
  const { openSearch } = useOutletContext<WikiLayoutOutletContext>()

  const features = [
    { key: 'multilingual' as const, icon: Globe2, color: 'primary.main' },
    { key: 'readOnly' as const, icon: BookMarked, color: 'warning.main' },
    { key: 'modular' as const, icon: Layers, color: 'secondary.main' },
  ]

  return (
    <Stack spacing={5}>
      <Paper variant="outlined" sx={{ p: { xs: 3, sm: 5 } }}>
        <Box sx={{ maxWidth: 720 }}>
          <Chip
            icon={<Sparkles size={14} />}
            label={t.home.eyebrow}
            size="small"
            color="primary"
            variant="outlined"
          />

          <Typography variant="h3" sx={{ mt: 2 , fontWeight: 700 }}>
            {t.home.title}
          </Typography>

          <Typography variant="body1" color="text.secondary" sx={{ mt: 2 }}>
            {t.home.description}
          </Typography>

          <Stack direction="row" spacing={1.5} useFlexGap sx={{ mt: 3.5 , flexWrap: 'wrap' }}>
            <Button variant="contained" startIcon={<Search size={16} />} onClick={openSearch}>
              {t.home.searchCta}
            </Button>

            <Button
              component={RouterLink}
              to={localePath('characters')}
              variant="outlined"
              endIcon={<ArrowRight size={16} />}
            >
              {t.home.browseCta}
            </Button>
          </Stack>
        </Box>
      </Paper>

      <Box component="section">
        <Box sx={{ mb: 2.5 }}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            {t.home.sectionsTitle}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {t.home.sectionsSubtitle}
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(3, 1fr)' },
          }}
        >
          {WIKI_MODULES.map((mod) => {
            const copy = t.modules[mod.key]
            return (
              <Card key={mod.key} variant="outlined" sx={{ display: 'flex', flexDirection: 'column' }}>
                <CardActionArea
                  component={RouterLink}
                  to={localePath(mod.path)}
                  sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'stretch',
                    justifyContent: 'space-between',
                  }}
                >
                  <CardContent sx={{ width: '100%', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <Stack direction="row" spacing={1.5} sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <Avatar variant="rounded" sx={{ bgcolor: 'primary.main', width: 44, height: 44 }}>
                        <ModuleIcon module={mod.key} size={20} />
                      </Avatar>
                      <Chip label={t.home.statusReady} size="small" color="success" variant="outlined" />
                    </Stack>

                    <Box sx={{ mt: 2, flex: 1 }}>
                      <Typography variant="caption" color="primary.main" sx={{ fontWeight: 600 }}>
                        {copy.category}
                      </Typography>
                      <Typography variant="subtitle1" sx={{ mt: 0.5 , fontWeight: 700 }}>
                        {copy.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
                        {copy.description}
                      </Typography>
                    </Box>

                    <Divider sx={{ my: 2 }} />

                    <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="caption" color="text.secondary">
                        {t.home.entryCountLabel}
                      </Typography>
                      <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                        {mod.entries.length}
                      </Typography>
                    </Stack>
                  </CardContent>
                </CardActionArea>
              </Card>
            )
          })}
        </Box>
      </Box>

      <Box component="section">
        <Typography variant="h6" sx={{ mb: 2 , fontWeight: 700 }}>
          {t.home.architectureTitle}
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
          }}
        >
          {features.map(({ key, icon: Icon, color }) => (
            <Paper key={key} variant="outlined" sx={{ p: 2.5 }}>
              <Avatar variant="rounded" sx={{ mb: 1.5, bgcolor: color, width: 40, height: 40 }}>
                <Icon size={20} />
              </Avatar>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                {t.home.features[key].title}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
                {t.home.features[key].description}
              </Typography>
            </Paper>
          ))}
        </Box>
      </Box>
    </Stack>
  )
}
