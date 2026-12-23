import { Divider } from 'material/react'
import { DataTable } from '@/components/wiki/DataTable'
import { EntityLink } from '@/components/wiki/EntityLink'
import { KeyValueGrid, type KeyValueItem } from '@/components/wiki/KeyValueGrid'
import { SectionCard } from '@/components/wiki/SectionCard'
import { InlineEmpty } from '@/components/wiki/StatePanel'
import { ItemStackList, TagPill } from '@/components/wiki/WikiBadges'
import { FieldGroup, WikiSection } from '@/components/wiki/WikiSection'
import { useI18n } from '@/contexts/I18nContext'
import { ITEM_BY_ID } from '@/data/indexes'
import { formatMessage, resolveLocalizedText } from '@/i18n'
import { StatBonusPills, type CharacterSectionProps } from './shared'

export function CharacterProfileBondTab({ entry }: CharacterSectionProps) {
  const { locale, t } = useI18n()
  const profile = entry.profile
  const stories = entry.stories ?? []
  const plots = entry.plots ?? []
  const voiceLines = entry.voiceLines ?? []
  const favorability = entry.favorability ?? []
  const favoriteGiftIds = entry.favoriteGiftIds ?? []

  if (
    !profile &&
    stories.length === 0 &&
    plots.length === 0 &&
    voiceLines.length === 0 &&
    favorability.length === 0
  ) {
    return <InlineEmpty />
  }

  const profileItems: KeyValueItem[] = []
  if (profile?.birthday) {
    profileItems.push({
      label: t.detail.birthday,
      value: resolveLocalizedText(profile.birthday, locale),
    })
  }
  if (profile?.race) {
    profileItems.push({
      label: t.detail.race,
      value: resolveLocalizedText(profile.race, locale),
    })
  }

  return (
    <div className="stack-lg">
      {profile && (
        <WikiSection title={t.detail.characterIntro}>
          <SectionCard>
            {profileItems.length > 0 && (
              <KeyValueGrid items={profileItems} columns={2} variant="tiles" />
            )}
            {profile.cv && (
              <FieldGroup label={t.detail.voiceActors}>
                <div className="row" style={{ gap: 6 }}>
                  {profile.cv.zh && <TagPill label={`CN: ${profile.cv.zh}`} />}
                  {profile.cv.ja && <TagPill label={`JP: ${profile.cv.ja}`} />}
                  {profile.cv.en && <TagPill label={`EN: ${profile.cv.en}`} />}
                  {profile.cv.kr && <TagPill label={`KR: ${profile.cv.kr}`} />}
                </div>
              </FieldGroup>
            )}
            {profile.introduction && (
              <>
                <Divider />
                <p className="muted t-body-md pre-line">
                  {resolveLocalizedText(profile.introduction, locale)}
                </p>
              </>
            )}
          </SectionCard>
        </WikiSection>
      )}

      {favoriteGiftIds.length > 0 && (
        <WikiSection title={t.detail.favoriteGifts}>
          <div className="row" style={{ gap: 6 }}>
            {favoriteGiftIds.map((giftId) => {
              if (!ITEM_BY_ID.has(giftId)) return null
              return <EntityLink key={giftId} kind="item" id={giftId} />
            })}
          </div>
        </WikiSection>
      )}

      {favorability.length > 0 && (
        <WikiSection title={t.detail.favorabilityTitle}>
          <DataTable>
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
                  <td className="mono num" style={{ fontWeight: 500, whiteSpace: 'nowrap' }}>
                    {formatMessage(t.detail.favorabilityLevel, { level: fav.level })}
                  </td>
                  <td>
                    <div className="stack-sm" style={{ gap: 4 }}>
                      {fav.statBonuses && fav.statBonuses.length > 0 && (
                        <StatBonusPills bonuses={fav.statBonuses} />
                      )}
                      {fav.info && (
                        <div className="muted t-body-sm">
                          {resolveLocalizedText(fav.info, locale)}
                        </div>
                      )}
                    </div>
                  </td>
                  <td>
                    {fav.rewards && fav.rewards.length > 0 ? (
                      <ItemStackList items={fav.rewards} />
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        </WikiSection>
      )}

      {plots.length > 0 && (
        <WikiSection title={t.detail.plotsTitle}>
          <div className="stack">
            {plots.map((plot) => (
              <SectionCard
                key={plot.id}
                leading={plot.code ? <TagPill label={plot.code} tone="accent" /> : undefined}
                title={resolveLocalizedText(plot.title, locale) ?? undefined}
              >
                <p className="muted t-body-md pre-line">
                  {resolveLocalizedText(plot.text, locale)}
                </p>
              </SectionCard>
            ))}
          </div>
        </WikiSection>
      )}

      {stories.length > 0 && (
        <WikiSection title={t.detail.storiesTitle}>
          <div className="stack">
            {stories.map((story) => {
              const unlockText = resolveLocalizedText(story.unlockCondition, locale)
              return (
                <SectionCard
                  key={story.id}
                  title={resolveLocalizedText(story.title, locale) ?? undefined}
                  actions={unlockText ? <TagPill label={unlockText} /> : undefined}
                >
                  <p className="muted t-body-md pre-line">
                    {resolveLocalizedText(story.text, locale)}
                  </p>
                </SectionCard>
              )
            })}
          </div>
        </WikiSection>
      )}

      {voiceLines.length > 0 && (
        <WikiSection title={t.detail.voiceLinesTitle}>
          <div className="stack">
            {voiceLines.map((voice) => {
              const unlockText = resolveLocalizedText(voice.unlockCondition, locale)
              return (
                <SectionCard
                  key={voice.id}
                  title={resolveLocalizedText(voice.title, locale) ?? undefined}
                  actions={unlockText ? <TagPill label={unlockText} /> : undefined}
                >
                  <p className="muted t-body-md pre-line">
                    {resolveLocalizedText(voice.text, locale)}
                  </p>
                </SectionCard>
              )
            })}
          </div>
        </WikiSection>
      )}
    </div>
  )
}
