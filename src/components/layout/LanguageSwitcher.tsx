import { Button, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material'
import { Check, Globe } from 'lucide-react'
import { useState, type MouseEvent } from 'react'
import { useI18n } from '@/contexts/I18nContext'
import { LOCALE_META, SUPPORTED_LOCALES } from '@/i18n'

export function LanguageSwitcher() {
  const { locale, t, switchLocale } = useI18n()
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const open = Boolean(anchorEl)

  const handleOpen = (event: MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  return (
    <>
      <Button
        color="inherit"
        size="small"
        startIcon={<Globe size={16} />}
        onClick={handleOpen}
        aria-label={t.header.languageLabel}
        aria-expanded={open ? 'true' : undefined}
        aria-haspopup="menu"
        sx={{ textTransform: 'none', minWidth: 'auto' }}
      >
        {LOCALE_META[locale].nativeLabel}
      </Button>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {SUPPORTED_LOCALES.map((code) => {
          const meta = LOCALE_META[code]
          const active = code === locale
          return (
            <MenuItem
              key={code}
              selected={active}
              onClick={() => {
                switchLocale(code)
                handleClose()
              }}
            >
              <ListItemText>{meta.nativeLabel}</ListItemText>
              {active && (
                <ListItemIcon sx={{ minWidth: 'auto', ml: 2 }}>
                  <Check size={16} />
                </ListItemIcon>
              )}
            </MenuItem>
          )
        })}
      </Menu>
    </>
  )
}
