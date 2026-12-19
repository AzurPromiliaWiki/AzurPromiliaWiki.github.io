import { ArrowLeft, ChevronRight, Layers } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { resolveLocalizedText } from '@/i18n'
import type { AnyWikiEntry, WikiModuleKey } from '@/types/wiki'
import { ModuleIcon } from './ModuleIcon'

interface DetailPageShellProps {
  module: WikiModuleKey
  entry?: AnyWikiEntry
  slug?: string
}

type DetailTab = 'overview' | 'stats' | 'lore'

export function DetailPageShell({ module, entry, slug }: DetailPageShellProps) {
  const { locale, t, localePath } = useI18n()
  const [activeTab, setActiveTab] = useState<DetailTab>('overview')
  const moduleText = t.modules[module]

  if (!entry) {
    return (
      <div className="rounded-3xl border border-slate-200/80 bg-white/80 px-6 py-16 text-center shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/65">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
          <Layers className="h-7 w-7" />
        </div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          {t.detail.notFoundTitle}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
          {t.detail.notFoundDescription}
          {slug ? ` (${slug})` : ''}
        </p>
        <div className="mt-6">
          <Link
            to={localePath(module)}
            className="inline-flex items-center gap-2 rounded-xl bg-celestial-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-celestial-700"
          >
            <ArrowLeft className="h-4 w-4" />
            {t.detail.backToList}
          </Link>
        </div>
      </div>
    )
  }

  const title = resolveLocalizedText(entry.name, locale)
  const summary = resolveLocalizedText(entry.summary, locale)

  const tabs: Array<{ key: DetailTab; label: string }> = [
    { key: 'overview', label: t.detail.overviewTab },
    { key: 'stats', label: t.detail.statsTab },
    { key: 'lore', label: t.detail.loreTab },
  ]

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400"
      >
        <Link
          to={localePath()}
          className="transition hover:text-celestial-600 dark:hover:text-celestial-300"
        >
          {t.nav.home}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
        <Link
          to={localePath(module)}
          className="transition hover:text-celestial-600 dark:hover:text-celestial-300"
        >
          {moduleText.title}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
        <span className="text-slate-800 dark:text-slate-200">{title}</span>
      </nav>

      {/* Main Grid: Content + Infobox */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/65">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-celestial-50 text-celestial-600 dark:bg-celestial-500/15 dark:text-celestial-300">
                <ModuleIcon module={module} className="h-5 w-5" />
              </div>
              <div>
                <span className="text-xs font-semibold text-celestial-600 dark:text-celestial-400">
                  {moduleText.category}
                </span>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">{title}</h1>
              </div>
            </div>
            {summary && (
              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {summary}
              </p>
            )}
          </div>

          {/* Tabbed Content Slot */}
          <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/65">
            <div className="mb-5 flex gap-2 border-b border-slate-200/80 pb-3 dark:border-slate-800">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`rounded-xl px-3.5 py-1.5 text-sm font-medium transition ${
                    activeTab === tab.key
                      ? 'bg-celestial-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">{t.empty.description}</p>
          </div>
        </div>

        {/* Infobox Sidebar */}
        <aside className="rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/65">
          <h2 className="text-sm font-semibold tracking-wide text-slate-900 uppercase dark:text-slate-100">
            {t.detail.infoboxTitle}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            {t.detail.infoboxEmpty}
          </p>
        </aside>
      </div>
    </div>
  )
}
