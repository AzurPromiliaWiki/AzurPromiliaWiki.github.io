import { ArrowRight, Search } from 'lucide-react'
import { Button } from 'material/react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import type { WikiLayoutOutletContext } from '@/components/layout/WikiLayout'
import { ModuleIcon } from '@/components/wiki/ModuleIcon'
import { InteractiveCard } from '@/components/wiki/SectionCard'
import { useI18n } from '@/contexts/I18nContext'
import { WIKI_MODULE_METAS } from '@/data/modulesMeta'
import { usePageSeo } from '@/hooks/usePageSeo'

export function HomePage() {
  const { t, localePath } = useI18n()
  const navigate = useNavigate()
  const { openSearch } = useOutletContext<WikiLayoutOutletContext>()

  usePageSeo({
    description: t.home.description,
    path: '',
    isHome: true,
  })

  return (
    <div className="stack-lg">
      <section className="stack" style={{ padding: '8px 0 4px' }}>
        <div style={{ maxWidth: 720 }} className="stack">
          <h1 className="t-display-sm">{t.home.title}</h1>
          <p className="muted t-body-lg">{t.home.description}</p>
          <div className="row" style={{ gap: 12, marginTop: 4 }}>
            <Button variant="filled" onClick={openSearch}>
              <span className="row-nowrap" style={{ gap: 8 }}>
                <Search size={16} />
                <span>{t.home.searchCta}</span>
              </span>
            </Button>
            <Button variant="outlined" onClick={() => navigate(localePath('characters'))}>
              <span className="row-nowrap" style={{ gap: 8 }}>
                <span>{t.home.browseCta}</span>
                <ArrowRight size={16} />
              </span>
            </Button>
          </div>
        </div>
      </section>

      <section>
        <div className="grid-3">
          {WIKI_MODULE_METAS.filter((mod) => mod.key !== 'eggs').map((mod) => {
            const copy = t.modules[mod.key]
            return (
              <InteractiveCard key={mod.key} to={localePath(mod.path)}>
                <div className="row-between">
                  <span className="icon-box">
                    <ModuleIcon module={mod.key} size={20} />
                  </span>
                  <span className="md-pill success">{t.home.statusReady}</span>
                </div>
                <div className="primary-text t-label-md" style={{ marginTop: 4 }}>
                  {copy.category}
                </div>
                <h2 className="t-title-md">{copy.title}</h2>
                <p className="muted t-body-md">{copy.description}</p>
              </InteractiveCard>
            )
          })}
        </div>
      </section>
    </div>
  )
}
