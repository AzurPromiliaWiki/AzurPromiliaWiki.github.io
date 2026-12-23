import { ArrowLeft, ChevronRight, Layers } from 'lucide-react'
import { Button, ButtonGroup, ButtonGroupItem, Divider, Tab, Tabs } from 'material/react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { getDungeonSubPageForCategory } from '@/data/dungeonSections'
import { getHomesteadSubPageForEntry } from '@/data/homesteadSections'
import { usePageSeo } from '@/hooks/usePageSeo'
import { resolveLocalizedText } from '@/i18n'
import type { AnyWikiEntry, WikiModuleKey } from '@/types/wiki'
import { buildDetailConfig, type DetailTabSection } from './detail/buildDetailConfig'
import { DropSourcesBlock, GachaSourcesBlock, RecommendedCharactersSection } from './detail/SourceBlocks'
import { EquipmentOverviewBlocks } from './EquipmentDetailSections'
import { GachaOverviewTab } from './GachaDetailSections'
import { HomesteadOverviewBlocks } from './HomesteadDetailSections'
import { ModuleIcon } from './ModuleIcon'
import { ElementBadge, RarityThumb } from './WikiBadges'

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
  const title = resolveLocalizedText(entry.name, locale) ?? ''
  const summary = resolveLocalizedText(entry.summary, locale) ?? ''
  const seoImage =
    ('coverUrl' in entry && entry.coverUrl ? entry.coverUrl : undefined) ?? entry.iconUrl
  const breadcrumbs = useMemo(
    () => [
      { name: t.site.name, path: '' },
      { name: moduleText.title, path: module },
      { name: title, path: `${module}/${entry.slug}` },
    ],
    [entry.slug, module, moduleText.title, t.site.name, title],
  )

  usePageSeo({
    title: `${title} · ${moduleText.title}`,
    description: summary || moduleText.description,
    path: `${module}/${entry.slug}`,
    image: seoImage,
    breadcrumbs,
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
        <div className="thumb" style={{ borderRadius: 14, background: '#111' }}>
          <img src={entry.coverUrl} alt={title} style={{ maxHeight: 420, objectFit: 'cover', objectPosition: 'top' }} />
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
          {summary && <p className="muted pre-line" style={{ fontSize: 14, lineHeight: 1.7 }}>{summary}</p>}
          {infoboxRows.length > 0 && (
            <div>
              <div className="nav-group-label" style={{ padding: 0, marginBottom: 4 }}>{t.detail.infoboxTitle}</div>
              <dl className="grid-2" style={{ margin: 0, columnGap: 28, rowGap: 0 }}>
                {infoboxRows.map((row) => (
                  <div key={row.label} className="infobox-row">
                    <dt className="muted" style={{ flexShrink: 0 }}>{row.label}</dt>
                    <dd style={{ margin: 0, textAlign: 'right', fontWeight: 500 }}>{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {(isCharacter || isSoulessence) && <GachaSourcesBlock targetId={entry.id} />}

      {entry.module === 'equipment' && <EquipmentOverviewBlocks entry={entry} />}

      {entry.module === 'equipment' && <DropSourcesBlock refId={entry.id} obtainWay={entry.obtainWay} />}

      {(entry.module === 'soulessences' || entry.module === 'kibo' || entry.module === 'equipment') && (
        <RecommendedCharactersSection entry={entry} />
      )}

      {entry.module === 'gacha' && (
        <>
          <Divider />
          <GachaOverviewTab entry={entry} />
        </>
      )}

      {entry.module === 'homestead' && (
        <>
          <Divider />
          <HomesteadOverviewBlocks entry={entry} />
        </>
      )}
    </div>
  )

  const allTabs: DetailTabSection[] = [
    { key: 'overview', label: t.detail.overviewTab, content: overviewContent },
    ...tabs,
  ]
  const currentTab = (tab ? allTabs.find((item) => item.key === tab) : undefined) ?? allTabs[0]

  const dungeonSubPage = entry.module === 'dungeons' ? getDungeonSubPageForCategory(entry.category) : undefined
  const homesteadSubPage = entry.module === 'homestead' ? getHomesteadSubPageForEntry(entry) : undefined

  return (
    <div className="stack-lg">
      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <Link to={localePath()}>{t.nav.home}</Link>
        <ChevronRight size={14} />
        <Link to={localePath(module)}>{moduleText.title}</Link>
        {dungeonSubPage && (
          <>
            <ChevronRight size={14} />
            <Link to={localePath(`dungeons/${dungeonSubPage.path}`)}>
              {t.dungeonSubPages[dungeonSubPage.key].title}
            </Link>
          </>
        )}
        {homesteadSubPage && (
          <>
            <ChevronRight size={14} />
            <Link to={localePath(`homestead/${homesteadSubPage.path}`)}>
              {t.homesteadSubPages[homesteadSubPage.key].title}
            </Link>
          </>
        )}
        <ChevronRight size={14} />
        <span>{title}</span>
      </nav>

      <div>
        <div className="row-nowrap" style={{ paddingBottom: 16, alignItems: 'flex-start', gap: 16 }}>
          {entry.iconUrl ? (
            <RarityThumb entry={entry} size={64} />
          ) : (
            <span className="icon-box" style={{ width: 48, height: 48 }}>
              <ModuleIcon module={module} size={24} />
            </span>
          )}
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="row" style={{ gap: 8 }}>
              <span className="primary-text" style={{ fontSize: 12, lineHeight: '16px', fontWeight: 500, letterSpacing: '0.5px' }}>{moduleText.category}</span>
              {'elements' in entry && entry.elements?.map((el) => <ElementBadge key={el} element={el} />)}
            </div>
            <h1 style={{ fontSize: 28, lineHeight: '36px', fontWeight: 400, marginTop: 4 }}>{title}</h1>
          </div>
        </div>

        <Divider />

        <Tabs
          scrollable
          aria-label="Entry sections"
          value={currentTab.key}
          onChange={(e) => {
            const key = e.detail.value
            if (!key) return
            navigate(key === 'overview' ? localePath(`${module}/${entry.slug}`) : localePath(`${module}/${entry.slug}/${key}`))
          }}
        >
          {allTabs.map((tabItem) => (
            <Tab key={tabItem.key} value={tabItem.key} label={tabItem.label} />
          ))}
        </Tabs>
        <Divider />
      </div>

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

  usePageSeo({
    title: t.detail.notFoundTitle,
    description: t.detail.notFoundDescription,
    path: slug ? `${module}/${slug}` : module,
    noindex: true,
  })

  return (
    <div className="stack" style={{ alignItems: 'center', textAlign: 'center', padding: '56px 16px' }}>
      <span className="icon-box" style={{ width: 56, height: 56 }}>
        <Layers size={28} />
      </span>
      <h1 style={{ fontSize: 22, lineHeight: '28px', fontWeight: 400 }}>{t.detail.notFoundTitle}</h1>
      <p className="muted" style={{ fontSize: 14, lineHeight: '20px', maxWidth: 440 }}>
        {t.detail.notFoundDescription}{slug ? ` (${slug})` : ''}
      </p>
      <Button variant="filled" onClick={() => navigate(localePath(module))}>
        <span className="row-nowrap" style={{ gap: 6 }}>
          <ArrowLeft size={16} />
          <span>{t.detail.backToList}</span>
        </span>
      </Button>
    </div>
  )
}

export function DetailPageShell({ module, entry, slug, tab }: DetailPageShellProps) {
  if (!entry) {
    return <DetailNotFoundState module={module} slug={slug} />
  }

  return <DetailPageContent key={entry.id} module={module} entry={entry} tab={tab} />
}
