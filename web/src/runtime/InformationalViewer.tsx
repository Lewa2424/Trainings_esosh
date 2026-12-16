import { useMemo, useRef, useState } from 'react'
import { resolveAssetSrc } from '../assets/characterKit'
import { t } from '../content/i18n'
import { buildAcknowledgmentResult } from '../engine/scoring'
import type { AttemptResult, InfoSection, Scenario } from '../engine/types'
import type { ProgressStore } from '../progress/localStore'
import { createLocalProgressStore } from '../progress/localStore'
import { EmergencyCallVisual } from '../ui/EmergencyCallVisual'
import { TourniquetPartsVisual } from '../ui/TourniquetPartsVisual'
import { AirwayObstructionVisual } from '../ui/AirwayObstructionVisual'
import { WoundPackingMaterialsVisual } from '../ui/WoundPackingMaterialsVisual'
import '../ui/trainer.css'
import { toExternalAttemptPayload } from './exportTypes'

export interface InformationalViewerProps {
  scenario: Scenario
  moduleLabel?: string
  courseId?: string
  moduleId?: string
  progressStore?: ProgressStore
  onBack?: () => void
  onAcknowledged?: (result: AttemptResult) => void
  embedded?: boolean
  /** Combined: go to practice phase without finishing course step */
  onContinue?: () => void
  onContinueCourse?: () => void
  hasNextModule?: boolean
}

export function InformationalViewer({
  scenario,
  moduleLabel,
  courseId,
  moduleId,
  progressStore,
  onBack,
  onAcknowledged,
  embedded,
  onContinue,
  onContinueCourse,
  hasNextModule,
}: InformationalViewerProps) {
  const infoContent = scenario.info
  if (!infoContent) {
    throw new Error(`Scenario ${scenario.id} needs an info block`)
  }
  const info = infoContent

  const store = useMemo(
    () => progressStore ?? createLocalProgressStore(),
    [progressStore],
  )
  const startedAt = useRef(Date.now())
  const [done, setDone] = useState(false)

  function acknowledge() {
    const result = buildAcknowledgmentResult({
      scenario,
      startedAt: startedAt.current,
      finishedAt: Date.now(),
    })
    store.saveAttempt(result)
    onAcknowledged?.(result)
    void toExternalAttemptPayload(result, {
      courseId,
      moduleId,
      locale: scenario.localeDefault,
    })

    if (onContinue) {
      onContinue()
      return
    }
    if (onContinueCourse && hasNextModule) {
      onContinueCourse()
      return
    }
    setDone(true)
  }

  return (
    <main className={`trainer trainer--info${embedded ? ' trainer--embedded' : ''}`}>
      {!embedded ? (
        <header className="trainer__header">
          <div>
            {onBack ? (
              <button type="button" className="btn-back" onClick={onBack}>
                ← {t('nav.catalog')}
              </button>
            ) : null}
            <div className="trainer__brand">{t('app.brand')}</div>
            <div className="trainer__tag">
              {t('info.tag')}
              {moduleLabel ? ` · ${moduleLabel}` : ''}
            </div>
          </div>
        </header>
      ) : null}

      <h1>{t(scenario.titleKey)}</h1>
      <p className="trainer__lead">{t(scenario.subtitleKey)}</p>

      <div
        className={
          info.visual === 'emergency-call'
            ? 'info-layout info-layout--emergency'
            : info.visual === 'tourniquet-parts'
              ? 'info-layout info-layout--tq'
              : info.visual === 'wound-packing-materials'
                ? 'info-layout info-layout--materials'
                  : info.visual === 'airway-obstruction'
                    ? 'info-layout info-layout--airway'
                    : info.layout === 'stacked'
                      ? 'info-layout info-layout--stacked'
                      : 'info-layout'
        }
      >
        {info.visual === 'emergency-call' ? (
          <EmergencyCallVisual />
        ) : info.visual === 'tourniquet-parts' ? (
          <TourniquetPartsVisual />
        ) : info.visual === 'wound-packing-materials' ? (
          <WoundPackingMaterialsVisual />
        ) : info.visual === 'airway-obstruction' ? (
          <AirwayObstructionVisual />
        ) : info.heroAssetId ? (
          <figure className="info-hero">
            <img
              src={resolveAssetSrc(info.heroAssetId)}
              alt=""
              draggable={false}
            />
          </figure>
        ) : null}

        <div className="info-body">
          {info.sections.map((section) => (
            <InfoSectionBlock key={section.titleKey} section={section} />
          ))}

          {!done ? (
            <button
              type="button"
              className="btn btn--primary info-ack"
              onClick={acknowledge}
            >
              {t(info.acknowledgeKey ?? 'info.acknowledge')}
            </button>
          ) : (
            <div className="info-done" role="status">
              <strong>{t(info.acknowledgmentLabelKey ?? 'info.acknowledged')}</strong>
              <p>{t('info.ackHint')}</p>
              <div className="info-done__actions">
                {onContinueCourse && hasNextModule ? (
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={onContinueCourse}
                  >
                    {t('nav.nextModule')}
                  </button>
                ) : null}
                {onBack ? (
                  <button type="button" className="btn btn--secondary" onClick={onBack}>
                    {t('nav.finishToCatalog')}
                  </button>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </div>

      <footer className="trainer__footer">{t(scenario.disclaimerKey)}</footer>
    </main>
  )
}

function InfoSectionBlock({ section }: { section: InfoSection }) {
  const List = section.ordered ? 'ol' : 'ul'
  const text = (
    <>
      <h2>{t(section.titleKey)}</h2>
      <p>{t(section.bodyKey)}</p>
      {section.items?.length ? (
        <List className="info-section__list">
          {section.items.map((item) => (
            <li key={item.textKey}>
              {item.leadKey ? <strong>{t(item.leadKey)} </strong> : null}
              {t(item.textKey)}
            </li>
          ))}
        </List>
      ) : null}
      {section.noteKey ? (
        <p className="info-section__note">{t(section.noteKey)}</p>
      ) : null}
    </>
  )
  const className = [
    'info-section',
    section.tone === 'memo' ? 'info-section--memo' : '',
    section.figure ? 'info-section--figure' : '',
  ]
    .filter(Boolean)
    .join(' ')

  if (!section.figure) {
    return <section className={className}>{text}</section>
  }
  return (
    <section
      className={className}
      style={{ ['--info-figure-w' as string]: `${section.figure.maxWidth}px` }}
    >
      <div className="info-section__text">{text}</div>
      <figure className="info-section__figure">
        <img src={resolveAssetSrc(section.figure.assetId)} alt="" draggable={false} />
        {section.figure.captionKey ? (
          <figcaption>{t(section.figure.captionKey)}</figcaption>
        ) : null}
      </figure>
    </section>
  )
}
