import { useI18n } from '@/contexts/I18nContext'
import { KIBO_SYSTEM } from '@/data'
import { CHARACTER_BY_ID, KIBO_BY_ID } from '@/data/indexes'
import { resolveLocalizedText } from '@/i18n'
import { DataTable } from './DataTable'
import { EntityLink } from './EntityLink'
import { SectionCard } from './SectionCard'
import { ItemStackList, StatIcon, TagPill } from './WikiBadges'
import { WikiSection } from './WikiSection'

function parseRgb(raw?: string): string | undefined {
  if (!raw) return undefined
  const [r, g, b] = raw.split('|').map(Number)
  if (![r, g, b].every((n) => Number.isFinite(n))) return undefined
  return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`
}

export function KiboSystemReferencePanel() {
  const { locale, t } = useI18n()
  const sys = KIBO_SYSTEM

  return (
    <WikiSection title={t.detail.kiboSystemRefTitle} level="major">
      <WikiSection title={t.detail.kiboSysFavorability}>
        <DataTable>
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
                <td className="mono num" style={{ fontWeight: 600 }}>
                  Lv.{row.level}
                </td>
                <td className="mono num">{row.exp > 0 ? row.exp.toLocaleString() : '—'}</td>
                <td className="mono num">{Number((row.inheritRatio / 100).toFixed(1))}%</td>
                <td>
                  <div className="row" style={{ gap: 4 }}>
                    {row.heroBonuses?.map((b) => (
                      <span key={b.attrId} className="md-pill t-label-sm">
                        <StatIcon attrId={b.attrId} size={12} />
                        <span>{resolveLocalizedText(b.name, locale)}</span>
                        <span className="mono num">+{b.value.toLocaleString()}</span>
                      </span>
                    )) ?? '—'}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      </WikiSection>

      <WikiSection title={t.detail.kiboSysDnaLinks}>
        <div className="row" style={{ gap: 8 }}>
          {sys.dnaLinks.map((link) => (
            <span key={link.id} className="md-pill accent">
              <span>{resolveLocalizedText(link.name, locale)}</span>
              <span className="mono muted">{link.pattern.replaceAll('|', ' · ')}</span>
            </span>
          ))}
        </div>
      </WikiSection>

      <WikiSection title={t.detail.kiboSysGrades}>
        <div className="row" style={{ gap: 8 }}>
          {sys.grades.map((g) => (
            <SectionCard key={g.grade}>
              <div className="row-nowrap" style={{ gap: 8 }}>
                {g.iconUrl && (
                  <img
                    src={g.iconUrl}
                    alt={g.grade}
                    loading="lazy"
                    style={{ width: 22, height: 22, objectFit: 'contain' }}
                  />
                )}
                <strong className="t-title-sm">{g.grade}</strong>
                <span className="mono num muted t-body-sm">
                  {g.minScore.toLocaleString()}–{g.maxScore.toLocaleString()}
                </span>
              </div>
            </SectionCard>
          ))}
        </div>
      </WikiSection>

      <div className="grid-2" style={{ gap: 24 }}>
        <WikiSection title={t.detail.kiboSysEggSizes}>
          <DataTable>
            <tbody>
              {sys.eggSizes.map((s) => (
                <tr key={s.id}>
                  <td>{resolveLocalizedText(s.name, locale)}</td>
                  <td className="mono num" style={{ textAlign: 'right' }}>
                    {Number((s.sizeRatio / 10000).toFixed(2))}x
                  </td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        </WikiSection>

        <WikiSection title={t.detail.kiboSysCatchCards}>
          <DataTable>
            <tbody>
              {sys.catchCards.map((c) => (
                <tr key={c.type}>
                  <td className="mono num">Card #{c.type}</td>
                  <td className="mono num" style={{ textAlign: 'right' }}>
                    ×{c.catchModulus}
                  </td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        </WikiSection>
      </div>

      <WikiSection title={t.detail.kiboSysTrainCosts}>
        <DataTable>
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
                <td className="mono num" style={{ fontWeight: 600 }}>
                  T{tc.id}
                </td>
                <td>{tc.recommendCost ? <ItemStackList items={tc.recommendCost} /> : '—'}</td>
                <td>{tc.notRecommendCost ? <ItemStackList items={tc.notRecommendCost} /> : '—'}</td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      </WikiSection>

      <WikiSection title={t.detail.kiboSysStarColors}>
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
                <span className="mono num">#{sc.starcolorId}</span>
              </span>
            )
          })}
        </div>
      </WikiSection>

      <WikiSection title={t.detail.kiboSysCharRewards}>
        <DataTable>
          <tbody>
            {sys.charRewards.map((cr) => {
              const kibo = cr.kiboId ? KIBO_BY_ID.get(cr.kiboId) : undefined
              return (
                <tr key={cr.characterId}>
                  <td>
                    {CHARACTER_BY_ID.has(cr.characterId) ? (
                      <EntityLink kind="character" id={cr.characterId} />
                    ) : (
                      <strong>{resolveLocalizedText(cr.characterName, locale)}</strong>
                    )}
                  </td>
                  <td>
                    {kibo && cr.kiboId ? (
                      <EntityLink kind="kibo" id={cr.kiboId} tone="accent" />
                    ) : (
                      <span className="muted">—</span>
                    )}
                  </td>
                  <td className="muted t-body-sm">
                    {cr.unlockDesc ? resolveLocalizedText(cr.unlockDesc, locale) : '—'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </DataTable>
      </WikiSection>

      <WikiSection title={t.detail.kiboSysLevelCurve}>
        <div className="grid-4" style={{ gap: 8 }}>
          {sys.levelCurve.map((lv) => (
            <div
              key={lv.level}
              className="wiki-subcard compact"
              style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
            >
              <TagPill label={`Lv.${lv.level}`} />
              <span className="mono num muted t-body-sm">{lv.exp.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </WikiSection>
    </WikiSection>
  )
}
