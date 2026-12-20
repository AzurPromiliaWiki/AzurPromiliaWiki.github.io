import { IconButton, Tooltip } from '@mui/material'
import { Moon, Sun } from 'lucide-react'
import { useI18n } from '@/contexts/I18nContext'
import { useTheme } from '@/contexts/ThemeContext'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const { t } = useI18n()

  const label = theme === 'light' ? t.header.themeToDark : t.header.themeToLight

  return (
    <Tooltip title={label}>
      <IconButton color="inherit" onClick={toggleTheme} aria-label={label}>
        {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
      </IconButton>
    </Tooltip>
  )
}
