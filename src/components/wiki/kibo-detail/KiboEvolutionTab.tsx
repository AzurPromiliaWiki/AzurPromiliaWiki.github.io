import { Divider } from 'material/react'
import { EntityLink } from '@/components/wiki/EntityLink'
import { KeyValueGrid, type KeyValueItem } from '@/components/wiki/KeyValueGrid'
import { SectionCard } from '@/components/wiki/SectionCard'
import { ItemStackList } from '@/components/wiki/WikiBadges'
import { FieldGroup, WikiSection } from '@/components/wiki/WikiSection'
import { useI18n } from '@/contexts/I18nContext'
import { CHARACTER_BY_ID, EGG_BY_ID, ITEM_BY_ID, KIBO_BY_ID } from '@/data/indexes'
import { formatMessage, resolveLocalizedText } from '@/i18n'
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
    <SectionCard sub>
      <FieldGroup label={label}>
        <div className="row" style={{ gap: 6 }}>
          {list.map((item) => {
            const qLabel =
              qLabels[String(item.quality)] ??
              formatMessage(t.detail.kiboTierLabel, { tier: item.quality })
            return (
              <span key={item.quality} className="md-pill t-label-sm">
                <span>{qLabel}</span>
                <span className="mono num">{Number(((item.weight / total) * 100).toFixed(3))}%</span>
              </span>
            )
          })}
        </div>
      </FieldGroup>
    </SectionCard>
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
  const visibleHabitats = (entry.habitats ?? [])
    .map((spot) => ({ spot, name: resolveLocalizedText(spot.name, locale) ?? '' }))
    .filter((item) => item.name.length > 0)

  const evoItems: KeyValueItem[] = []
  if (evo?.groupName) {
    evoItems.push({
      label: t.detail.evolutionFamily,
      value: resolveLocalizedText(evo.groupName, locale),
    })
  }
  if (evo?.levelNeed !== undefined) {
    evoItems.push({
      label: t.detail.evolutionLevel,
      value: <span className="mono num">Lv.{evo.levelNeed}</span>,
    })
  }
  if (evo?.fromId) {
    evoItems.push({
      label: t.detail.evolvesFrom,
      value: fromKibo ? (
        <EntityLink kind="kibo" id={evo.fromId} />
      ) : (
        <span className="muted">{evo.fromId}</span>
      ),
    })
  }
  if (nextKibos.length > 0) {
    evoItems.push({
      label: t.detail.evolvesTo,
      value: (
        <div className="row" style={{ gap: 6 }}>
          {nextKibos.map(({ id, kibo }) =>
            kibo ? (
              <EntityLink key={id} kind="kibo" id={id} />
            ) : (
              <span key={id} className="muted">
                {id}
              </span>
            ),
          )}
        </div>
      ),
    })
  }

  const catchItems: KeyValueItem[] = []
  if (entry.catchInfo?.hp !== undefined) {
    catchItems.push({
      label: t.detail.kiboCatchHp,
      value: <span className="mono num">{entry.catchInfo.hp.toLocaleString()}</span>,
    })
  }
  if (entry.catchInfo?.modulus !== undefined) {
    catchItems.push({
      label: t.detail.kiboCatchModulus,
      value: <span className="mono num">{entry.catchInfo.modulus.toLocaleString()}</span>,
    })
  }
  if (entry.catchInfo?.radianModulus !== undefined) {
    catchItems.push({
      label: t.detail.kiboCatchRadian,
      value: <span className="mono num">{entry.catchInfo.radianModulus.toLocaleString()}</span>,
    })
  }

  return (
    <div className="stack-lg">
      {entry.howToGet && (
        <WikiSection title={t.detail.howToGet}>
          <SectionCard>
            <p className="t-body-md">{resolveLocalizedText(entry.howToGet, locale)}</p>
          </SectionCard>
        </WikiSection>
      )}

      {entry.obtainedFromCharacters && entry.obtainedFromCharacters.length > 0 && (
        <WikiSection title={t.detail.kiboBondGiftFrom}>
          <SectionCard>
            <div className="row" style={{ gap: 8 }}>
              {entry.obtainedFromCharacters.map((link) => (
                <EntityLink
                  key={link.characterId}
                  kind="character"
                  id={link.characterId}
                  fallbackLabel={resolveLocalizedText(link.characterName, locale) ?? undefined}
                  suffix={(() => {
                    const unlockText = resolveLocalizedText(link.unlockDesc, locale)
                    return unlockText ? `· ${unlockText}` : undefined
                  })()}
                  link={CHARACTER_BY_ID.has(link.characterId)}
                />
              ))}
            </div>
          </SectionCard>
        </WikiSection>
      )}

      {entry.eggIds && entry.eggIds.length > 0 && (
        <WikiSection title={t.detail.kiboEggs}>
          <SectionCard>
            <div className="row" style={{ gap: 6 }}>
              {entry.eggIds.map((eggId) => {
                const egg = EGG_BY_ID.get(eggId)
                const totalWeight = egg
                  ? egg.hatchPool.reduce((sum, item) => sum + item.weight, 0)
                  : 0
                const poolItem = egg?.hatchPool.find((item) => item.kiboId === entry.id)
                const pct =
                  poolItem && totalWeight > 0
                    ? Number(((poolItem.weight / totalWeight) * 100).toFixed(2))
                    : undefined
                return (
                  <EntityLink
                    key={eggId}
                    kind="kiboEgg"
                    id={eggId}
                    suffix={pct !== undefined ? <span className="mono num">{pct}%</span> : undefined}
                  />
                )
              })}
            </div>
          </SectionCard>
        </WikiSection>
      )}

      {visibleHabitats.length > 0 && (
        <WikiSection title={t.detail.kiboHabitats}>
          <SectionCard>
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
                />
              ))}
            </div>
          </SectionCard>
        </WikiSection>
      )}

      {(entry.codexResearch?.dailyRefreshProb?.length ||
        entry.codexResearch?.onceRefreshProb?.length) && (
        <WikiSection title={t.detail.kiboRefreshProb}>
          <SectionCard>
            <div className="grid-2">
              {entry.codexResearch?.dailyRefreshProb &&
                entry.codexResearch.dailyRefreshProb.length > 0 && (
                  <RefreshProbList
                    label={t.detail.kiboDailyRefresh}
                    list={entry.codexResearch.dailyRefreshProb}
                  />
                )}
              {entry.codexResearch?.onceRefreshProb &&
                entry.codexResearch.onceRefreshProb.length > 0 && (
                  <RefreshProbList
                    label={t.detail.kiboOnceRefresh}
                    list={entry.codexResearch.onceRefreshProb}
                  />
                )}
            </div>
          </SectionCard>
        </WikiSection>
      )}

      {codexDropItems.length > 0 && (
        <WikiSection title={t.detail.kiboCodexDrops}>
          <SectionCard>
            <div className="row" style={{ gap: 6 }}>
              {codexDropItems.map(({ id }) => (
                <EntityLink key={id} kind="item" id={id} />
              ))}
            </div>
          </SectionCard>
        </WikiSection>
      )}

      {evo && (evoItems.length > 0 || (evo.items && evo.items.length > 0)) && (
        <WikiSection title={t.detail.evolutionTab}>
          <SectionCard>
            {evoItems.length > 0 && <KeyValueGrid items={evoItems} columns={2} variant="tiles" />}
            {evo.items && evo.items.length > 0 && (
              <>
                <Divider />
                <FieldGroup label={t.detail.evolutionItems}>
                  <ItemStackList items={evo.items} />
                </FieldGroup>
              </>
            )}
          </SectionCard>
        </WikiSection>
      )}

      {catchItems.length > 0 && (
        <WikiSection title={t.detail.kiboCatchParams}>
          <SectionCard>
            <KeyValueGrid items={catchItems} columns={4} variant="tiles" />
          </SectionCard>
        </WikiSection>
      )}
    </div>
  )
}
