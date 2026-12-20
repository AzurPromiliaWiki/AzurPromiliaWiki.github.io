import { Database, Sparkles } from 'lucide-react'
import { Button } from 'material/react'
import { useNavigate } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'

interface EmptyContentStateProps {
  dataFile: string
}

export function EmptyContentState({ dataFile }: EmptyContentStateProps) {
  const { t, localePath } = useI18n()
  const navigate = useNavigate()

  return (
    <div className="stack" style={{ alignItems: 'center', textAlign: 'center', padding: '56px 16px' }}>
      <span className="icon-box" style={{ width: 56, height: 56 }}>
        <Sparkles size={26} />
      </span>
      <h2 style={{ fontSize: 22, lineHeight: '28px', fontWeight: 400 }}>{t.empty.title}</h2>
      <p className="muted" style={{ fontSize: 14, lineHeight: '20px', maxWidth: 420 }}>
        {t.empty.description}
      </p>
      <span className="md-pill mono">
        <Database size={13} />
        <span>{t.empty.schemaHint}: {dataFile}</span>
      </span>
      <Button variant="outlined" onClick={() => navigate(localePath())}>
        {t.empty.backHome}
      </Button>
    </div>
  )
}
