import { useMemo } from 'react'
import { KiboSystemReferencePanel } from '@/components/wiki/KiboSystemReferencePanel'
import { PageHeader } from '@/components/wiki/PageHeader'
import { useI18n } from '@/contexts/I18nContext'
import { usePageSeo } from '@/hooks/usePageSeo'

export function KiboSystemPage() {
  const { t, localePath } = useI18n()

  const breadcrumbs = useMemo(
    () => [
      { name: t.site.name, path: '' },
      { name: t.modules.kibo.title, path: 'kibo' },
      { name: t.detail.kiboSystemRefTitle, path: 'kibo/system' },
    ],
    [t.detail.kiboSystemRefTitle, t.modules.kibo.title, t.site.name],
  )

  usePageSeo({
    title: `${t.detail.kiboSystemRefTitle} · ${t.modules.kibo.title}`,
    description: t.detail.kiboSystemRefDescription,
    path: 'kibo/system',
    breadcrumbs,
  })

  return (
    <div>
      <PageHeader
        module="kibo"
        category={t.modules.kibo.category}
        title={t.detail.kiboSystemRefTitle}
        description={t.detail.kiboSystemRefDescription}
        breadcrumbs={[
          { label: t.nav.home, to: localePath() },
          { label: t.modules.kibo.title, to: localePath('kibo') },
          { label: t.detail.kiboSystemRefTitle },
        ]}
      />

      <KiboSystemReferencePanel />
    </div>
  )
}
