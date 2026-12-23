import { Divider } from 'material/react'
import { useI18n } from '@/contexts/I18nContext'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import { EntityLink } from '@/components/wiki/EntityLink'
import { ItemStackList } from '@/components/wiki/WikiBadges'
import { CHARACTER_BY_ID, EGG_BY_ID, ITEM_BY_ID, KIBO_BY_ID } from '@/data/indexes'
import type { KiboSectionProps } from './shared'

interface RefreshProbListProps {
  label: string
  list: Array<{ quality: number; weight: number }>
}

function RefreshProbList({ label, list }: RefreshProbListProps) {
  const { t } = useI18n()
  const total = list.reduce((sum, item) => sum + item.weight, 0) || 1
  const qLabels = t.detail.kiboQualityLabels as Record<string, string>
  return (
    <div className="surface stack-sm" style={{ gap: 6, padding: 10 }}>
      <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{label}</div>
      <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
        {list.map((item) => {
          const qLabel = qLabels[String(item.quality)] ?? formatMessage(t.detail.kiboTierLabel, { tier: item.quality })
          return (
            <span key={item.quality} className="md-pill" style={{ fontSize: 11 }}>
              <span>{qLabel}</span>
              <span className="mono">{Number(((item.weight / total) * 100).toFixed(3))}%</span>
            </span>
          )
        })}
      </div>
    </div>
  )
}

