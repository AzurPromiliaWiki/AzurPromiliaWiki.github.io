import { Database, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'

interface EmptyContentStateProps {
  dataFile: string
}

export function EmptyContentState({ dataFile }: EmptyContentStateProps) {
  const { t, localePath } = useI18n()

  return (
    <div className="starlight-grid relative overflow-hidden rounded-3xl border border-dashed border-slate-300/90 bg-white/70 px-6 py-16 text-center backdrop-blur-xs dark:border-slate-700/80 dark:bg-slate-900/50">
      <div className="mx-auto flex max-w-md flex-col items-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-celestial-500/15 to-astral-400/20 text-celestial-600 ring-1 ring-celestial-500/20 dark:text-celestial-300">
          <Sparkles className="h-7 w-7" />
        </div>

        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          {t.empty.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {t.empty.description}
        </p>

        <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2 text-xs text-slate-500 shadow-2xs dark:border-slate-700/80 dark:bg-slate-950/70 dark:text-slate-400">
          <Database className="h-3.5 w-3.5 text-celestial-500" />
          <span>{t.empty.schemaHint}:</span>
          <code className="font-mono font-medium text-slate-800 dark:text-slate-200">
            {dataFile}
          </code>
        </div>

        <div className="mt-6">
          <Link
            to={localePath()}
            className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-celestial-300 hover:text-celestial-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-celestial-500/60"
          >
            {t.empty.backHome}
          </Link>
        </div>
      </div>
    </div>
  )
}
