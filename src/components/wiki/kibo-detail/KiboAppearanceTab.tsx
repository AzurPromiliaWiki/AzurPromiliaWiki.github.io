import { Divider } from 'material/react'
import { useI18n } from '@/contexts/I18nContext'
import { resolveLocalizedText } from '@/i18n'
import { RarityPill } from '@/components/wiki/WikiBadges'
import type { KiboSectionProps } from './shared'

export function KiboAppearanceTab({ entry }: KiboSectionProps) {
  const { locale, t } = useI18n()
  const skins = entry.skins ?? []
  const assets: Array<{ label: string; url: string; pixelated?: boolean }> = []

  if (entry.variant?.shinyIconUrl) {
    assets.push({
      label: entry.variant.shinyName
        ? resolveLocalizedText(entry.variant.shinyName, locale)
        : t.detail.kiboShinyForm,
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
    assets.push({ label: t.detail.kiboShinyPixelIcon, url: entry.variant.shinyPixelIconUrl, pixelated: true })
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
  if (entry.puzzleIconUrl) {
    assets.push({ label: `${t.detail.kiboPuzzleType} #${entry.puzzleType ?? ''}`, url: entry.puzzleIconUrl })
  }

  if (skins.length === 0 && assets.length === 0) {
    return <p className="muted">{t.detail.noExtraData}</p>
  }

  return (
    <div className="stack-lg">
      {skins.length > 0 && (
        <section className="stack">
          <h2 style={{ fontSize: 16 }}>{t.detail.kiboSkins}</h2>
          <div className="grid-2" style={{ gap: 12 }}>
            {skins.map((skin) => (
              <div key={skin.id} className="surface-sub stack-sm">
                {skin.splashUrl && (
                  <div className="thumb" style={{ borderRadius: 10, background: '#111' }}>
                    <img
                      src={skin.splashUrl}
                      alt={resolveLocalizedText(skin.name, locale)}
                      loading="lazy"
                      style={{ maxHeight: 220, objectFit: 'contain' }}
                    />
                  </div>
                )}
                <div className="row-between">
                  <div className="row" style={{ gap: 8 }}>
                    {skin.iconUrl && (
                      <img
                        src={skin.iconUrl}
                        alt={resolveLocalizedText(skin.name, locale)}
                        loading="lazy"
                        style={{ width: 32, height: 32, objectFit: 'contain' }}
                      />
                    )}
                    <strong style={{ fontSize: 14 }}>{resolveLocalizedText(skin.name, locale)}</strong>
                  </div>
                  {skin.rarity !== undefined && <RarityPill rarity={skin.rarity} />}
                </div>
                {skin.description && (
                  <p className="muted pre-line" style={{ fontSize: 12 }}>
                    {resolveLocalizedText(skin.description, locale)}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {assets.length > 0 && (
        <section className="stack">
          {skins.length > 0 && <Divider />}
          <h2 style={{ fontSize: 16 }}>{t.detail.kiboVariantAssets}</h2>
          <div className="grid-4" style={{ gap: 12 }}>
            {assets.map((asset) => (
              <div key={asset.url} className="surface-sub stack-sm" style={{ alignItems: 'center', textAlign: 'center' }}>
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
                <span className="muted" style={{ fontSize: 12 }}>{asset.label}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
