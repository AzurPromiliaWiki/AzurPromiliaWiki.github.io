import { Search, ShieldAlert, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/wiki/PageHeader'
import { InlineEmpty, StatePanel } from '@/components/wiki/StatePanel'
import { ElementBadge, TagPill } from '@/components/wiki/WikiBadges'
import { useI18n } from '@/contexts/I18nContext'
import { loadEnemies } from '@/data/enemies'
import { usePageSeo } from '@/hooks/usePageSeo'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { EnemyEntry, EnemyTypeCode } from '@/types/enemy'
import type { ElementKey } from '@/types/wiki'

const ENEMY_TYPE_OPTIONS: readonly EnemyTypeCode[] = [1, 2, 3] as const

const ELEMENT_FILTER_OPTIONS: readonly ElementKey[] = [
  'fire',
  'water',
  'wood',
  'wind',
  'thunder',
  'earth',
  'ice',
  'light',
  'dark',
] as const

export function EnemiesListPage() {
  const { locale, t, localePath } = useI18n()

  const [enemies, setEnemies] = useState<EnemyEntry[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [typeFilter, setTypeFilter] = useState<EnemyTypeCode | 'all'>('all')
  const [elementFilter, setElementFilter] = useState<ElementKey | 'all'>('all')

  usePageSeo({
    title: t.modules.enemies.title,
    description: t.modules.enemies.description,
    path: 'enemies',
  })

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

  const getTypeLabel = (code: EnemyTypeCode): string => {
    if (code === 1) return t.enemies.types.boss
    if (code === 2) return t.enemies.types.elite
    return t.enemies.types.normal
  }

  const filteredEnemies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return enemies.filter((e) => {
      if (typeFilter !== 'all' && e.enemyType !== typeFilter) return false
      if (elementFilter !== 'all' && !e.elements.includes(elementFilter)) return false
      if (!q) return true
      if (String(e.enemyId).includes(q)) return true
      const nm = (resolveLocalizedText(e.name, locale) ?? '').toLowerCase()
      if (nm.includes(q)) return true
      const desc = (resolveLocalizedText(e.desc, locale) ?? '').toLowerCase()
      if (desc.includes(q)) return true
      return false
    })
  }, [elementFilter, enemies, locale, searchQuery, typeFilter])

  const hasActiveFilters =
    typeFilter !== 'all' || elementFilter !== 'all' || searchQuery.trim().length > 0

  const resetFilters = () => {
    setTypeFilter('all')
    setElementFilter('all')
    setSearchQuery('')
  }

  return (
    <div className="stack">
      <PageHeader
        module="enemies"
        category={t.modules.enemies.category}
        title={t.modules.enemies.title}
        description={t.modules.enemies.description}
      />

      {error ? (
        <StatePanel
          icon={<ShieldAlert size={26} />}
          title={t.enemies.loadError}
          description={error}
        />
      ) : (
        <div className="stack">
          <div className="wiki-card stack-sm" style={{ padding: 16 }}>
            <div className="row" style={{ gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <label
                className="row-nowrap"
                style={{
                  flex: '1 1 240px',
                  maxWidth: 380,
                  gap: 8,
                  alignItems: 'center',
                  padding: '6px 12px',
                  borderRadius: 999,
                  border: '1px solid var(--mtrl-sys-color-outline-variant)',
                  background: 'var(--mtrl-sys-color-surface-container-low)',
                }}
              >
                <Search size={16} aria-hidden="true" className="muted" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(ev) => setSearchQuery(ev.target.value)}
                  placeholder={t.enemies.searchPlaceholder}
                  aria-label={t.enemies.searchPlaceholder}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    color: 'inherit',
                    fontSize: 14,
                  }}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label={t.filters.resetFilters}
                    style={{
                      display: 'inline-flex',
                      border: 'none',
                      background: 'transparent',
                      color: 'inherit',
                      cursor: 'pointer',
                      padding: 2,
                    }}
                  >
                    <X size={14} />
                  </button>
                )}
              </label>

              <span className="muted t-label-md num">
                {formatMessage(t.enemies.countSummary, { count: filteredEnemies.length })}
              </span>

              {hasActiveFilters && (
                <button
                  type="button"
                  className="md-pill"
                  onClick={resetFilters}
                  style={{ cursor: 'pointer' }}
                >
                  {t.filters.resetFilters}
                </button>
              )}
            </div>

            <div className="row" style={{ gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <span className="muted t-label-md" style={{ marginRight: 4 }}>
                {t.enemies.typeLabel}:
              </span>
              <button
                type="button"
                className={`md-pill${typeFilter === 'all' ? ' accent' : ''}`}
                onClick={() => setTypeFilter('all')}
                style={{ cursor: 'pointer' }}
              >
                {t.filters.filterAll}
              </button>
              {ENEMY_TYPE_OPTIONS.map((code) => (
                <button
                  key={code}
                  type="button"
                  className={`md-pill${typeFilter === code ? ' accent' : ''}`}
                  onClick={() => setTypeFilter(code)}
                  style={{ cursor: 'pointer' }}
                >
                  {getTypeLabel(code)}
                </button>
              ))}
            </div>

            <div className="row" style={{ gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <span className="muted t-label-md" style={{ marginRight: 4 }}>
                {t.filters.element}:
              </span>
              <button
                type="button"
                className={`md-pill${elementFilter === 'all' ? ' accent' : ''}`}
                onClick={() => setElementFilter('all')}
                style={{ cursor: 'pointer' }}
              >
                {t.filters.filterAll}
              </button>
              {ELEMENT_FILTER_OPTIONS.map((el) => (
                <button
                  key={el}
                  type="button"
                  className={`md-pill${elementFilter === el ? ' accent' : ''}`}
                  onClick={() => setElementFilter(el)}
                  style={{ cursor: 'pointer' }}
                >
                  <ElementBadge element={el} />
                  <span>{t.elements[el]}</span>
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="muted t-body-md" style={{ padding: 24 }}>
              {t.enemies.loading}
            </div>
          ) : filteredEnemies.length === 0 ? (
            <InlineEmpty message={t.enemies.emptySearch} />
          ) : (
            <div className="stack-sm">
              {filteredEnemies.map((enemy) => {
                const name = resolveLocalizedText(enemy.name, locale) ?? `#${enemy.enemyId}`
                const desc = resolveLocalizedText(enemy.desc, locale)
                return (
                  <Link
                    key={enemy.id}
                    to={localePath(`enemies/${enemy.slug}`)}
                    className="list-row"
                  >
                    <div
                      className="thumb"
                      style={{
                        width: 44,
                        height: 44,
                        padding: enemy.iconUrl ? 4 : 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {enemy.iconUrl ? (
                        <img
                          src={enemy.iconUrl}
                          alt={name}
                          loading="lazy"
                          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                        />
                      ) : (
                        <ShieldAlert size={20} className="muted" aria-hidden="true" />
                      )}
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                        <span className="t-title-sm">{name}</span>
                        <span className="mono muted" style={{ fontSize: 11 }}>
                          #{enemy.enemyId}
                        </span>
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
                        {enemy.kiboSlug && <TagPill label={t.enemies.catchableBadge} />}
                        {enemy.spawnCount > 0 && (
                          <TagPill
                            label={formatMessage(t.enemies.spawnCountBadge, {
                              count: enemy.spawnCount,
                            })}
                          />
                        )}
                      </div>
                      {desc && (
                        <p className="muted truncate t-body-sm" style={{ marginTop: 4 }}>
                          {desc}
                        </p>
                      )}
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
