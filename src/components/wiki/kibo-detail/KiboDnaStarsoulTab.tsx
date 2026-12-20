import { ChevronDown } from 'lucide-react'
import { Divider } from 'material/react'
import { useI18n } from '@/contexts/I18nContext'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import type { KiboDnaEntry, KiboStarsoulNode } from '@/types/wiki'
import { formatStatValue, stripUnityRichText } from '@/components/wiki/detailTextUtils'
import { ElementBadge, ItemPill, ItemStackList, RarityPill, StatIcon, TagPill } from '@/components/wiki/WikiBadges'
import { ITEM_BY_ID } from '@/data/indexes'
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
    <section className="stack-sm">
      <div className="row-between">
        <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{title}</h3>
        <span className="muted mono" style={{ fontSize: 12 }}>
          {formatMessage(t.detail.dnaCount, { count: items.length })}
        </span>
      </div>
      <div className="grid-2" style={{ gap: 10 }}>
        {items.map((dna) => {
          const fruitItem = dna.fruitItemId ? ITEM_BY_ID.get(dna.fruitItemId) : undefined
          const evoTarget = dna.evoDnaId ? dnaNameById.get(dna.evoDnaId) : undefined
          const desc = dna.description
            ? stripUnityRichText(resolveLocalizedText(dna.description, locale))
            : ''
          return (
            <div key={dna.id} className="surface-sub stack-sm" style={{ gap: 6 }}>
              <div className="row-between" style={{ gap: 6 }}>
                <div className="row" style={{ gap: 6, minWidth: 0 }}>
                  {dna.typeIconUrl && (
                    <img
                      src={dna.typeIconUrl}
                      alt={dna.typeName ? resolveLocalizedText(dna.typeName, locale) : ''}
                      loading="lazy"
                      style={{ width: 20, height: 20, objectFit: 'contain', flexShrink: 0 }}
                    />
                  )}
                  <strong style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500 }}>{resolveLocalizedText(dna.name, locale)}</strong>
                  {dna.element && <ElementBadge element={dna.element} />}
                </div>
                <div className="row" style={{ gap: 4, flexShrink: 0 }}>
                  {dna.isRarity && <TagPill label={t.detail.kiboDnaRarityTag} tone="accent" />}
                  {dna.rarity !== undefined && <RarityPill rarity={dna.rarity} />}
                  {dna.gradeScore !== undefined && (
                    <span className="md-pill mono" style={{ fontSize: 11 }}>
                      {t.detail.kiboGradeScore} {dna.gradeScore}
                    </span>
                  )}
                </div>
              </div>
              <div className="row" style={{ gap: 6 }}>
                {dna.typeName && <TagPill label={resolveLocalizedText(dna.typeName, locale)} />}
                {dna.talentDnaType !== undefined && (
                  <span className="muted mono" style={{ fontSize: 11 }}>#{dna.talentDnaType}</span>
                )}
                {dna.evoDnaId !== undefined && (
                  <span className="muted" style={{ fontSize: 12, lineHeight: '16px' }}>
                    {t.detail.kiboDnaEvolvesTo}:{' '}
                    <strong>{evoTarget ? resolveLocalizedText(evoTarget.name, locale) : `#${dna.evoDnaId}`}</strong>
                  </span>
                )}
              </div>
              {desc && <p className="muted pre-line" style={{ fontSize: 12, lineHeight: 1.55 }}>{desc}</p>}
              {fruitItem && (
                <div className="row" style={{ gap: 6 }}>
                  <span className="muted" style={{ fontSize: 12, lineHeight: '16px' }}>{t.detail.kiboDnaFruit}:</span>
                  <ItemPill item={fruitItem} />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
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

  if (!hasDna && !hasStarsoul) return <p className="muted">{t.detail.noExtraData}</p>

  const groups = new Map<number, KiboStarsoulNode[]>()
  for (const node of starsoulNodes) {
    const list = groups.get(node.group) ?? []
    list.push(node)
    groups.set(node.group, list)
  }

  return (
    <div className="stack-lg">
      {innate.length > 0 && <DnaGroupSection title={t.detail.innateDna} items={innate} dnaNameById={dnaNameById} />}
      {special.length > 0 && <DnaGroupSection title={t.detail.specialDna} items={special} dnaNameById={dnaNameById} />}
      {recommended.length > 0 && <DnaGroupSection title={t.detail.recommendedDna} items={recommended} dnaNameById={dnaNameById} />}

      {hasStarsoul && (
        <section className="stack">
          {hasDna && <Divider />}
          <div className="row-between">
            <div className="row" style={{ gap: 8 }}>
              <h2 style={{ fontSize: 16 }}>{t.detail.kiboStarsoulTree}</h2>
              {entry.starsoulId !== undefined && (
                <TagPill label={`${t.detail.starsoul}: #${entry.starsoulId}`} />
              )}
            </div>
            {starsoulItem && (
              <div className="row" style={{ gap: 6 }}>
                <span className="muted" style={{ fontSize: 12 }}>{t.detail.starsoulItem}:</span>
                <ItemPill item={starsoulItem} />
              </div>
            )}
          </div>

          <div className="stack">
            {[...groups.entries()].map(([groupId, nodes]) => {
              const unlockLv = nodes[0]?.unlockLevel ?? 0
              return (
                <details key={groupId} className="md-accordion" open={groupId <= 2}>
                  <summary>
                    <span className="row" style={{ gap: 8 }}>
                      <strong>{formatMessage(t.detail.kiboStarsoulStage, { group: groupId })}</strong>
                      {unlockLv > 0 && (
                        <TagPill label={formatMessage(t.detail.kiboStarsoulUnlock, { level: unlockLv })} />
                      )}
                    </span>
                    <ChevronDown size={15} />
                  </summary>
                  <div className="md-accordion-body" style={{ padding: 0 }}>
                    <div className="table-wrap" style={{ border: 'none', borderRadius: 0 }}>
                      <table className="md-table">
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
                                <td className="mono" style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>
                                  {formatMessage(t.detail.kiboStarsoulNode, { node: node.node })}
                                </td>
                                <td>
                                  <div className="row" style={{ gap: 4 }}>
                                    {node.statBonuses?.map((b) => (
                                      <span key={`${node.id}-${b.attrId}`} className="md-pill accent">
                                        <StatIcon attrId={b.attrId} size={12} />
                                        <span>{resolveLocalizedText(b.name, locale)}</span>
                                        <span className="mono">+{formatStatValue(b)}</span>
                                      </span>
                                    ))}
                                    {node.skillGain !== undefined && node.skillGain > 0 && (
                                      <TagPill
                                        label={formatMessage(t.detail.kiboStarsoulSkillGain, { count: node.skillGain })}
                                        tone="accent"
                                      />
                                    )}
                                    {!node.statBonuses?.length && !node.skillGain && <span className="muted">—</span>}
                                  </div>
                                </td>
                                <td>
                                  {costItems.length > 0 ? <ItemStackList items={costItems} /> : <span className="muted">—</span>}
                                </td>
                                <td>
                                  {refundItems.length > 0 ? <ItemStackList items={refundItems} /> : <span className="muted">—</span>}
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </details>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
