import { ArrowRight, Search } from 'lucide-react'
import { Button, Divider } from 'material/react'
import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import type { WikiLayoutOutletContext } from '@/components/layout/WikiLayout'
import { ModuleIcon } from '@/components/wiki/ModuleIcon'
import { useI18n } from '@/contexts/I18nContext'
import { WIKI_MODULES } from '@/data'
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
          <h1 style={{ fontSize: 36, lineHeight: '44px', fontWeight: 400 }}>{t.home.title}</h1>
          <p className="muted" style={{ fontSize: 16, lineHeight: '24px', letterSpacing: '0.5px' }}>
            {t.home.description}
          </p>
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

      <section className="stack">
        <div className="grid-3">
          {WIKI_MODULES.map((mod) => {
            const copy = t.modules[mod.key]
            return (
              <Link
                key={mod.key}
                to={localePath(mod.path)}
                className="card-link stack"
                style={{ justifyContent: 'space-between' }}
              >
                <div className="stack-sm">
                  <div className="row-between">
                    <span className="icon-box">
                      <ModuleIcon module={mod.key} size={20} />
                    </span>
                    <span className="md-pill success">{t.home.statusReady}</span>
                  </div>
                  <div className="primary-text" style={{ fontSize: 12, lineHeight: '16px', fontWeight: 500, letterSpacing: '0.5px', marginTop: 4 }}>
                    {copy.category}
                  </div>
                  <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500, letterSpacing: '0.15px' }}>{copy.title}</h3>
                  <p className="muted" style={{ fontSize: 14, lineHeight: '20px', letterSpacing: '0.25px' }}>{copy.description}</p>
                </div>
                <div className="stack-sm">
                  <Divider />
                  <div className="row-between muted" style={{ fontSize: 12 }}>
                    <span>{t.home.entryCountLabel}</span>
                    <strong className="mono">{mod.entries.length}</strong>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}
