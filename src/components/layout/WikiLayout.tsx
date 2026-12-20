import { Box, Container, Typography } from '@mui/material'
import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { Header } from './Header'
import { SearchModal } from './SearchModal'
import { Sidebar } from './Sidebar'

export interface WikiLayoutOutletContext {
  openSearch: () => void
}

export function WikiLayout() {
  const { t } = useI18n()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', flexDirection: 'column' }}>
      <Header
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <Box sx={{ display: 'flex', flex: 1, width: '100%' }}>
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <Box sx={{ display: 'flex', minWidth: 0, flex: 1, flexDirection: 'column' }}>
          <Container component="main" maxWidth="lg" sx={{ flex: 1, py: { xs: 3, lg: 4 } }}>
            <Outlet
              context={{ openSearch: () => setSearchOpen(true) } satisfies WikiLayoutOutletContext}
            />
          </Container>

          <Box
            component="footer"
            sx={{
              borderTop: 1,
              borderColor: 'divider',
              py: 3,
              px: 2,
              textAlign: 'center',
            }}
          >
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              {t.site.footerNotice}
            </Typography>
            <Typography variant="caption" color="text.disabled" sx={{ mt: 0.5 , display: 'block' }}>
              {t.site.footerRights}
            </Typography>
          </Box>
        </Box>
      </Box>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </Box>
  )
}
