import { Globe } from 'lucide-react'
import { Button, Menu, MenuItem } from 'material/react'
import { useState } from 'react'
import { useI18n } from '@/contexts/I18nContext'
import { LOCALE_META, SUPPORTED_LOCALES, type Locale } from '@/i18n'

export function LanguageSwitcher() {
  const { locale, t, switchLocale } = useI18n()
  const [open, setOpen] = useState(false)
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)

  return (
    <>
      <Button
        variant="text"
        size="xs"
        aria-label={t.header.languageLabel}
        onClick={(e) => {
          setAnchorEl(e.currentTarget)
          setOpen((prev) => !prev)
        }}
      >
        <span className="row-nowrap" style={{ gap: 6 }}>
          <Globe size={16} />
          <span className="hide-xs">{LOCALE_META[locale].nativeLabel}</span>
          <span className="show-xs">{LOCALE_META[locale].shortLabel}</span>
        </span>
      </Button>

      <Menu
        anchor={anchorEl ?? undefined}
        open={open}
        onClose={() => setOpen(false)}
        onSelect={(e) => {
          switchLocale(e.detail.value as Locale)
          setOpen(false)
        }}
      >
        {SUPPORTED_LOCALES.map((code) => (
          <MenuItem key={code} value={code} label={LOCALE_META[code].nativeLabel} />
        ))}
      </Menu>
    </>
  )
}
