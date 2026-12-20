import { ButtonGroup, ButtonGroupItem } from 'material/react'
import { useState } from 'react'
import { useI18n } from '@/contexts/I18nContext'
import { resolveLocalizedText } from '@/i18n'
import { RarityPill } from '@/components/wiki/WikiBadges'
import type { CharacterSectionProps } from './shared'

export function CharacterOutfitsTab({ entry }: CharacterSectionProps) {
  const { locale, t } = useI18n()
  const outfits = entry.outfits ?? []
  const [selectedIdx, setSelectedIdx] = useState(0)

  if (outfits.length === 0) return <p className="muted">{t.detail.noExtraData}</p>

  const active = outfits[selectedIdx] ?? outfits[0]
  const activeName = active.name ? resolveLocalizedText(active.name, locale) : t.detail.defaultOutfit
  const activeSplash = active.splashUrl ?? entry.splashUrl ?? active.iconUrl

  return (
    <div className="stack">
      {outfits.length > 1 && (
        <ButtonGroup
          variant="outlined"
          selection="single"
          required
          value={String(selectedIdx)}
          onChange={(e) => {
            if (typeof e.detail.value === 'string') setSelectedIdx(Number(e.detail.value))
          }}
        >
          {outfits.map((outfit, idx) => (
            <ButtonGroupItem
              key={outfit.clothingId}
              value={String(idx)}
              label={outfit.name ? resolveLocalizedText(outfit.name, locale) : t.detail.defaultOutfit}
            />
          ))}
        </ButtonGroup>
      )}

      <div className="surface" style={{ padding: 0, overflow: 'hidden' }}>
        {activeSplash && (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 16, background: 'var(--mtrl-sys-color-surface-container)' }}>
            <img src={activeSplash} alt={activeName} loading="lazy" style={{ maxHeight: 440, maxWidth: '100%', objectFit: 'contain' }} />
          </div>
        )}
        <div className="stack-sm" style={{ padding: 16 }}>
          <div className="row">
            <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{activeName}</h3>
            {active.rarity !== undefined && <RarityPill rarity={active.rarity} />}
          </div>
          {active.description && (
            <p className="muted pre-line" style={{ fontSize: 14, lineHeight: '20px' }}>{resolveLocalizedText(active.description, locale)}</p>
          )}
          {active.gachaQuote && (
            <blockquote className="quote-block">
              <strong className="primary-text" style={{ display: 'block', fontStyle: 'normal', marginBottom: 2 }}>
                {t.detail.gachaQuote}
              </strong>
              “{resolveLocalizedText(active.gachaQuote, locale)}”
            </blockquote>
          )}
        </div>
      </div>
    </div>
  )
}
