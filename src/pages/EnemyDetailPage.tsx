import { ShieldAlert } from 'lucide-react'
import { Button } from 'material/react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { DataTable } from '@/components/wiki/DataTable'
import { DetailHeader } from '@/components/wiki/DetailHeader'
import { EntityLink } from '@/components/wiki/EntityLink'
import { KeyValueGrid, type KeyValueItem } from '@/components/wiki/KeyValueGrid'
import { SectionCard } from '@/components/wiki/SectionCard'
import { InlineEmpty, StatePanel } from '@/components/wiki/StatePanel'
import { ElementBadge, TagPill } from '@/components/wiki/WikiBadges'
import { WikiSection } from '@/components/wiki/WikiSection'
import { useI18n } from '@/contexts/I18nContext'
import { loadEnemies } from '@/data/enemies'
import { buildExploreAreaSlug } from '@/data/explore'
import { usePageSeo } from '@/hooks/usePageSeo'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { EnemyEntry, EnemyTypeCode } from '@/types/enemy'
import type { ExploreMarkerCategory } from '@/types/explore'

export function EnemyDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { locale, t, localePath } = useI18n()
  const navigate = useNavigate()

  const [enemies, setEnemies] = useState<EnemyEntry[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    loadEnemies()
      .then((list) => {
        if (!cancelled) {
          setEnemies(list)
          setLoading(false)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(String(err))
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  const enemy = useMemo(() => {
    if (!slug) return undefined
    return enemies.find((e) => e.slug === slug || String(e.enemyId) === slug)
  }, [enemies, slug])

  const enemyName = enemy ? resolveLocalizedText(enemy.name, locale) ?? `#${enemy.enemyId}` : ''
  const enemyDesc = enemy ? resolveLocalizedText(enemy.desc, locale) : undefined
  const handbookDesc = enemy?.handbook?.desc
    ? resolveLocalizedText(enemy.handbook.desc, locale)
    : undefined

  usePageSeo({
    title: enemyName || t.modules.enemies.title,
    description: enemyDesc || t.modules.enemies.description,
    path: `enemies/${slug ?? ''}`,
  })

  const getTypeLabel = (code: EnemyTypeCode): string => {
    if (code === 1) return t.enemies.types.boss
    if (code === 2) return t.enemies.types.elite
    return t.enemies.types.normal
  }

  const getCategoryLabel = (cat: string): string => {
    const map = t.explore.categories as Record<string, string>
    return map[cat as ExploreMarkerCategory] ?? cat
  }

  if (error) {
    return (
      <StatePanel
        icon={<ShieldAlert size={26} />}
        title={t.enemies.loadError}
        description={error}
      />
    )
  }

  if (loading) {
    return (
      <div className="muted t-body-md" style={{ padding: 24 }}>
        {t.enemies.loading}
      </div>
    )
  }

  if (!enemy) {
    return (
      <StatePanel
        icon={<ShieldAlert size={26} />}
        title={t.enemies.notFound}
        description={t.enemies.notFoundDesc}
        action={
          <Button variant="filled" onClick={() => navigate(localePath('enemies'))}>
            {t.modules.enemies.title}
          </Button>
        }
      />
    )
  }

  const overviewItems: KeyValueItem[] = [
    {
      label: t.enemies.fields.enemyId,
      value: <span className="mono">{enemy.enemyId}</span>,
    },
    {
      label: t.enemies.fields.enemyType,
      value: getTypeLabel(enemy.enemyType),
    },
    {
      label: t.enemies.fields.elements,
      value:
        enemy.elements.length > 0 ? (
          <div className="row" style={{ gap: 6, justifyContent: 'flex-end' }}>
            {enemy.elements.map((el) => (
              <span key={el} className="row-nowrap" style={{ gap: 4, alignItems: 'center' }}>
                <ElementBadge element={el} />
                <span>{t.elements[el]}</span>
              </span>
            ))}
          </div>
        ) : (
          <span className="muted">—</span>
        ),
    },
    {
      label: t.enemies.fields.hpBarType,
      value: <span className="num">{enemy.hpBarType}</span>,
    },
    {
      label: t.enemies.fields.breakPoint,
      value: <span className="num">{enemy.breakPoint}</span>,
    },
    {
      label: t.enemies.fields.unitId,
      value: <span className="mono">{enemy.unitId}</span>,
    },
    {
      label: t.enemies.fields.propertyId,
      value: <span className="mono">{enemy.propertyId}</span>,
    },
    ...(enemy.moveType !== undefined
      ? [
          {
            label: t.enemies.fields.moveType,
            value: <span className="num">{enemy.moveType}</span>,
          },
        ]
      : []),
    ...(enemy.kiboSlug
      ? [
          {
            label: t.enemies.fields.linkedKibo,
            value: <EntityLink kind="kibo" id={enemy.kiboSlug} />,
          },
        ]
      : []),
    {
      label: t.enemies.fields.spawnTotal,
      value: <span className="num">{enemy.spawnCount}</span>,
    },
  ]

  return (
    <div className="stack">
      <DetailHeader
        breadcrumbs={[
          { label: t.nav.home, to: localePath() },
          { label: t.modules.enemies.title, to: localePath('enemies') },
          { label: enemyName },
        ]}
        leading={
          <div
            className="thumb"
            style={{
              width: 72,
              height: 72,
              padding: enemy.iconUrl ? 6 : 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {enemy.iconUrl ? (
              <img
                src={enemy.iconUrl}
                alt={enemyName}
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            ) : (
              <ShieldAlert size={30} className="muted" aria-hidden="true" />
            )}
          </div>
        }
        eyebrow={`${t.modules.enemies.title} · #${enemy.enemyId}`}
        badges={
          <>
            <TagPill
              label={getTypeLabel(enemy.enemyType)}
              tone={enemy.enemyType === 1 ? 'accent' : 'neutral'}
            />
            {enemy.elements.map((el) => (
              <ElementBadge key={el} element={el} />
            ))}
            {enemy.handbook && (
              <TagPill label={t.enemies.handbookBadge} tone="accent" />
            )}
          </>
        }
        title={enemyName}
        subtitle={enemyDesc ?? undefined}
      />

      <WikiSection title={t.enemies.overviewTitle}>
        <SectionCard>
          <KeyValueGrid items={overviewItems} columns={2} />
        </SectionCard>
      </WikiSection>

      {handbookDesc && handbookDesc !== enemyDesc && (
        <WikiSection title={t.enemies.handbookDescTitle}>
          <SectionCard>
            <p className="t-body-md pre-line">{handbookDesc}</p>
          </SectionCard>
        </WikiSection>
      )}

      {enemy.skills && enemy.skills.length > 0 && (
        <WikiSection
          title={formatMessage(t.enemies.skillsTitle, { count: enemy.skills.length })}
        >
          <DataTable>
            <thead>
              <tr>
                <th>{t.enemies.colSlot}</th>
                <th>{t.enemies.colSkillName}</th>
                <th>{t.enemies.colSkillElement}</th>
                <th>{t.enemies.colSkillId}</th>
              </tr>
            </thead>
            <tbody>
              {enemy.skills.map((skill) => (
                <tr key={skill.skillId}>
                  <td className="mono muted">{skill.slot}</td>
                  <td className="t-body-md">
                    {resolveLocalizedText(skill.name, locale) ?? `#${skill.skillId}`}
                  </td>
                  <td>
                    {skill.element ? (
                      <span className="row-nowrap" style={{ gap: 4, alignItems: 'center' }}>
                        <ElementBadge element={skill.element} />
                        <span>{t.elements[skill.element]}</span>
                      </span>
                    ) : (
                      <span className="muted">—</span>
                    )}
                  </td>
                  <td className="mono muted">{skill.skillId}</td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        </WikiSection>
      )}

      <WikiSection
        title={formatMessage(t.enemies.spawnsTitle, { count: enemy.spawnCount })}
      >
        {!enemy.spawns || enemy.spawns.length === 0 ? (
          <InlineEmpty message={t.enemies.noSpawns} />
        ) : (
          <DataTable>
            <thead>
              <tr>
                <th>{t.enemies.colMap}</th>
                <th>{t.enemies.colCategory}</th>
                <th>{t.enemies.colCount}</th>
              </tr>
            </thead>
            <tbody>
              {enemy.spawns.map((spawn, idx) => {
                const sceneName =
                  resolveLocalizedText(spawn.sceneName, locale) ?? String(spawn.sceneId)
                const regionName = spawn.regionName
                  ? resolveLocalizedText(spawn.regionName, locale)
                  : undefined
                const label = regionName ? `${sceneName} · ${regionName}` : sceneName
                const areaSlug = buildExploreAreaSlug(spawn.sceneId, spawn.regionId)
                const route = `explore/${areaSlug}/${spawn.category}`
                return (
                  <tr key={`${spawn.sceneId}-${spawn.regionId ?? 0}-${spawn.category}-${idx}`}>
                    <td>
                      <EntityLink
                        kind="map"
                        id={label}
                        label={label}
                        route={route}
                      />
                    </td>
                    <td>
                      <TagPill label={getCategoryLabel(spawn.category)} />
                    </td>
                    <td className="num">{spawn.count}</td>
                  </tr>
                )
              })}
            </tbody>
          </DataTable>
        )}
      </WikiSection>
    </div>
  )
}
