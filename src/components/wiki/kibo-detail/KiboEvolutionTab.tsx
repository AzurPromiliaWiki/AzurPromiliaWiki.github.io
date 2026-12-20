import { Divider } from 'material/react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import { ItemPill, ItemStackList, RarityPill, TagPill } from '@/components/wiki/WikiBadges'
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
  const { locale, t, localePath } = useI18n()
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
            {entry.obtainedFromCharacters.map((link) => {
              const character = CHARACTER_BY_ID.get(link.characterId)
              const content = (
                <>
                  <strong>{resolveLocalizedText(link.characterName, locale)}</strong>
                  {link.unlockDesc && (
                    <span className="muted" style={{ fontSize: 12, lineHeight: '16px' }}>
                      · {resolveLocalizedText(link.unlockDesc, locale)}
                    </span>
                  )}
                </>
              )
              return character ? (
                <Link
                  key={link.characterId}
                  to={localePath(`characters/${character.slug}`)}
                  className="md-pill accent"
                >
                  {content}
                </Link>
              ) : (
                <span key={link.characterId} className="md-pill">
                  {content}
                </span>
              )
            })}
          </div>
        </div>
      )}

      {entry.sourceSummary && (
        <div className="surface-sub stack-sm" style={{ gap: 6 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.kiboSourceCounts}</div>
          <div className="grid-4" style={{ fontSize: 14, lineHeight: '20px' }}>
            <div>
              <div className="muted" style={{ fontSize: 12 }}>{t.detail.kiboWildSpawns}</div>
              <strong className="mono">{entry.sourceSummary.wildCount}</strong>
            </div>
            <div>
              <div className="muted" style={{ fontSize: 12 }}>{t.detail.kiboBossSpawns}</div>
              <strong className="mono">{entry.sourceSummary.bossCount}</strong>
            </div>
            <div>
              <div className="muted" style={{ fontSize: 12 }}>{t.detail.kiboFightSpawns}</div>
              <strong className="mono">{entry.sourceSummary.fightCount}</strong>
            </div>
          </div>
        </div>
      )}

      {entry.habitats && entry.habitats.length > 0 && (
        <div className="surface-sub stack-sm" style={{ gap: 6 }}>
          <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.kiboHabitats}</div>
          <div className="row" style={{ gap: 6 }}>
            {entry.habitats.map((spot) => (
              <TagPill
                key={spot.id}
                label={
                  spot.cityId
                    ? `${resolveLocalizedText(spot.name, locale)} (${formatMessage(t.detail.kiboCityId, { id: spot.cityId })})`
                    : resolveLocalizedText(spot.name, locale)
                }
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
            {codexDropItems.map(({ id, item }) => (
              <ItemPill key={id} item={item} fallbackLabel={id} />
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
                  <Link to={localePath(`kibo/${fromKibo.slug}`)} className="md-pill accent">
                    {resolveLocalizedText(fromKibo.name, locale)}
                  </Link>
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
                      <Link key={id} to={localePath(`kibo/${kibo.slug}`)} className="md-pill accent">
                        {resolveLocalizedText(kibo.name, locale)}
                      </Link>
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
