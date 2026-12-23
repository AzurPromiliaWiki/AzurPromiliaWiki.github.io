import { SectionCard } from '@/components/wiki/SectionCard'
import { InlineEmpty } from '@/components/wiki/StatePanel'
import { RarityPill } from '@/components/wiki/WikiBadges'
import { useI18n } from '@/contexts/I18nContext'
import { resolveLocalizedText } from '@/i18n'
import type { CharacterSectionProps } from './shared'

export function CharacterOutfitsTab({ entry }: CharacterSectionProps) {
  const { locale, t } = useI18n()
  const outfits = entry.outfits ?? []

  if (outfits.length === 0) return <InlineEmpty />

  return (
    <div className="stack">
      {outfits.map((outfit) => {
        const name = resolveLocalizedText(outfit.name, locale) ?? t.detail.defaultOutfit
        const splash = outfit.splashUrl ?? entry.splashUrl ?? outfit.iconUrl

        return (
          <SectionCard key={outfit.clothingId} flush>
            {splash && (
              <div className="wiki-card-media">
                <img
                  src={splash}
                  alt={name}
                  loading="lazy"
                  style={{ maxHeight: 440, maxWidth: '100%', objectFit: 'contain' }}
                />
              </div>
            )}
            <div className="wiki-card-body">
              <div className="row" style={{ gap: 8 }}>
                <h2 className="t-title-md">{name}</h2>
                {outfit.rarity !== undefined && <RarityPill rarity={outfit.rarity} />}
              </div>
              {outfit.description && (
                <p className="muted t-body-md pre-line">
                  {resolveLocalizedText(outfit.description, locale)}
                </p>
              )}
              {outfit.gachaQuote && (
                <blockquote className="quote-block">
                  <strong
                    className="primary-text t-label-md"
                    style={{ display: 'block', fontStyle: 'normal', marginBottom: 2 }}
                  >
                    {t.detail.gachaQuote}
                  </strong>
                  “{resolveLocalizedText(outfit.gachaQuote, locale)}”
                </blockquote>
              )}
            </div>
          </SectionCard>
        )
      })}
    </div>
  )
}