export function KiboEvolutionTab({ entry }: KiboSectionProps) {
  const { locale, t } = useI18n()
  const evo = entry.evolution
  const fromKibo = evo?.fromId ? KIBO_BY_ID.get(evo.fromId) : undefined
  const nextKibos = (evo?.nextIds ?? [])
    .map((id) => ({ id, kibo: KIBO_BY_ID.get(id) }))
    .filter((item) => item.id)

  const codexDropItems = (entry.codexDrops ?? []).map((id) => ({ id, item: ITEM_BY_ID.get(id) }))

  return (
    <div className="stack">
      {entry.howToGet && (
        <div className="surface-sub stack-sm" style={{ gap: 4 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.howToGet}</div>
          <p style={{ fontSize: 14 }}>{resolveLocalizedText(entry.howToGet, locale)}</p>
        </div>
      )}

      {entry.obtainedFromCharacters && entry.obtainedFromCharacters.length > 0 && (
        <div className="surface-sub stack-sm" style={{ gap: 6 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.kiboBondGiftFrom}</div>
          <div className="row" style={{ gap: 8 }}>
            {entry.obtainedFromCharacters.map((link) => (
              <EntityLink
                key={link.characterId}
                kind="character"
                id={link.characterId}
                fallbackLabel={resolveLocalizedText(link.characterName, locale) ?? undefined}
                suffix={
                  (() => {
                    const unlockText = resolveLocalizedText(link.unlockDesc, locale)
                    return unlockText ? `· ${unlockText}` : undefined
                  })()
                }
                link={CHARACTER_BY_ID.has(link.characterId)}
              />
            ))}
          </div>
        </div>
      )}

      {entry.eggIds && entry.eggIds.length > 0 && (
        <div className="surface-sub stack-sm" style={{ gap: 8 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.kiboEggs}</div>
          <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
            {entry.eggIds.map((eggId) => {
              const egg = EGG_BY_ID.get(eggId)
              const isDedicated = egg?.hatchPool.length === 1
              return (
                <EntityLink
                  key={eggId}
                  kind="kiboEgg"
                  id={eggId}
                  suffix={
                    egg && !isDedicated
                      ? formatMessage(t.detail.eggHatchCount, { count: egg.hatchPool.length })
                      : undefined
                  }
                />
              )
            })}
          </div>
        </div>
      )}

      {(() => {
        const visibleHabitats = (entry.habitats ?? [])
          .map((spot) => ({ spot, name: resolveLocalizedText(spot.name, locale) ?? '' }))
          .filter((item) => item.name.length > 0)
        if (visibleHabitats.length === 0) return null
        return (
          <div className="surface-sub stack-sm" style={{ gap: 6 }}>
            <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.kiboHabitats}</div>
            <div className="row" style={{ gap: 6 }}>
              {visibleHabitats.map(({ spot, name }) => (
                <EntityLink
                  key={spot.id}
                  kind="map"
                  id={String(spot.id)}
                  label={
                    spot.cityId
                      ? `${name} (${formatMessage(t.detail.kiboCityId, { id: spot.cityId })})`
                      : name
                  }
                  style={{ fontSize: 12 }}
                />
              ))}
            </div>
          </div>
        )
      })()}

      {(entry.codexResearch?.dailyRefreshProb?.length || entry.codexResearch?.onceRefreshProb?.length) && (
        <div className="surface-sub stack-sm" style={{ gap: 8 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.kiboRefreshProb}</div>
          <div className="grid-2" style={{ gap: 10 }}>
            {entry.codexResearch?.dailyRefreshProb && entry.codexResearch.dailyRefreshProb.length > 0 && (
              <RefreshProbList label={t.detail.kiboDailyRefresh} list={entry.codexResearch.dailyRefreshProb} />
            )}
            {entry.codexResearch?.onceRefreshProb && entry.codexResearch.onceRefreshProb.length > 0 && (
              <RefreshProbList label={t.detail.kiboOnceRefresh} list={entry.codexResearch.onceRefreshProb} />
            )}
          </div>
        </div>
      )}

      {codexDropItems.length > 0 && (
        <div className="surface-sub stack-sm" style={{ gap: 6 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.kiboCodexDrops}</div>
          <div className="row" style={{ gap: 6 }}>
            {codexDropItems.map(({ id }) => (
              <EntityLink key={id} kind="item" id={id} />
            ))}
          </div>
        </div>
      )}

      {evo && (
        <div className="surface-sub stack">
          <div className="grid-2" style={{ fontSize: 14, lineHeight: '20px' }}>
            {evo.groupName && (
              <div>
                <div className="muted" style={{ fontSize: 12 }}>{t.detail.evolutionFamily}</div>
                <strong>{resolveLocalizedText(evo.groupName, locale)}</strong>
              </div>
            )}
            {evo.levelNeed !== undefined && (
              <div>
                <div className="muted" style={{ fontSize: 12 }}>{t.detail.evolutionLevel}</div>
                <strong className="mono">Lv.{evo.levelNeed}</strong>
              </div>
            )}
            {evo.fromId && (
              <div>
                <div className="muted" style={{ fontSize: 12, marginBottom: 4 }}>{t.detail.evolvesFrom}</div>
                {fromKibo ? (
                  <EntityLink kind="kibo" id={evo.fromId} tone="accent" />
                ) : (
                  <span className="muted">{evo.fromId}</span>
                )}
              </div>
            )}
            {nextKibos.length > 0 && (
              <div>
                <div className="muted" style={{ fontSize: 12, marginBottom: 4 }}>{t.detail.evolvesTo}</div>
                <div className="row" style={{ gap: 6 }}>
                  {nextKibos.map(({ id, kibo }) =>
                    kibo ? (
                      <EntityLink key={id} kind="kibo" id={id} tone="accent" />
                    ) : (
                      <span key={id} className="muted">{id}</span>
                    ),
                  )}
                </div>
              </div>
            )}
          </div>
          {evo.items && evo.items.length > 0 && (
            <>
              <Divider />
              <div className="stack-sm" style={{ gap: 6 }}>
                <div className="muted" style={{ fontSize: 12 }}>{t.detail.evolutionItems}</div>
                <ItemStackList items={evo.items} />
              </div>
            </>
          )}
        </div>
      )}

      {entry.catchInfo && (
        <div className="surface-sub stack-sm">
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.kiboCatchParams}</div>
          <div className="grid-4" style={{ fontSize: 14, lineHeight: '20px' }}>
            {entry.catchInfo.hp !== undefined && (
              <div>
                <div className="muted" style={{ fontSize: 12 }}>{t.detail.kiboCatchHp}</div>
                <strong className="mono">{entry.catchInfo.hp.toLocaleString()}</strong>
              </div>
            )}
            {entry.catchInfo.modulus !== undefined && (
              <div>
                <div className="muted" style={{ fontSize: 12 }}>{t.detail.kiboCatchModulus}</div>
                <strong className="mono">{entry.catchInfo.modulus.toLocaleString()}</strong>
              </div>
            )}
            {entry.catchInfo.radianModulus !== undefined && (
              <div>
                <div className="muted" style={{ fontSize: 12 }}>{t.detail.kiboCatchRadian}</div>
                <strong className="mono">{entry.catchInfo.radianModulus.toLocaleString()}</strong>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
