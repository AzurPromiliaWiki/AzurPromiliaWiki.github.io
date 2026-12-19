import { ArrowRight, BookMarked, Globe2, Layers, Search, Sparkles } from 'lucide-react'
import { Link, useOutletContext } from 'react-router-dom'
import type { WikiLayoutOutletContext } from '@/components/layout/WikiLayout'
import { ModuleIcon } from '@/components/wiki/ModuleIcon'
import { useI18n } from '@/contexts/I18nContext'
import { WIKI_MODULES } from '@/data'

export function HomePage() {
  const { t, localePath } = useI18n()
  const { openSearch } = useOutletContext<WikiLayoutOutletContext>()

  const features = [
    {
      key: 'multilingual' as const,
      icon: Globe2,
      accent: 'text-celestial-600 bg-celestial-50 dark:text-celestial-300 dark:bg-celestial-500/15',
    },
    {
      key: 'readOnly' as const,
      icon: BookMarked,
      accent: 'text-amber-600 bg-amber-50 dark:text-amber-300 dark:bg-amber-500/15',
    },
    {
      key: 'modular' as const,
      icon: Layers,
      accent: 'text-indigo-600 bg-indigo-50 dark:text-indigo-300 dark:bg-indigo-500/15',
    },
  ]

  return (
    <div className="space-y-10">
      {/* Starlight Hero Banner */}
      <section className="starlight-grid relative overflow-hidden rounded-[2rem] border border-slate-200/80 bg-gradient-to-br from-white/95 via-celestial-50/75 to-amber-50/45 p-7 shadow-sm backdrop-blur-md sm:p-10 dark:border-slate-800/80 dark:from-slate-900/90 dark:via-slate-900/75 dark:to-celestial-700/20">
        {/* Decorative soft celestial glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-celestial-400/15 blur-3xl dark:bg-celestial-500/20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-astral-400/15 blur-3xl dark:bg-astral-500/10"
        />

        <div className="relative max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-celestial-200/80 bg-white/80 px-3.5 py-1 text-[11px] font-semibold tracking-wider text-celestial-700 shadow-2xs backdrop-blur-sm dark:border-celestial-500/30 dark:bg-slate-900/70 dark:text-celestial-300">
            <Sparkles className="h-3.5 w-3.5 text-astral-500" />
            <span>{t.home.eyebrow}</span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white">
            {t.home.title}
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            {t.home.description}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={openSearch}
              className="inline-flex items-center gap-2 rounded-2xl bg-celestial-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-celestial-600/25 transition hover:bg-celestial-700"
            >
              <Search className="h-4 w-4" />
              <span>{t.home.searchCta}</span>
            </button>

            <Link
              to={localePath('characters')}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200/90 bg-white/85 px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-2xs transition hover:border-celestial-300 hover:text-celestial-600 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-celestial-500/60 dark:hover:text-celestial-300"
            >
              <span>{t.home.browseCta}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Wiki Modules Directory */}
      <section>
        <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {t.home.sectionsTitle}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              {t.home.sectionsSubtitle}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {WIKI_MODULES.map((mod) => {
            const copy = t.modules[mod.key]
            return (
              <Link
                key={mod.key}
                to={localePath(mod.path)}
                className="group relative flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white/80 p-5 shadow-2xs backdrop-blur-sm transition duration-200 hover:-translate-y-0.5 hover:border-celestial-300 hover:shadow-md hover:shadow-celestial-500/5 dark:border-slate-800/80 dark:bg-slate-900/65 dark:hover:border-celestial-500/50"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-celestial-500/12 to-astral-400/15 text-celestial-600 ring-1 ring-celestial-500/15 transition group-hover:scale-105 dark:text-celestial-300">
                      <ModuleIcon module={mod.key} className="h-5 w-5" />
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      {t.home.statusReady}
                    </span>
                  </div>

                  <div className="mt-4">
                    <div className="text-[11px] font-semibold tracking-wide text-celestial-600/90 dark:text-celestial-400">
                      {copy.category}
                    </div>
                    <h3 className="mt-1 flex items-center gap-1.5 text-base font-bold text-slate-900 group-hover:text-celestial-600 dark:text-slate-100 dark:group-hover:text-celestial-300">
                      <span>{copy.title}</span>
                      <ArrowRight className="h-3.5 w-3.5 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {copy.description}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-400 dark:border-slate-800/80 dark:text-slate-500">
                  <span>{t.home.entryCountLabel}</span>
                  <span className="font-mono font-semibold text-slate-600 dark:text-slate-300">
                    {mod.entries.length}
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Framework Highlights */}
      <section>
        <h2 className="mb-4 text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50">
          {t.home.architectureTitle}
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {features.map(({ key, icon: Icon, accent }) => (
            <div
              key={key}
              className="rounded-3xl border border-slate-200/80 bg-white/75 p-5 shadow-2xs backdrop-blur-sm dark:border-slate-800/80 dark:bg-slate-900/55"
            >
              <div className={`mb-3.5 inline-flex h-10 w-10 items-center justify-center rounded-xl ${accent}`}>
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {t.home.features[key].title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {t.home.features[key].description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
