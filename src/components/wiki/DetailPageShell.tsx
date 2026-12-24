import { ArrowLeft, Layers } from 'lucide-react'
import { Button, ButtonGroup, ButtonGroupItem, Tab, Tabs } from 'material/react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { getDungeonSubPageForCategory } from '@/data/dungeonSections'
import { getHomesteadSubPageForEntry } from '@/data/homesteadSections'
import { getModulePath } from '@/data/modulesMeta'
import { usePageSeo } from '@/hooks/usePageSeo'
import { resolveLocalizedText } from '@/i18n'
import type { AnyWikiEntry, WikiModuleKey } from '@/types/wiki'
import type { BreadcrumbItem } from './Breadcrumbs'
import { buildDetailConfig, type DetailTabSection } from './detail/buildDetailConfig'
import { EquipmentSourcesBlock, GachaSourcesBlock, RecommendedCharactersSection } from './detail/SourceBlocks'
import { DetailHeader } from './DetailHeader'
import { EquipmentOverviewBlocks } from './EquipmentDetailSections'
import { GachaOverviewTab } from './GachaDetailSections'
import { HomesteadOverviewBlocks } from './HomesteadDetailSections'
import { KeyValueGrid } from './KeyValueGrid'
import { ModuleIcon } from './ModuleIcon'
import { StatePanel } from './StatePanel'
import { ElementBadge, RarityThumb } from './WikiBadges'
import { WikiSection } from './WikiSection'

interface DetailPageShellProps {
  module: WikiModuleKey
  entry?: AnyWikiEntry
  slug?: string
  tab?: string
}

interface DetailPageContentProps {
  module: WikiModuleKey
  entry: AnyWikiEntry
  tab?: string
}

