import { useI18n } from '@/contexts/I18nContext'
import { resolveLocalizedText } from '@/i18n'
import { RarityPill } from '@/components/wiki/WikiBadges'
import type { CharacterSectionProps } from './shared'

export function CharacterOutfitsTab({ entry }: CharacterSectionProps) {
  const { locale, t } = useI18n()
  const outfits = entry.outfits ?? []

  if (outfits.length === 0) return <p className="muted">{t.detail.noExtraData}</p>

  return (
    <div className="stack">
      {outfits.map((outfit) => {
        const name = outfit.name ? resolveLocalizedText(outfit.name, locale) : t.detail.defaultOutfit
        const splash = outfit.splashUrl ?? entry.splashUrl ?? outfit.iconUrl

        return (
          <div key={outfit.clothingId} className="surface" style={{ padding: 0, overflow: 'hidden' }}>
            {splash && (
              <div style={{ display: 'flex', justifyContent: 'center', padding: 16, background: 'var(--mtrl-sys-color-surface-container)' }}>
                <img src={splash} alt={name} loading="lazy" style={{ maxHeight: 440, maxWidth: '100%', objectFit: 'contain' }} />
              </div>
            )}
            <div className="stack-sm" style={{ padding: 16 }}>
              <div className="row">
                <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{name}</h3>
                {outfit.rarity !== undefined && <RarityPill rarity={outfit.rarity} />}
              </div>
              {outfit.description && (
                <p className="muted pre-line" style={{ fontSize: 14, lineHeight: '20px' }}>{resolveLocalizedText(outfit.description, locale)}</p>
              )}
              {outfit.gachaQuote && (
                <blockquote className="quote-block">
                  <strong className="primary-text" style={{ display: 'block', fontStyle: 'normal', marginBottom: 2 }}>
                    {t.detail.gachaQuote}
                  </strong>
                  “{resolveLocalizedText(outfit.gachaQuote, locale)}”
                </blockquote>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
