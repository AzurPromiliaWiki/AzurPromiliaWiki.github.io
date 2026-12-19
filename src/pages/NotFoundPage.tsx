import { ArrowLeft, Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'

export function NotFoundPage() {
  const { t, localePath } = useI18n()

  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-200/80 bg-white/80 px-6 py-20 text-center shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/65">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-celestial-50 text-celestial-600 dark:bg-celestial-500/15 dark:text-celestial-300">
        <Compass className="h-8 w-8" />
      </div>
      <span className="font-mono text-sm font-bold tracking-widest text-celestial-600 dark:text-celestial-400">
        {t.notFound.code}
      </span>
      <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
        {t.notFound.title}
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
        {t.notFound.description}
      </p>
      <Link
        to={localePath()}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-celestial-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-celestial-700"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{t.notFound.backHome}</span>
      </Link>
    </div>
  )
}
