import { ArrowRight, BookMarked, Globe2, Layers, Search, Sparkles } from 'lucide-react'
import { Button, Divider } from 'material/react'
import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import type { WikiLayoutOutletContext } from '@/components/layout/WikiLayout'
import { ModuleIcon } from '@/components/wiki/ModuleIcon'
import { useI18n } from '@/contexts/I18nContext'
import { WIKI_MODULES } from '@/data'

export function HomePage() {
  const { t, localePath } = useI18n()
  const navigate = useNavigate()
  const { openSearch } = useOutletContext<WikiLayoutOutletContext>()

  const features = [
    { key: 'multilingual' as const, icon: Globe2 },
    { key: 'readOnly' as const, icon: BookMarked },
    { key: 'modular' as const, icon: Layers },
  ]

  return (
    <div className="stack-lg">
      <section className="stack" style={{ padding: '8px 0 4px' }}>
        <div style={{ maxWidth: 720 }} className="stack">
          <div>
            <span className="md-pill accent">
              <Sparkles size={13} />
              <span>{t.home.eyebrow}</span>
            </span>
          </div>
          <h1 style={{ fontSize: 36, lineHeight: 1.15 }}>{t.home.title}</h1>
          <p className="muted" style={{ fontSize: 15 }}>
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
        <div>
          <h2 style={{ fontSize: 22 }}>{t.home.sectionsTitle}</h2>
          <p className="muted" style={{ fontSize: 14, marginTop: 4 }}>{t.home.sectionsSubtitle}</p>
        </div>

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
                  <div className="primary-text" style={{ fontSize: 12, fontWeight: 600, marginTop: 4 }}>
                    {copy.category}
                  </div>
                  <h3 style={{ fontSize: 16 }}>{copy.title}</h3>
                  <p className="muted" style={{ fontSize: 13 }}>{copy.description}</p>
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

      <section className="stack">
        <h2 style={{ fontSize: 20 }}>{t.home.architectureTitle}</h2>
        <div className="grid-3">
          {features.map(({ key, icon: Icon }) => (
            <div key={key} className="surface stack-sm">
              <span className="icon-box" style={{ width: 40, height: 40 }}>
                <Icon size={18} />
              </span>
              <h3 style={{ fontSize: 15 }}>{t.home.features[key].title}</h3>
              <p className="muted" style={{ fontSize: 13 }}>{t.home.features[key].description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
