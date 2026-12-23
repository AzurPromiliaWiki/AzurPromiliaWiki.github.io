import { Database, Sparkles } from 'lucide-react'
import { Button } from 'material/react'
import { useNavigate } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { StatePanel } from './StatePanel'

interface EmptyContentStateProps {
  dataFile: string
}

export function EmptyContentState({ dataFile }: EmptyContentStateProps) {
  const { t, localePath } = useI18n()
  const navigate = useNavigate()

  return (
    <StatePanel
      icon={<Sparkles size={26} />}
      headingLevel="h2"
      title={t.empty.title}
      description={t.empty.description}
      hint={
        <span className="md-pill mono">
          <Database size={13} />
          <span>
            {t.empty.schemaHint}: {dataFile}
          </span>
        </span>
      }
      action={
        <Button variant="outlined" onClick={() => navigate(localePath())}>
          {t.empty.backHome}
        </Button>
      }
    />
  )
}
