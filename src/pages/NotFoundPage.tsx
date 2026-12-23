import { ArrowLeft, Compass } from 'lucide-react'
import { Button } from 'material/react'
import { useNavigate } from 'react-router-dom'
import { StatePanel } from '@/components/wiki/StatePanel'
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
    <StatePanel
      icon={<Compass size={32} />}
      iconSize={64}
      code={t.notFound.code}
      title={t.notFound.title}
      description={t.notFound.description}
      action={
        <Button variant="filled" onClick={() => navigate(localePath())}>
          <span className="row-nowrap" style={{ gap: 8 }}>
            <ArrowLeft size={16} />
            <span>{t.notFound.backHome}</span>
          </span>
        </Button>
      }
    />
  )
}