function DetailPageContent({ module, entry, tab }: DetailPageContentProps) {
  const { locale, t, localePath } = useI18n()
  const navigate = useNavigate()
  const moduleText = t.modules[module]
  const modulePath = getModulePath(module)
  const title = resolveLocalizedText(entry.name, locale) ?? ''
  const summary = resolveLocalizedText(entry.summary, locale) ?? ''
  const seoImage =
    ('coverUrl' in entry && entry.coverUrl ? entry.coverUrl : undefined) ?? entry.iconUrl
  const seoBreadcrumbs = useMemo(
    () => [
      { name: t.site.name, path: '' },
      ...(module === 'eggs' ? [{ name: t.modules.kibo.title, path: 'kibo' }] : []),
      { name: moduleText.title, path: modulePath },
      { name: title, path: `${modulePath}/${entry.slug}` },
    ],
    [entry.slug, module, modulePath, moduleText.title, t.modules.kibo.title, t.site.name, title],
  )

  usePageSeo({
    title: `${title} · ${moduleText.title}`,
    description: summary || moduleText.description,
    path: `${modulePath}/${entry.slug}`,
    image: seoImage,
    breadcrumbs: seoBreadcrumbs,
  })

  const { infoboxRows, tabs } = useMemo(
    () => buildDetailConfig(entry, { locale, t, localePath }),
    [entry, locale, t, localePath],
  )

  const [portraitIdx, setPortraitIdx] = useState(0)
  const characterPortraits = entry.module === 'characters' ? (entry.portraits ?? []) : []
  const kiboPortraits =
    entry.module === 'kibo' && entry.iconUrl && entry.variant?.shinyIconUrl
      ? [
          { key: 'normal', label: t.detail.kiboNormalForm, iconUrl: entry.iconUrl },
          { key: 'shiny', label: t.detail.kiboShinyForm, iconUrl: entry.variant.shinyIconUrl },
        ]
      : []
  const activePortraitUrl =
    characterPortraits[portraitIdx]?.iconUrl ??
    kiboPortraits[portraitIdx]?.iconUrl ??
    (entry.module === 'equipment' ? (entry.largeIconUrl ?? entry.iconUrl) : entry.iconUrl)
  const isCharacter = entry.module === 'characters'
  const isSoulessence = entry.module === 'soulessences'
  const isGacha = entry.module === 'gacha'

  const overviewContent = (
    <div className="stack-lg">
      {(isSoulessence || isGacha) && entry.coverUrl && (
        <div className="wiki-card-cover">
          <img src={entry.coverUrl} alt={title} />
        </div>
      )}

      <div className="row" style={{ alignItems: 'flex-start', gap: 24 }}>
        {activePortraitUrl && (
          <div className="stack-sm" style={{ alignItems: 'center', flexShrink: 0 }}>
            <RarityThumb
              entry={entry}
              src={activePortraitUrl}
              size={isCharacter || isSoulessence ? 176 : 128}
              padding={isCharacter ? 0 : 12}
            />
            {characterPortraits.length > 1 && (
              <ButtonGroup
                variant="outlined"
                selection="single"
                required
                value={String(portraitIdx)}
                onChange={(e) => {
                  if (typeof e.detail.value === 'string') setPortraitIdx(Number(e.detail.value))
                }}
              >
                {characterPortraits.map((p, idx) => (
                  <ButtonGroupItem key={p.clothingId} value={String(idx)} label={`#${idx + 1}`} />
                ))}
              </ButtonGroup>
            )}
            {kiboPortraits.length > 1 && (
              <ButtonGroup
                variant="outlined"
                selection="single"
                required
                value={String(portraitIdx)}
                onChange={(e) => {
                  if (typeof e.detail.value === 'string') setPortraitIdx(Number(e.detail.value))
                }}
              >
                {kiboPortraits.map((p, idx) => (
                  <ButtonGroupItem key={p.key} value={String(idx)} label={p.label} />
                ))}
              </ButtonGroup>
            )}
          </div>
        )}

        <div className="stack" style={{ minWidth: 260, flex: 1 }}>
          {summary && <p className="muted t-body-md pre-line">{summary}</p>}
          {infoboxRows.length > 0 && (
            <WikiSection title={t.detail.infoboxTitle}>
              <KeyValueGrid items={infoboxRows} columns={2} variant="rows" />
            </WikiSection>
          )}
        </div>
      </div>

      {(isCharacter || isSoulessence) && <GachaSourcesBlock targetId={entry.id} />}

      {entry.module === 'equipment' && <EquipmentOverviewBlocks entry={entry} />}

      {entry.module === 'equipment' && <EquipmentSourcesBlock entry={entry} />}

      {(entry.module === 'soulessences' || entry.module === 'kibo' || entry.module === 'equipment') && (
        <RecommendedCharactersSection entry={entry} />
      )}

      {entry.module === 'gacha' && <GachaOverviewTab entry={entry} />}

      {entry.module === 'homestead' && <HomesteadOverviewBlocks entry={entry} />}
    </div>
  )

  const allTabs: DetailTabSection[] = [
    { key: 'overview', label: t.detail.overviewTab, content: overviewContent },
    ...tabs,
  ]
  const currentTab = (tab ? allTabs.find((item) => item.key === tab) : undefined) ?? allTabs[0]

  const dungeonSubPage =
    entry.module === 'dungeons' ? getDungeonSubPageForCategory(entry.category) : undefined
  const homesteadSubPage =
    entry.module === 'homestead' ? getHomesteadSubPageForEntry(entry) : undefined

  const headerBreadcrumbs: BreadcrumbItem[] = [
    { label: t.nav.home, to: localePath() },
    ...(module === 'eggs' ? [{ label: t.modules.kibo.title, to: localePath('kibo') }] : []),
    { label: moduleText.title, to: localePath(modulePath) },
    ...(dungeonSubPage
      ? [
          {
            label: t.dungeonSubPages[dungeonSubPage.key].title,
            to: localePath(`dungeons/${dungeonSubPage.path}`),
          },
        ]
      : []),
    ...(homesteadSubPage
      ? [
          {
            label: t.homesteadSubPages[homesteadSubPage.key].title,
            to: localePath(`homestead/${homesteadSubPage.path}`),
          },
        ]
      : []),
    { label: title },
  ]

  return (
    <div className="stack-lg">
      <DetailHeader
        breadcrumbs={headerBreadcrumbs}
        leading={
          entry.iconUrl ? (
            <RarityThumb entry={entry} size={64} />
          ) : (
            <span className="icon-box" style={{ width: 48, height: 48 }}>
              <ModuleIcon module={module} size={24} />
            </span>
          )
        }
        eyebrow={moduleText.category}
        badges={
          'elements' in entry && entry.elements
            ? entry.elements.map((el) => <ElementBadge key={el} element={el} />)
            : undefined
        }
        title={title}
        tabs={
          <Tabs
            scrollable
            aria-label="Entry sections"
            value={currentTab.key}
            onChange={(e) => {
              const key = e.detail.value
              if (!key) return
              navigate(
                key === 'overview'
                  ? localePath(`${modulePath}/${entry.slug}`)
                  : localePath(`${modulePath}/${entry.slug}/${key}`),
              )
            }}
          >
            {allTabs.map((tabItem) => (
              <Tab key={tabItem.key} value={tabItem.key} label={tabItem.label} />
            ))}
          </Tabs>
        }
      />

      {allTabs.map((tabItem) => (
        <div
          key={tabItem.key}
          role="tabpanel"
          hidden={tabItem.key !== currentTab.key}
        >
          {tabItem.content}
        </div>
      ))}
    </div>
  )
}

function DetailNotFoundState({ module, slug }: { module: WikiModuleKey; slug?: string }) {
  const { t, localePath } = useI18n()
  const navigate = useNavigate()
  const modulePath = getModulePath(module)

  usePageSeo({
    title: t.detail.notFoundTitle,
    description: t.detail.notFoundDescription,
    path: slug ? `${modulePath}/${slug}` : modulePath,
    noindex: true,
  })

  return (
    <StatePanel
      icon={<Layers size={28} />}
      title={t.detail.notFoundTitle}
      description={`${t.detail.notFoundDescription}${slug ? ` (${slug})` : ''}`}
      action={
        <Button variant="filled" onClick={() => navigate(localePath(modulePath))}>
          <span className="row-nowrap" style={{ gap: 6 }}>
            <ArrowLeft size={16} />
            <span>{t.detail.backToList}</span>
          </span>
        </Button>
      }
    />
  )
}

export function DetailPageShell({ module, entry, slug, tab }: DetailPageShellProps) {
  if (!entry) {
    return <DetailNotFoundState module={module} slug={slug} />
  }

  return <DetailPageContent key={entry.id} module={module} entry={entry} tab={tab} />
}
