import { DataTable } from '@/components/wiki/DataTable'
import { formatStatValue, stripUnityRichText } from '@/components/wiki/detailTextUtils'
import { EntityLink } from '@/components/wiki/EntityLink'
import { SectionCard } from '@/components/wiki/SectionCard'
import { InlineEmpty } from '@/components/wiki/StatePanel'
import { ElementBadge, ItemStackList, StatIcon, TagPill } from '@/components/wiki/WikiBadges'
import { FieldGroup, WikiSection } from '@/components/wiki/WikiSection'
import { useI18n } from '@/contexts/I18nContext'
import { ITEM_BY_ID } from '@/data/indexes'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { KiboDnaEntry, KiboStarsoulNode } from '@/types/wiki'
import type { KiboSectionProps } from './shared'

interface DnaGroupSectionProps {
  title: string
  items: KiboDnaEntry[]
  dnaNameById: Map<number, KiboDnaEntry>
}

function DnaGroupSection({ title, items, dnaNameById }: DnaGroupSectionProps) {
  const { locale, t } = useI18n()
  if (items.length === 0) return null

  return (
    <WikiSection
      title={title}
      meta={
        <span className="muted mono num t-label-md">
          {formatMessage(t.detail.dnaCount, { count: items.length })}
        </span>
      }
    >
      <div className="grid-2">
        {items.map((dna) => {
          const fruitItem = dna.fruitItemId ? ITEM_BY_ID.get(dna.fruitItemId) : undefined
          const evoTarget = dna.evoDnaId ? dnaNameById.get(dna.evoDnaId) : undefined
          const desc = dna.description
            ? stripUnityRichText(resolveLocalizedText(dna.description, locale) ?? '')
            : ''
          return (
            <SectionCard
              key={dna.id}
              title={resolveLocalizedText(dna.name, locale) ?? undefined}
              rarity={dna.rarity}
              leading={
                dna.typeIconUrl ? (
                  <img
                    src={dna.typeIconUrl}
                    alt={resolveLocalizedText(dna.typeName, locale) ?? ''}
                    loading="lazy"
                    style={{ width: 20, height: 20, objectFit: 'contain', flexShrink: 0 }}
                  />
                ) : undefined
              }
              badges={dna.element ? <ElementBadge element={dna.element} /> : undefined}
              actions={
                <>
                  {dna.isRarity && <TagPill label={t.detail.kiboDnaRarityTag} tone="accent" />}
                  {dna.gradeScore !== undefined && (
                    <span className="md-pill mono num t-label-sm">
                      {t.detail.kiboGradeScore} {dna.gradeScore}
                    </span>
                  )}
                </>
              }
            >
              <div className="row" style={{ gap: 6 }}>
                {dna.typeName && <TagPill label={resolveLocalizedText(dna.typeName, locale)} />}
                {dna.talentDnaType !== undefined && (
                  <span className="muted mono num t-label-sm">#{dna.talentDnaType}</span>
                )}
                {dna.evoDnaId !== undefined && (
                  <span className="muted t-body-sm">
                    {t.detail.kiboDnaEvolvesTo}:{' '}
                    <strong>
                      {evoTarget ? resolveLocalizedText(evoTarget.name, locale) : `#${dna.evoDnaId}`}
                    </strong>
                  </span>
                )}
              </div>
              {desc && <p className="muted t-body-sm pre-line">{desc}</p>}
              {fruitItem && dna.fruitItemId && (
                <FieldGroup label={t.detail.kiboDnaFruit} layout="inline">
                  <EntityLink kind="item" id={dna.fruitItemId} />
                </FieldGroup>
              )}
            </SectionCard>
          )
        })}
      </div>
    </WikiSection>
  )
}

