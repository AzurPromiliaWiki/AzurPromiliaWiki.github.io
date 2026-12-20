import { useParams } from 'react-router-dom'
import { DetailPageShell } from '@/components/wiki/DetailPageShell'
import { getModuleDefinition } from '@/data'
import type { WikiModuleKey } from '@/types/wiki'

interface ModuleDetailPageProps {
  module: WikiModuleKey
}

export function ModuleDetailPage({ module }: ModuleDetailPageProps) {
  const { slug, tab } = useParams<{ slug: string; tab?: string }>()
  const definition = getModuleDefinition(module)
  const entry = definition.entries.find((item) => item.slug === slug || item.id === slug)

  return <DetailPageShell module={module} entry={entry} slug={slug} tab={tab} />
}
