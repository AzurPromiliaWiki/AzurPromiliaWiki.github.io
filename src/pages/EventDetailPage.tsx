import { ArrowRight, CalendarDays, Store } from 'lucide-react'
import { Button } from 'material/react'
import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { DataTable } from '@/components/wiki/DataTable'
import { DetailHeader } from '@/components/wiki/DetailHeader'
import { EntityLink } from '@/components/wiki/EntityLink'
import { EventRewardList } from '@/components/wiki/EventRewardList'
import { KeyValueGrid, type KeyValueItem } from '@/components/wiki/KeyValueGrid'
import { InteractiveCard, SectionCard } from '@/components/wiki/SectionCard'
import { StatePanel } from '@/components/wiki/StatePanel'
import { WikiSection } from '@/components/wiki/WikiSection'
import { useI18n } from '@/contexts/I18nContext'
import { EVENTS_LIST } from '@/data'
import { CURRENT_EVENT_VERSION } from '@/data/eventSections'
import { usePageSeo } from '@/hooks/usePageSeo'
import { formatMessage, resolveLocalizedText } from '@/i18n'

export function EventDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { t, locale, localePath } = useI18n()
  const ev = useMemo(() => EVENTS_LIST.find((e) => e.slug === slug), [slug])

  const name = ev ? (resolveLocalizedText(ev.name, locale) ?? ev.id) : ''
  const desc = ev?.description ? resolveLocalizedText(ev.description, locale) : undefined
  const summary = ev ? resolveLocalizedText(ev.summary, locale) : undefined

  const sectionKey = ev?.isPermanent ? 'permanent' : 'current'
  const sectionPath = sectionKey === 'permanent' ? 'events/permanent' : `events/${CURRENT_EVENT_VERSION}`
  const breadcrumbs = useMemo(
    () =>
      ev
        ? [
            { name: t.site.name, path: '' },
            { name: t.modules.events.title, path: 'events' },
            { name: t.events.subPages[sectionKey].title, path: sectionPath },
            { name, path: `events/${ev.slug}` },
          ]
        : [],
    [ev, name, sectionKey, sectionPath, t.events.subPages, t.modules.events.title, t.site.name],
  )

  usePageSeo({
    title: ev ? `${name} · ${t.modules.events.title}` : t.notFound.title,
    description: desc ?? summary ?? t.modules.events.description,
    path: ev ? `events/${ev.slug}` : 'events',
    breadcrumbs,
  })

  if (!ev) {
    return (
      <StatePanel
        icon={<CalendarDays size={24} aria-hidden="true" />}
        code="404"
        title={t.notFound.title}
        description={t.notFound.description}
        action={
          <Link to={localePath('events')}>
            <Button variant="filled">{t.modules.events.title}</Button>
          </Link>
        }
      />
    )
  }

  const kvItems: KeyValueItem[] = [
    {
      label: t.events.eventIdLabel,
      value: <span className="num mono">{ev.gameId ?? ev.id}</span>,
    },
    {
      label: t.events.categoryLabel,
      value: t.events.categories[ev.category],
    },
    {
      label: t.events.eventTypeLabel,
      value: <span className="num">{ev.eventType}</span>,
    },
    {
      label: t.events.sortLabel,
      value: <span className="num">{ev.sort}</span>,
    },
  ]
  if (ev.timelimit) {
    kvItems.push({
      label: t.events.timelimitLabel,
      value: <span className="num mono">{ev.timelimit}</span>,
    })
  }
  if (ev.ptCurrencyMax) {
    kvItems.push({
      label: t.events.currencyMaxLabel,
      value: <span className="num">{ev.ptCurrencyMax}</span>,
    })
  }

  const ptCurrencyName = ev.ptCurrencyName
    ? (resolveLocalizedText(ev.ptCurrencyName, locale) ?? `#${ev.ptCurrencyId ?? ''}`)
    : `#${ev.ptCurrencyId ?? ''}`

  return (
    <div className="stack-lg">
      <DetailHeader
        breadcrumbs={breadcrumbs.map((b, i) => ({
          label: b.name,
          ...(i < breadcrumbs.length - 1 ? { to: b.path ? localePath(b.path) : localePath() } : {}),
        }))}
        eyebrow={t.modules.events.category}
        title={name}
        leading={
          ev.typeIconUrl ? (
            <div
              className="icon-backdrop"
              style={{
                width: 64,
                height: 64,
                borderRadius: 16,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <img
                src={ev.typeIconUrl}
                alt={name}
                style={{ width: 44, height: 44, objectFit: 'contain' }}
              />
            </div>
          ) : (
            <span className="icon-box" style={{ width: 64, height: 64 }}>
              <CalendarDays size={28} aria-hidden="true" />
            </span>
          )
        }
        badges={
          <>
            <span className="md-pill accent">{t.events.categories[ev.category]}</span>
            {ev.gameId && <span className="md-pill num mono">#{ev.gameId}</span>}
            {!ev.show && <span className="md-pill">{t.events.hiddenTag}</span>}
          </>
        }
      />

      {ev.bannerUrl && (
        <div
          className="wiki-card"
          style={{
            overflow: 'hidden',
            padding: 0,
            background: 'var(--wiki-media-stage)',
          }}
        >
          <img
            src={ev.bannerUrl}
            alt={name}
            style={{
              width: '100%',
              maxHeight: 260,
              objectFit: 'cover',
              display: 'block',
            }}
          />
        </div>
      )}

      <WikiSection title={t.events.overviewTitle}>
        <SectionCard>
          <div className="stack">
            {desc && (
              <p
                className="t-body-md"
                style={{ margin: 0, whiteSpace: 'pre-line' }}
              >
                {desc}
              </p>
            )}
            <KeyValueGrid items={kvItems} columns={2} variant="tiles" />
            {ev.timelimit && (
              <p className="muted t-body-sm" style={{ margin: 0 }}>
                {t.events.serverTimeNote}
              </p>
            )}
          </div>
        </SectionCard>
      </WikiSection>

      {(ev.ptShopId || ev.battlePassTaskIds.length > 0) && (
        <div className="grid-2">
          {ev.ptShopId && (
            <InteractiveCard to={localePath(`events/${CURRENT_EVENT_VERSION}?tab=shop`)}>
              <div className="stack-sm">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 'var(--wiki-space-2)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--wiki-space-2)',
                  }}
                >
                  <Store size={18} aria-hidden="true" className="primary-text" />
                  <h3 className="t-title-sm" style={{ margin: 0 }}>
                    {t.events.linkedShopTitle}
                  </h3>
                </div>
                <ArrowRight size={16} aria-hidden="true" className="muted" />
              </div>
              <p className="muted t-body-sm" style={{ margin: 0 }}>
                {formatMessage(t.events.linkedShopDesc, {
                  currency: ptCurrencyName,
                  shopId: ev.ptShopId,
                })}
              </p>
              <span className="primary-text t-label-md">
                {t.events.openExchangeShop}
              </span>
              </div>
            </InteractiveCard>
          )}
          {ev.battlePassTaskIds.length > 0 && (
            <InteractiveCard to={localePath(`events/${CURRENT_EVENT_VERSION}?tab=battle-pass`)}>
              <div className="stack-sm">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 'var(--wiki-space-2)',
                }}
              >
                <h3 className="t-title-sm" style={{ margin: 0 }}>
                  {t.events.linkedBpTitle}
                </h3>
                <ArrowRight size={16} aria-hidden="true" className="muted" />
              </div>
              <p className="muted t-body-sm num mono" style={{ margin: 0 }}>
                {formatMessage(t.events.linkedBpDesc, {
                  ids: ev.battlePassTaskIds.join(', '),
                })}
              </p>
              <span className="primary-text t-label-md">
                {t.events.openBattlePass}
              </span>
              </div>
            </InteractiveCard>
          )}
        </div>
      )}

      {ev.rewardShow.length > 0 && (
        <WikiSection title={t.events.featuredRewardsTitle}>
          <SectionCard>
            <EventRewardList rewards={ev.rewardShow} />
          </SectionCard>
        </WikiSection>
      )}

      {ev.attendanceDays.length > 0 && (
        <WikiSection title={t.events.attendanceTitle}>
          <DataTable>
            <thead>
              <tr>
                <th>{t.events.colDay}</th>
                <th>{t.events.colDescription}</th>
                <th>{t.events.colRewards}</th>
              </tr>
            </thead>
            <tbody>
              {ev.attendanceDays.map((d) => (
                <tr key={d.id}>
                  <td className="num">
                    {formatMessage(t.events.attendanceDay, { day: d.day })}
                    {d.special && (
                      <span
                        className="md-pill accent"
                        style={{ marginLeft: 'var(--wiki-space-2)' }}
                      >
                        {t.events.attendanceSpecial}
                      </span>
                    )}
                  </td>
                  <td>
                    {d.description ? resolveLocalizedText(d.description, locale) : '—'}
                  </td>
                  <td>
                    <EventRewardList rewards={d.rewards} compact />
                  </td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        </WikiSection>
      )}

      {ev.repeatStages.length > 0 && (
        <WikiSection title={t.events.repeatStagesTitle}>
          <DataTable>
            <thead>
              <tr>
                <th>{t.events.colStage}</th>
                <th>{t.events.stageFirstDrop}</th>
                <th>{t.events.stageExtraDrop}</th>
              </tr>
            </thead>
            <tbody>
              {ev.repeatStages.map((stage) => (
                <tr key={stage.id}>
                  <td>
                    <div className="stack-sm" style={{ gap: 2 }}>
                      <span className="t-title-sm" style={{ fontWeight: 500 }}>
                        {resolveLocalizedText(stage.normalName, locale)}
                      </span>
                      {stage.normalDesc && (
                        <span className="muted t-body-sm">
                          {resolveLocalizedText(stage.normalDesc, locale)}
                        </span>
                      )}
                      {stage.extraDropCount && (
                        <span className="muted t-label-sm num">
                          {formatMessage(t.events.stageExtraDropCount, {
                            count: stage.extraDropCount,
                          })}
                        </span>
                      )}
                    </div>
                  </td>
                  <td>
                    <EventRewardList rewards={stage.firstDrops} compact />
                  </td>
                  <td>
                    <EventRewardList rewards={stage.extraDrops} compact />
                  </td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        </WikiSection>
      )}

      {ev.cultivation && (
        <>
          <WikiSection title={t.events.cultivationTitle}>
            <SectionCard>
              <KeyValueGrid
                columns={4}
                variant="tiles"
                items={[
                  {
                    label: t.events.culTrainingDays,
                    value: (
                      <span className="num">
                        {ev.cultivation.trainingDayNums.join(' / ')}
                      </span>
                    ),
                  },
                  {
                    label: t.events.culActionCount,
                    value: <span className="num">{ev.cultivation.actionCount}</span>,
                  },
                  {
                    label: t.events.culExpeditionCount,
                    value: <span className="num">{ev.cultivation.expeditionCount}</span>,
                  },
                  {
                    label: t.events.culStamina,
                    value: (
                      <span className="num">
                        {ev.cultivation.defaultStamina} / {ev.cultivation.maxStamina}
                      </span>
                    ),
                  },
                ]}
              />
            </SectionCard>
          </WikiSection>

          {ev.cultivation.trials.length > 0 && (
            <WikiSection title={t.events.culTrialsTitle}>
              <DataTable>
                <thead>
                  <tr>
                    <th>{t.events.colStage}</th>
                    <th>{t.events.colGoal}</th>
                    <th>{t.events.colDescription}</th>
                  </tr>
                </thead>
                <tbody>
                  {ev.cultivation.trials.map((trial) => (
                    <tr key={trial.trialId}>
                      <td>
                        <div className="stack-sm" style={{ gap: 2 }}>
                          <span className="t-title-sm" style={{ fontWeight: 500 }}>
                            {resolveLocalizedText(trial.name, locale)}
                          </span>
                          <span className="muted t-label-sm num">
                            {formatMessage(t.events.culTrialPhase, { phase: trial.phase })}
                          </span>
                        </div>
                      </td>
                      <td className="num">
                        {trial.goals.length > 0 ? trial.goals.join(' / ') : '—'}
                      </td>
                      <td>
                        {trial.goalDescriptions.length > 0
                          ? trial.goalDescriptions
                              .map((d) => resolveLocalizedText(d, locale))
                              .filter(Boolean)
                              .join(' · ')
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </DataTable>
            </WikiSection>
          )}

          {ev.cultivation.startings.length > 0 && (
            <WikiSection title={t.events.culStartingsTitle}>
              <div className="grid-2">
                {ev.cultivation.startings.map((st) => (
                  <SectionCard key={st.startingId}>
                    <div className="stack-sm">
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 'var(--wiki-space-2)',
                          flexWrap: 'wrap',
                        }}
                      >
                        <h3 className="t-title-sm" style={{ margin: 0 }}>
                          {resolveLocalizedText(st.name, locale)}
                        </h3>
                        <span className="md-pill num">
                          {formatMessage(t.events.difficultyLabel, { level: st.difficulty })}
                        </span>
                      </div>
                      {st.description && (
                        <p className="muted t-body-sm" style={{ margin: 0 }}>
                          {resolveLocalizedText(st.description, locale)}
                        </p>
                      )}
                      {st.unlockDesc && (
                        <p className="muted t-label-sm" style={{ margin: 0 }}>
                          {resolveLocalizedText(st.unlockDesc, locale)}
                        </p>
                      )}
                    </div>
                  </SectionCard>
                ))}
              </div>
            </WikiSection>
          )}

          {ev.cultivation.endings.length > 0 && (
            <WikiSection title={t.events.culEndingsTitle}>
              <div className="grid-2">
                {ev.cultivation.endings.map((ed) => (
                  <SectionCard key={ed.endingId}>
                    <div className="stack-sm">
                      <h3 className="t-title-sm" style={{ margin: 0 }}>
                        {resolveLocalizedText(ed.name, locale)}
                      </h3>
                      {ed.description && (
                        <p className="muted t-body-sm" style={{ margin: 0 }}>
                          {resolveLocalizedText(ed.description, locale)}
                        </p>
                      )}
                      {ed.unlockDesc && (
                        <p className="muted t-label-sm" style={{ margin: 0 }}>
                          {resolveLocalizedText(ed.unlockDesc, locale)}
                        </p>
                      )}
                    </div>
                  </SectionCard>
                ))}
              </div>
            </WikiSection>
          )}

          {ev.cultivation.shopItems.length > 0 && (
            <WikiSection
              title={`${t.events.culShopTitle} (${formatMessage(t.events.shopItemCountUnit, { count: ev.cultivation.shopItemCount })})`}
            >
              <DataTable>
                <thead>
                  <tr>
                    <th>{t.events.colItem}</th>
                    <th>{t.events.colDescription}</th>
                    <th>{t.events.culShopCost}</th>
                  </tr>
                </thead>
                <tbody>
                  {ev.cultivation.shopItems.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 'var(--wiki-space-2)',
                          }}
                        >
                          {item.iconUrl && (
                            <img
                              src={item.iconUrl}
                              alt=""
                              aria-hidden="true"
                              style={{ width: 24, height: 24, objectFit: 'contain' }}
                            />
                          )}
                          <span>{resolveLocalizedText(item.name, locale)}</span>
                        </div>
                      </td>
                      <td className="t-body-sm muted">
                        {item.description ? resolveLocalizedText(item.description, locale) : '—'}
                      </td>
                      <td className="num">{item.cost}</td>
                    </tr>
                  ))}
                </tbody>
              </DataTable>
            </WikiSection>
          )}
        </>
      )}

      {ev.subItemMilestones.length > 0 && (
        <WikiSection title={t.events.subItemsTitle}>
          <DataTable>
            <thead>
              <tr>
                <th>{t.events.colStage}</th>
                <th>{t.events.subItemsNeed}</th>
                <th>{t.events.subItemsReward}</th>
              </tr>
            </thead>
            <tbody>
              {ev.subItemMilestones.map((m) => (
                <tr key={m.id}>
                  <td>
                    <div className="stack-sm" style={{ gap: 2 }}>
                      <span className="t-title-sm" style={{ fontWeight: 500 }}>
                        {resolveLocalizedText(m.name, locale)}
                      </span>
                      <span className="muted t-label-sm num">
                        {formatMessage(t.events.dayLabel, { day: m.unlockTime })}
                      </span>
                    </div>
                  </td>
                  <td>
                    <EventRewardList rewards={m.submitItems} compact />
                  </td>
                  <td>
                    <EventRewardList rewards={m.rewards} compact />
                  </td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        </WikiSection>
      )}

      {ev.kiboSurveys.length > 0 && (
        <WikiSection title={t.events.surveysTitle}>
          <DataTable>
            <thead>
              <tr>
                <th>{t.events.colStage}</th>
                <th>{t.events.colDescription}</th>
                <th>{t.events.kiboIdListLabel}</th>
              </tr>
            </thead>
            <tbody>
              {ev.kiboSurveys.map((sv) => (
                <tr key={sv.id}>
                  <td>
                    <div className="stack-sm" style={{ gap: 2 }}>
                      <span className="t-title-sm" style={{ fontWeight: 500 }}>
                        {resolveLocalizedText(sv.name, locale)}
                      </span>
                      <span className="muted t-label-sm num">
                        {formatMessage(t.events.dayLabel, { day: sv.unlockTime })}
                      </span>
                    </div>
                  </td>
                  <td className="t-body-sm muted">
                    {sv.description ? resolveLocalizedText(sv.description, locale) : '—'}
                  </td>
                  <td>
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 'var(--wiki-space-1)',
                      }}
                    >
                      {sv.kiboIds.map((kid) => (
                        <EntityLink
                          key={kid}
                          kind="kibo"
                          id={`kibo-${kid}`}
                          compact
                          fallbackLabel={`#${kid}`}
                        />
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        </WikiSection>
      )}

      {ev.guideCards.length > 0 && (
        <WikiSection title={t.events.guidesTitle}>
          <div className="grid-2">
            {ev.guideCards.map((gc) => (
              <SectionCard key={gc.id}>
                <div className="stack-sm">
                  <h3 className="t-title-sm" style={{ margin: 0 }}>
                    {resolveLocalizedText(gc.name, locale)}
                  </h3>
                  {gc.description && (
                    <p className="muted t-body-sm" style={{ margin: 0 }}>
                      {resolveLocalizedText(gc.description, locale)}
                    </p>
                  )}
                  <EventRewardList rewards={gc.rewards} compact />
                </div>
              </SectionCard>
            ))}
          </div>
        </WikiSection>
      )}

      {ev.followChannels.length > 0 && (
        <WikiSection title={t.events.followTitle}>
          <SectionCard>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 'var(--wiki-space-2)',
              }}
            >
              {ev.followChannels.map((ch) => (
                <span key={ch.id} className="md-pill">
                  {ch.iconUrl && (
                    <img
                      src={ch.iconUrl}
                      alt=""
                      aria-hidden="true"
                      style={{ width: 16, height: 16, objectFit: 'contain' }}
                    />
                  )}
                  <span>{resolveLocalizedText(ch.name, locale)}</span>
                </span>
              ))}
            </div>
          </SectionCard>
        </WikiSection>
      )}

      {ev.tasks.length > 0 && (
        <WikiSection title={t.events.tasksTitle}>
          <DataTable>
            <thead>
              <tr>
                <th>{t.events.colDescription}</th>
                <th>{t.events.colRewards}</th>
              </tr>
            </thead>
            <tbody>
              {ev.tasks.map((task) => {
                const condParts = task.finishCondition?.split('|')
                const matchedTrainTaskId =
                  condParts && condParts.length >= 3 && condParts[0] === '61014'
                    ? Number(condParts[2])
                    : undefined
                const heroTrial = matchedTrainTaskId
                  ? ev.heroTrials.find((ht) => ht.trainTaskId === matchedTrainTaskId)
                  : undefined
                const descText = resolveLocalizedText(task.description, locale)
                return (
                  <tr key={task.id}>
                    <td>
                      {heroTrial ? (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 'var(--wiki-space-2)',
                            flexWrap: 'wrap',
                          }}
                        >
                          {heroTrial.heroEntryId ? (
                            <EntityLink
                              kind="character"
                              id={heroTrial.heroEntryId}
                              fallbackLabel={`#${heroTrial.heroId}`}
                            />
                          ) : (
                            <span className="md-pill num">#{heroTrial.heroId}</span>
                          )}
                          {descText && <span>{descText}</span>}
                        </div>
                      ) : (
                        descText
                      )}
                    </td>
                    <td>
                      <EventRewardList rewards={task.rewards} compact />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </DataTable>
        </WikiSection>
      )}
    </div>
  )
}