export function KiboDnaStarsoulTab({ entry }: KiboSectionProps) {
  const { locale, t } = useI18n()
  const innate = entry.innateDnas ?? []
  const special = entry.specialDnas ?? []
  const recommended = entry.recommendedDnas ?? []
  const dnaNameById = new Map<number, KiboDnaEntry>()
  for (const d of [...innate, ...special, ...recommended]) dnaNameById.set(d.id, d)
  const starsoulNodes = entry.starsoulNodes ?? []
  const starsoulItem = entry.starsoulItemId ? ITEM_BY_ID.get(entry.starsoulItemId) : undefined

  const hasDna = innate.length > 0 || special.length > 0 || recommended.length > 0
  const hasStarsoul = starsoulNodes.length > 0 || Boolean(starsoulItem)

  if (!hasDna && !hasStarsoul) return <InlineEmpty />

  const groups = new Map<number, KiboStarsoulNode[]>()
  for (const node of starsoulNodes) {
    const list = groups.get(node.group) ?? []
    list.push(node)
    groups.set(node.group, list)
  }

  return (
    <div className="stack-lg">
      {innate.length > 0 && (
        <DnaGroupSection title={t.detail.innateDna} items={innate} dnaNameById={dnaNameById} />
      )}
      {special.length > 0 && (
        <DnaGroupSection title={t.detail.specialDna} items={special} dnaNameById={dnaNameById} />
      )}
      {recommended.length > 0 && (
        <DnaGroupSection
          title={t.detail.recommendedDna}
          items={recommended}
          dnaNameById={dnaNameById}
        />
      )}

      {hasStarsoul && (
        <WikiSection
          title={t.detail.kiboStarsoulTree}
          level={hasDna ? 'major' : 'section'}
          meta={
            entry.starsoulId !== undefined ? (
              <TagPill label={`${t.detail.starsoul}: #${entry.starsoulId}`} />
            ) : undefined
          }
          actions={
            starsoulItem && entry.starsoulItemId ? (
              <FieldGroup label={t.detail.starsoulItem} layout="inline">
                <EntityLink kind="item" id={entry.starsoulItemId} />
              </FieldGroup>
            ) : undefined
          }
        >
          <div className="stack-lg">
            {[...groups.entries()].map(([groupId, nodes]) => {
              const unlockLv = nodes[0]?.unlockLevel ?? 0
              return (
                <div key={groupId} className="stack-sm">
                  <div className="row" style={{ gap: 8 }}>
                    <h3 className="t-title-sm">
                      {formatMessage(t.detail.kiboStarsoulStage, { group: groupId })}
                    </h3>
                    {unlockLv > 0 && (
                      <TagPill
                        label={formatMessage(t.detail.kiboStarsoulUnlock, { level: unlockLv })}
                      />
                    )}
                  </div>
                  <DataTable>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>{t.detail.kiboGrowthStats}</th>
                        <th>{t.detail.cost}</th>
                        <th>{t.detail.kiboStarsoulRefund}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {nodes.map((node) => {
                        const costItems = [
                          ...(node.costs ?? []),
                          ...(node.echoCost && entry.starsoulItemId
                            ? [{ itemId: entry.starsoulItemId, amount: node.echoCost }]
                            : []),
                        ]
                        const refundItems = [
                          ...(node.returnItems ?? []),
                          ...(node.returnEcho && entry.starsoulItemId
                            ? [{ itemId: entry.starsoulItemId, amount: node.returnEcho }]
                            : []),
                        ]
                        return (
                          <tr key={node.id}>
                            <td className="mono num" style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>
                              {formatMessage(t.detail.kiboStarsoulNode, { node: node.node })}
                            </td>
                            <td>
                              <div className="row" style={{ gap: 4 }}>
                                {node.statBonuses?.map((b) => (
                                  <span key={`${node.id}-${b.attrId}`} className="md-pill accent">
                                    <StatIcon attrId={b.attrId} size={12} />
                                    <span>{resolveLocalizedText(b.name, locale)}</span>
                                    <span className="mono num">+{formatStatValue(b)}</span>
                                  </span>
                                ))}
                                {node.skillGain !== undefined && node.skillGain > 0 && (
                                  <TagPill
                                    label={formatMessage(t.detail.kiboStarsoulSkillGain, {
                                      count: node.skillGain,
                                    })}
                                    tone="accent"
                                  />
                                )}
                                {!node.statBonuses?.length && !node.skillGain && (
                                  <span className="muted">—</span>
                                )}
                              </div>
                            </td>
                            <td>
                              {costItems.length > 0 ? (
                                <ItemStackList items={costItems} />
                              ) : (
                                <span className="muted">—</span>
                              )}
                            </td>
                            <td>
                              {refundItems.length > 0 ? (
                                <ItemStackList items={refundItems} />
                              ) : (
                                <span className="muted">—</span>
                              )}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </DataTable>
                </div>
              )
            })}
          </div>
        </WikiSection>
      )}
    </div>
  )
}
