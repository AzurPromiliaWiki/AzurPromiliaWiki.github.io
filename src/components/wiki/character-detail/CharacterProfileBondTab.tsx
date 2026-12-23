import { Divider } from 'material/react'
import { useI18n } from '@/contexts/I18nContext'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import { EntityLink } from '@/components/wiki/EntityLink'
import { ItemStackList, TagPill } from '@/components/wiki/WikiBadges'
import { ITEM_BY_ID } from '@/data/indexes'
import { StatBonusPills, type CharacterSectionProps } from './shared'

export function CharacterProfileBondTab({ entry }: CharacterSectionProps) {
  const { locale, t } = useI18n()
  const profile = entry.profile
  const stories = entry.stories ?? []
  const plots = entry.plots ?? []
  const voiceLines = entry.voiceLines ?? []
  const favorability = entry.favorability ?? []
  const favoriteGiftIds = entry.favoriteGiftIds ?? []

  if (!profile && stories.length === 0 && plots.length === 0 && voiceLines.length === 0 && favorability.length === 0) {
    return <p className="muted">{t.detail.noExtraData}</p>
  }

  return (
    <div className="stack-lg">
      {profile && (
        <section className="surface-sub stack">
          <div className="grid-2" style={{ fontSize: 14, lineHeight: '20px' }}>
            {profile.birthday && (
              <div>
                <div className="muted" style={{ fontSize: 12 }}>{t.detail.birthday}</div>
                <strong>{resolveLocalizedText(profile.birthday, locale)}</strong>
              </div>
            )}
            {profile.race && (
              <div>
                <div className="muted" style={{ fontSize: 12 }}>{t.detail.race}</div>
                <strong>{resolveLocalizedText(profile.race, locale)}</strong>
              </div>
            )}
          </div>
          {profile.cv && (
            <div className="stack-sm" style={{ gap: 6 }}>
              <div className="muted" style={{ fontSize: 12 }}>{t.detail.voiceActors}</div>
              <div className="row" style={{ gap: 6 }}>
                {profile.cv.zh && <TagPill label={`CN: ${profile.cv.zh}`} />}
                {profile.cv.ja && <TagPill label={`JP: ${profile.cv.ja}`} />}
                {profile.cv.en && <TagPill label={`EN: ${profile.cv.en}`} />}
                {profile.cv.kr && <TagPill label={`KR: ${profile.cv.kr}`} />}
              </div>
            </div>
          )}
          {profile.introduction && (
            <>
              <Divider />
              <div className="stack-sm" style={{ gap: 4 }}>
                <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>{t.detail.characterIntro}</div>
                <p className="muted pre-line" style={{ fontSize: 14, lineHeight: '20px' }}>
                  {resolveLocalizedText(profile.introduction, locale)}
                </p>
              </div>
            </>
          )}
        </section>
      )}

      {favoriteGiftIds.length > 0 && (
        <section className="stack-sm">
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.favoriteGifts}</h3>
          <div className="row">
            {favoriteGiftIds.map((giftId) => {
              if (!ITEM_BY_ID.has(giftId)) return null
              return <EntityLink key={giftId} kind="item" id={giftId} />
            })}
          </div>
        </section>
      )}

      {favorability.length > 0 && (
        <section className="stack-sm">
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.favorabilityTitle}</h3>
          <div className="table-wrap">
            <table className="md-table">
              <thead>
                <tr>
                  <th>{t.detail.level}</th>
                  <th>{t.detail.statBonuses}</th>
                  <th>{t.detail.rewards}</th>
                </tr>
              </thead>
              <tbody>
                {favorability.map((fav) => (
                  <tr key={fav.level}>
                    <td className="mono" style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {formatMessage(t.detail.favorabilityLevel, { level: fav.level })}
                    </td>
                    <td>
                      <div className="stack-sm" style={{ gap: 4 }}>
                        {fav.statBonuses && fav.statBonuses.length > 0 && <StatBonusPills bonuses={fav.statBonuses} />}
                        {fav.info && <div className="muted" style={{ fontSize: 12 }}>{resolveLocalizedText(fav.info, locale)}</div>}
                      </div>
                    </td>
                    <td>
                      {fav.rewards && fav.rewards.length > 0 ? <ItemStackList items={fav.rewards} /> : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {plots.length > 0 && (
        <section className="stack-sm">
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.plotsTitle}</h3>
          {plots.map((plot) => (
            <div key={plot.id} className="surface-sub stack-sm">
              <div className="row">
                {plot.code && <TagPill label={plot.code} tone="accent" />}
                <strong style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500 }}>{resolveLocalizedText(plot.title, locale)}</strong>
              </div>
              <p className="muted pre-line" style={{ fontSize: 14, lineHeight: '20px' }}>{resolveLocalizedText(plot.text, locale)}</p>
            </div>
          ))}
        </section>
      )}

      {stories.length > 0 && (
        <section className="stack-sm">
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.storiesTitle}</h3>
          {stories.map((story) => {
            const unlockText = resolveLocalizedText(story.unlockCondition, locale)
            return (
              <div key={story.id} className="surface-sub stack-sm">
                <div className="row">
                  <strong style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500 }}>{resolveLocalizedText(story.title, locale)}</strong>
                  {unlockText && <TagPill label={unlockText} />}
                </div>
                <p className="muted pre-line" style={{ fontSize: 14, lineHeight: '20px' }}>{resolveLocalizedText(story.text, locale)}</p>
              </div>
            )
          })}
        </section>
      )}

      {voiceLines.length > 0 && (
        <section className="stack-sm">
          <h3 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.detail.voiceLinesTitle}</h3>
          {voiceLines.map((voice) => {
            const unlockText = resolveLocalizedText(voice.unlockCondition, locale)
            return (
              <div key={voice.id} className="surface-sub stack-sm" style={{ gap: 6 }}>
                <div className="row">
                  <strong style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500 }}>{resolveLocalizedText(voice.title, locale)}</strong>
                  {unlockText && <TagPill label={unlockText} />}
                </div>
                <p className="muted pre-line" style={{ fontSize: 14, lineHeight: '20px' }}>{resolveLocalizedText(voice.text, locale)}</p>
              </div>
            )
          })}
        </section>
      )}
    </div>
  )
}
