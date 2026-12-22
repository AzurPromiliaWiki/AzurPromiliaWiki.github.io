import { Dialog } from 'material/react'
import { lazy } from 'react'
import { useI18n } from '@/contexts/I18nContext'
import { DataReadyGate } from './DataReadyGate'

const LazySearchModalContent = lazy(() =>
  import('./SearchModalContent').then((m) => ({ default: m.SearchModalContent })),
)

interface SearchModalProps {
  open: boolean
  onClose: () => void
}

export function SearchModal({ open, onClose }: SearchModalProps) {
  const { t } = useI18n()

  return (
    <Dialog open={open} onClose={onClose} headline={t.search.title} closeButton size="lg">
      {open && (
        <DataReadyGate>
          <LazySearchModalContent onClose={onClose} />
        </DataReadyGate>
      )}
    </Dialog>
  )
}
