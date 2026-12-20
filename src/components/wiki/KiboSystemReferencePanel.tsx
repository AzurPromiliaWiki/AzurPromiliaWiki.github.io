import { ChevronDown } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/contexts/I18nContext'
import { KIBO_LIST, KIBO_SYSTEM } from '@/data'
import { resolveLocalizedText } from '@/i18n'
import { ItemStackList, StatIcon, TagPill } from './WikiBadges'

const KIBO_BY_ID = new Map(KIBO_LIST.map((k) => [k.id, k]))

function parseRgb(raw?: string): string | undefined {
  if (!raw) return undefined
  const [r, g, b] = raw.split('|').map(Number)
  if (![r, g, b].every((n) => Number.isFinite(n))) return undefined
  return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`
}

export function KiboSystemReferencePanel() {
  const { locale, localePath, t } = useI18n()
  const sys = KIBO_SYSTEM

  return (
    <details className="md-accordion" style={{ marginTop: 24 }}>
      <summary>
        <span className="row" style={{ gap: 8 }}>
          <strong>{t.detail.kiboSystemRefTitle}</strong>
          <span className="muted" style={{ fontSize: 12 }}>{t.detail.kiboSystemRefToggle}</span>
        </span>
        <ChevronDown size={16} />
      </summary>
      <div className="md-accordion-body stack-lg">
        {/* 1. Favorability */}
        <section className="stack-sm">
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.kiboSysFavorability}</h3>
          <div className="table-wrap">
            <table className="md-table">
              <thead>
                <tr>
                  <th>{t.detail.level}</th>
                  <th>{t.detail.kiboExpLabel}</th>
                  <th>{t.detail.kiboSysInheritRatio}</th>
                  <th>{t.detail.kiboSysHeroBonus}</th>
                </tr>
              </thead>
              <tbody>
                {sys.favorability.map((row) => (
                  <tr key={row.level}>
                    <td className="mono" style={{ fontWeight: 600 }}>Lv.{row.level}</td>
                    <td className="mono">{row.exp > 0 ? row.exp.toLocaleString() : '—'}</td>
                    <td className="mono">{Number((row.inheritRatio / 100).toFixed(1))}%</td>
                    <td>
                      <div className="row" style={{ gap: 4 }}>
                        {row.heroBonuses?.map((b) => (
                          <span key={b.attrId} className="md-pill" style={{ fontSize: 12, lineHeight: '16px' }}>
                            <StatIcon attrId={b.attrId} size={12} />
                            <span>{resolveLocalizedText(b.name, locale)}</span>
                            <span className="mono">+{b.value.toLocaleString()}</span>
                          </span>
                        )) ?? '—'}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 2. DNA Chains */}
        <section className="stack-sm">
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.kiboSysDnaLinks}</h3>
          <div className="row" style={{ gap: 8 }}>
            {sys.dnaLinks.map((link) => (
              <span key={link.id} className="md-pill accent">
                <span>{resolveLocalizedText(link.name, locale)}</span>
                <span className="mono muted">{link.pattern.replaceAll('|', ' · ')}</span>
              </span>
            ))}
          </div>
        </section>

        {/* 3. Grades */}
        <section className="stack-sm">
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.kiboSysGrades}</h3>
          <div className="row" style={{ gap: 8 }}>
            {sys.grades.map((g) => (
              <div key={g.grade} className="surface-sub row" style={{ padding: '6px 10px', gap: 6 }}>
                {g.iconUrl && (
                  <img src={g.iconUrl} alt={g.grade} loading="lazy" style={{ width: 22, height: 22, objectFit: 'contain' }} />
                )}
                <strong>{g.grade}</strong>
                <span className="mono muted" style={{ fontSize: 12 }}>
                  {g.minScore.toLocaleString()}–{g.maxScore.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Egg Sizes & Catch Cards */}
        <div className="grid-2" style={{ gap: 16 }}>
          <section className="stack-sm">
            <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.kiboSysEggSizes}</h3>
            <div className="table-wrap">
              <table className="md-table">
                <tbody>
                  {sys.eggSizes.map((s) => (
                    <tr key={s.id}>
                      <td>{resolveLocalizedText(s.name, locale)}</td>
                      <td className="mono" style={{ textAlign: 'right' }}>
                        {Number((s.sizeRatio / 10000).toFixed(2))}x
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="stack-sm">
            <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.kiboSysCatchCards}</h3>
            <div className="table-wrap">
              <table className="md-table">
                <tbody>
                  {sys.catchCards.map((c) => (
                    <tr key={c.type}>
                      <td className="mono">Card #{c.type}</td>
                      <td className="mono" style={{ textAlign: 'right' }}>×{c.catchModulus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* 5. Training Costs */}
        <section className="stack-sm">
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.kiboSysTrainCosts}</h3>
          <div className="table-wrap">
            <table className="md-table">
              <thead>
                <tr>
                  <th>{t.detail.tier}</th>
                  <th>{t.detail.kiboSysRecCost}</th>
                  <th>{t.detail.kiboSysNonRecCost}</th>
                </tr>
              </thead>
              <tbody>
                {sys.trainCosts.map((tc) => (
                  <tr key={tc.id}>
                    <td className="mono" style={{ fontWeight: 600 }}>T{tc.id}</td>
                    <td>{tc.recommendCost ? <ItemStackList items={tc.recommendCost} /> : '—'}</td>
                    <td>{tc.notRecommendCost ? <ItemStackList items={tc.notRecommendCost} /> : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 6. Star Colors */}
        <section className="stack-sm">
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.kiboSysStarColors}</h3>
          <div className="row" style={{ gap: 8 }}>
            {sys.starColors.map((sc) => {
              const c1 = parseRgb(sc.colorRgb1)
              const c2 = parseRgb(sc.colorRgb2)
              return (
                <span key={sc.id} className="md-pill" style={{ gap: 6 }}>
                  {c1 && (
                    <span
                      aria-hidden
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        background: c2 ? `linear-gradient(135deg, ${c1}, ${c2})` : c1,
                        border: '1px solid rgba(128,128,128,0.35)',
                      }}
                    />
                  )}
                  <span className="mono">#{sc.starcolorId}</span>
                </span>
              )
            })}
          </div>
        </section>

        {/* 7. Character Bond Rewards */}
        <section className="stack-sm">
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.kiboSysCharRewards}</h3>
          <div className="table-wrap">
            <table className="md-table">
              <tbody>
                {sys.charRewards.map((cr) => {
                  const kibo = cr.kiboId ? KIBO_BY_ID.get(cr.kiboId) : undefined
                  return (
                    <tr key={cr.characterId}>
                      <td><strong>{resolveLocalizedText(cr.characterName, locale)}</strong></td>
                      <td>
                        {kibo ? (
                          <Link to={localePath(`kibo/${kibo.slug}`)} className="md-pill accent">
                            {resolveLocalizedText(kibo.name, locale)}
                          </Link>
                        ) : (
                          <span className="muted">—</span>
                        )}
                      </td>
                      <td className="muted" style={{ fontSize: 12 }}>
                        {cr.unlockDesc ? resolveLocalizedText(cr.unlockDesc, locale) : '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* 8. Level Curve */}
        <details className="md-accordion">
          <summary>
            <strong>{t.detail.kiboSysLevelCurve}</strong>
            <ChevronDown size={15} />
          </summary>
          <div className="md-accordion-body" style={{ padding: 0 }}>
            <div className="grid-4" style={{ padding: 12, gap: 6, fontSize: 12 }}>
              {sys.levelCurve.map((lv) => (
                <div key={lv.level} className="row-between surface-sub" style={{ padding: '4px 8px' }}>
                  <TagPill label={`Lv.${lv.level}`} />
                  <span className="mono muted">{lv.exp.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </details>
      </div>
    </details>
  )
}
