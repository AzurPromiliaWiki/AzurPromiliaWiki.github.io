import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import type { WikiModuleKey } from '@/types/wiki'
import { ModuleIcon } from './ModuleIcon'

interface PageHeaderProps {
  module: WikiModuleKey
  category: string
  title: string
  description: string
  trailing?: ReactNode
}

export function PageHeader({
  module,
  category,
  title,
  description,
  trailing,
}: PageHeaderProps) {
  const { t, localePath } = useI18n()

  return (
    <div className="mb-6 rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/65">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400"
      >
        <Link
          to={localePath()}
          className="transition hover:text-celestial-600 dark:hover:text-celestial-300"
        >
          {t.nav.home}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
        <span className="text-slate-800 dark:text-slate-200">{title}</span>
      </nav>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-celestial-500/15 to-astral-400/15 text-celestial-600 ring-1 ring-celestial-500/20 dark:from-celestial-500/20 dark:to-astral-400/15 dark:text-celestial-300">
            <ModuleIcon module={module} className="h-6 w-6" />
          </div>
          <div>
            <span className="inline-block rounded-full bg-celestial-50 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-celestial-700 dark:bg-celestial-500/15 dark:text-celestial-300">
              {category}
            </span>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
              {title}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {description}
            </p>
          </div>
        </div>

        {trailing && <div className="shrink-0">{trailing}</div>}
      </div>
    </div>
  )
}
