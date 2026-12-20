import { ArrowLeft, Compass } from 'lucide-react'
import { Button } from 'material/react'
import { useNavigate } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { usePageSeo } from '@/hooks/usePageSeo'

export function NotFoundPage() {
  const { t, localePath } = useI18n()
  const navigate = useNavigate()

  usePageSeo({
    title: t.notFound.title,
    description: t.notFound.description,
    noindex: true,
  })

  return (
    <div className="stack" style={{ alignItems: 'center', textAlign: 'center', padding: '72px 16px' }}>
      <span className="icon-box" style={{ width: 64, height: 64 }}>
        <Compass size={32} />
      </span>
      <span className="mono primary-text" style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500, letterSpacing: '0.1em' }}>
        {t.notFound.code}
      </span>
      <h1 style={{ fontSize: 28, lineHeight: '36px', fontWeight: 400 }}>{t.notFound.title}</h1>
      <p className="muted" style={{ fontSize: 14, lineHeight: '20px', maxWidth: 440 }}>
        {t.notFound.description}
      </p>
      <Button variant="filled" onClick={() => navigate(localePath())}>
        <span className="row-nowrap" style={{ gap: 8 }}>
          <ArrowLeft size={16} />
          <span>{t.notFound.backHome}</span>
        </span>
      </Button>
    </div>
  )
}
