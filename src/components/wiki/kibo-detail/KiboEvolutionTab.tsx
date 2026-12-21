import { Divider } from 'material/react'
import { useI18n } from '@/contexts/I18nContext'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import { EntityLink } from '@/components/wiki/EntityLink'
import { ItemStackList, RarityPill } from '@/components/wiki/WikiBadges'
import { CHARACTER_BY_ID, ITEM_BY_ID, KIBO_BY_ID } from '@/data/indexes'
import { formatDuration, type KiboSectionProps } from './shared'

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
                fallbackLabel={resolveLocalizedText(link.characterName, locale)}
                suffix={link.unlockDesc ? `· ${resolveLocalizedText(link.unlockDesc, locale)}` : undefined}
                link={CHARACTER_BY_ID.has(link.characterId)}
              />
            ))}
          </div>
        </div>
      )}

      {entry.sourceSummary && (() => {
        const ss = entry.sourceSummary
        const entryName = resolveLocalizedText(entry.name, locale)
        const formatArea = (mapName?: { zh?: string; ja?: string; en?: string }, regionName?: { zh?: string; ja?: string; en?: string }) => {
          const mapText = mapName ? resolveLocalizedText(mapName, locale) : ''
          const regText = regionName ? resolveLocalizedText(regionName, locale) : ''
          if (mapText && regText && mapText !== regText) return `${mapText} · ${regText}`
          return regText || mapText
        }
        return (
          <div className="surface-sub stack-sm" style={{ gap: 10 }}>
            <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.kiboSourceCounts}</div>

            <div className="stack-sm" style={{ gap: 6 }}>
              <div className="row" style={{ gap: 6, fontSize: 13 }}>
                <span className="muted">{t.detail.kiboWildSpawns}</span>
                <strong className="mono">{ss.wildCount}</strong>
              </div>
              {ss.wildRegions && ss.wildRegions.length > 0 && (
                <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                  {ss.wildRegions.map((reg) => {
                    const hasRegion = Boolean(reg.mapName && reg.name && resolveLocalizedText(reg.mapName, locale) !== resolveLocalizedText(reg.name, locale))
                    return (
                      <EntityLink
                        key={reg.regionId}
                        kind={hasRegion ? 'mapRegion' : 'map'}
                        id={String(reg.regionId)}
                        label={formatArea(reg.mapName, reg.name)}
                        count={reg.count}
                        style={{ fontSize: 12 }}
                      />
                    )
                  })}
                </div>
              )}
            </div>

            {ss.bossCount > 0 && (
              <div className="stack-sm" style={{ gap: 6 }}>
                <div className="row" style={{ gap: 6, fontSize: 13 }}>
                  <span className="muted">{t.detail.kiboBossSpawns}</span>
                  <strong className="mono">{ss.bossCount}</strong>
                </div>
                {ss.bossLocations && ss.bossLocations.length > 0 && (
                  <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                    {ss.bossLocations.map((boss) => {
                      const bossName = resolveLocalizedText(boss.name, locale)
                      const areaName = formatArea(boss.mapName, boss.regionName)
                      const hasRegion = Boolean(
                        boss.mapName &&
                          boss.regionName &&
                          resolveLocalizedText(boss.mapName, locale) !== resolveLocalizedText(boss.regionName, locale),
                      )
                      const label =
                        areaName && bossName && bossName !== entryName
                          ? `${bossName} · ${areaName}`
                          : (areaName || bossName)
                      return (
                        <EntityLink
                          key={boss.bossId}
                          kind={hasRegion ? 'mapRegion' : 'map'}
                          id={String(boss.bossId)}
                          label={label}
                          tone="accent"
                          style={{ fontSize: 12 }}
                        />
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            {ss.fightCount > 0 && (
              <div className="stack-sm" style={{ gap: 6 }}>
                <div className="row" style={{ gap: 6, fontSize: 13 }}>
                  <span className="muted">{t.detail.kiboFightSpawns}</span>
                  <strong className="mono">{ss.fightCount}</strong>
                </div>
                {ss.fightRegions && ss.fightRegions.length > 0 && (
                  <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                    {ss.fightRegions.map((reg) => {
                      const hasRegion = Boolean(reg.mapName && reg.name && resolveLocalizedText(reg.mapName, locale) !== resolveLocalizedText(reg.name, locale))
                      return (
                        <EntityLink
                          key={reg.regionId}
                          kind={hasRegion ? 'mapRegion' : 'map'}
                          id={String(reg.regionId)}
                          label={formatArea(reg.mapName, reg.name)}
                          count={reg.count}
                          style={{ fontSize: 12 }}
                        />
                      )
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )
      })()}

      {entry.habitats && entry.habitats.length > 0 && (
        <div className="surface-sub stack-sm" style={{ gap: 6 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.kiboHabitats}</div>
          <div className="row" style={{ gap: 6 }}>
            {entry.habitats.map((spot) => (
              <EntityLink
                key={spot.id}
                kind="map"
                id={String(spot.id)}
                label={
                  spot.cityId
                    ? `${resolveLocalizedText(spot.name, locale)} (${formatMessage(t.detail.kiboCityId, { id: spot.cityId })})`
                    : resolveLocalizedText(spot.name, locale)
                }
                style={{ fontSize: 12 }}
              />
            ))}
          </div>
        </div>
      )}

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

      {entry.eggs && entry.eggs.length > 0 && (
        <div className="surface-sub stack-sm" style={{ gap: 8 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.kiboEggs}</div>
          <div className="row" style={{ gap: 8 }}>
            {entry.eggs.map((egg) => (
              <div key={egg.id} className="surface row" style={{ padding: '6px 10px', gap: 8 }}>
                {egg.iconUrl && (
                  <img
                    src={egg.iconUrl}
                    alt={resolveLocalizedText(egg.name, locale)}
                    loading="lazy"
                    style={{ width: 28, height: 28, objectFit: 'contain' }}
                  />
                )}
                <div className="stack-sm" style={{ gap: 2 }}>
                  <strong style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500 }}>{resolveLocalizedText(egg.name, locale)}</strong>
                  <div className="row muted" style={{ gap: 6, fontSize: 12, lineHeight: '16px' }}>
                    {egg.rarity !== undefined && <RarityPill rarity={egg.rarity} />}
                    {egg.hatchSeconds !== undefined && (
                      <span>{t.detail.kiboHatchTime}: {formatDuration(egg.hatchSeconds, t)}</span>
                    )}
                  </div>
                  {egg.specialDesc && (
                    <span className="muted" style={{ fontSize: 12, lineHeight: '16px' }}>
                      {resolveLocalizedText(egg.specialDesc, locale)}
                    </span>
                  )}
                  {egg.probWeights && egg.probWeights.length > 0 && (() => {
                    const totalWeight = egg.probWeights.reduce((sum, pw) => sum + pw.weight, 0) || 1
                    const qLabels = t.detail.kiboQualityLabels as Record<string, string>
                    return (
                      <div className="row" style={{ gap: 4, flexWrap: 'wrap' }}>
                        {egg.probWeights.map((pw) => {
                          const qLabel = qLabels[String(pw.tier)] ?? formatMessage(t.detail.kiboTierLabel, { tier: pw.tier })
                          return (
                            <span key={pw.tier} className="md-pill" style={{ fontSize: 11, lineHeight: '16px' }}>
                              <span>{qLabel}</span>
                              <span className="mono">{Number(((pw.weight / totalWeight) * 100).toFixed(3))}%</span>
                            </span>
                          )
                        })}
                      </div>
                    )
                  })()}
                </div>
              </div>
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
