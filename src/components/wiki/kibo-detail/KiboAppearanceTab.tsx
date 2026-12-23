import { SectionCard } from '@/components/wiki/SectionCard'
import { InlineEmpty } from '@/components/wiki/StatePanel'
import { RarityPill } from '@/components/wiki/WikiBadges'
import { WikiSection } from '@/components/wiki/WikiSection'
import { useI18n } from '@/contexts/I18nContext'
import { resolveLocalizedText } from '@/i18n'
import type { KiboSectionProps } from './shared'

export function KiboAppearanceTab({ entry }: KiboSectionProps) {
  const { locale, t } = useI18n()
  const skins = entry.skins ?? []
  const assets: Array<{ label: string; url: string; pixelated?: boolean }> = []

  if (entry.variant?.shinyIconUrl) {
    assets.push({
      label: resolveLocalizedText(entry.variant.shinyName, locale) || t.detail.kiboShinyForm,
      url: entry.variant.shinyIconUrl,
    })
  }
  if (entry.talkIconUrl) {
    assets.push({ label: t.detail.kiboTalkIcon, url: entry.talkIconUrl })
  }
  if (entry.variant?.shinyTalkIconUrl) {
    assets.push({ label: t.detail.kiboShinyTalkIcon, url: entry.variant.shinyTalkIconUrl })
  }
  if (entry.pixelIconUrl) {
    assets.push({ label: t.detail.kiboPixelIcon, url: entry.pixelIconUrl, pixelated: true })
  }
  if (entry.variant?.shinyPixelIconUrl) {
    assets.push({
      label: t.detail.kiboShinyPixelIcon,
      url: entry.variant.shinyPixelIconUrl,
      pixelated: true,
    })
  }
  if (entry.duelCardIconUrl) {
    assets.push({ label: t.detail.kiboDuelCard, url: entry.duelCardIconUrl })
  }
  if (entry.boxCardIconUrl) {
    assets.push({ label: t.detail.kiboBoxCard, url: entry.boxCardIconUrl })
  }
  if (entry.variant?.shinyBoxCardIconUrl) {
    assets.push({ label: t.detail.kiboShinyBoxCard, url: entry.variant.shinyBoxCardIconUrl })
  }

  if (skins.length === 0 && assets.length === 0) {
    return <InlineEmpty />
  }

  return (
    <div className="stack-lg">
      {skins.length > 0 && (
        <WikiSection title={t.detail.kiboSkins}>
          <div className="grid-2">
            {skins.map((skin) => (
              <SectionCard key={skin.id} flush>
                {skin.splashUrl && (
                  <div className="wiki-card-media dark-backdrop">
                    <img
                      src={skin.splashUrl}
                      alt={resolveLocalizedText(skin.name, locale) ?? ''}
                      loading="lazy"
                      style={{ maxHeight: 220, maxWidth: '100%', objectFit: 'contain' }}
                    />
                  </div>
                )}
                <div className="wiki-card-body">
                  <div className="row-between">
                    <div className="row" style={{ gap: 8 }}>
                      {skin.iconUrl && (
                        <img
                          src={skin.iconUrl}
                          alt={resolveLocalizedText(skin.name, locale) ?? ''}
                          loading="lazy"
                          style={{ width: 32, height: 32, objectFit: 'contain' }}
                        />
                      )}
                      <h3 className="t-title-sm">{resolveLocalizedText(skin.name, locale)}</h3>
                    </div>
                    {skin.rarity !== undefined && <RarityPill rarity={skin.rarity} />}
                  </div>
                  {skin.description && (
                    <p className="muted t-body-sm pre-line">
                      {resolveLocalizedText(skin.description, locale)}
                    </p>
                  )}
                </div>
              </SectionCard>
            ))}
          </div>
        </WikiSection>
      )}

      {assets.length > 0 && (
        <WikiSection title={t.detail.kiboVariantAssets} level={skins.length > 0 ? 'major' : 'section'}>
          <div className="grid-4">
            {assets.map((asset) => (
              <SectionCard key={asset.url}>
                <div className="stack-sm" style={{ alignItems: 'center', textAlign: 'center' }}>
                  <div className="thumb" style={{ width: 96, height: 96, padding: 8 }}>
                    <img
                      src={asset.url}
                      alt={asset.label}
                      loading="lazy"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        imageRendering: asset.pixelated ? 'pixelated' : undefined,
                      }}
                    />
                  </div>
                  <span className="muted t-body-sm">{asset.label}</span>
                </div>
              </SectionCard>
            ))}
          </div>
        </WikiSection>
      )}
    </div>
  )
}
