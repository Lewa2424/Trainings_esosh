import { useMemo, useRef, useState } from 'react'
import { resolveAssetSrc } from '../assets/characterKit'
import { t } from '../content/i18n'
import { buildAcknowledgmentResult } from '../engine/scoring'
import type { AttemptResult, Scenario } from '../engine/types'
import type { ProgressStore } from '../progress/localStore'
import { createLocalProgressStore } from '../progress/localStore'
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
  /** When embedded in combined modules — hide back, custom CTA handled by parent */
  embedded?: boolean
  onContinue?: () => void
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
}: InformationalViewerProps) {
  const infoContent = scenario.info
  if (!infoContent) {
    throw new Error(`Scenario ${scenario.id} is informational but has no info block`)
  }
  const info = infoContent

  const store = useMemo(
    () => progressStore ?? createLocalProgressStore(),
    [progressStore],
  )
  const startedAt = useRef(Date.now())
  const [done, setDone] = useState(false)
  const [ackLabel, setAckLabel] = useState<string | null>(null)

  function acknowledge() {
    const result = buildAcknowledgmentResult({
      scenario,
      startedAt: startedAt.current,
      finishedAt: Date.now(),
    })
    const saved = store.saveAttempt(result)
    setDone(true)
    setAckLabel(
      info.acknowledgmentLabelKey
        ? t(info.acknowledgmentLabelKey)
        : t('info.acknowledged'),
    )
    onAcknowledged?.(result)
    void toExternalAttemptPayload(result, {
      courseId,
      moduleId,
      locale: scenario.localeDefault,
    })
    void saved
    onContinue?.()
  }

  return (
    <main className={`trainer trainer--info${embedded ? ' trainer--embedded' : ''}`}>
      {!embedded ? (
        <header className="trainer__header">
          <div>
            {onBack ? (
              <button type="button" className="btn-back" onClick={onBack}>
                ← До каталогу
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

      <div className="info-layout">
        <figure className="info-hero">
          <img
            src={resolveAssetSrc(info.heroAssetId)}
            alt=""
            draggable={false}
          />
          <figcaption>{t('info.heroCaption')}</figcaption>
        </figure>

        <div className="info-body">
          {info.sections.map((section) => (
            <section key={section.titleKey} className="info-section">
              <h2>{t(section.titleKey)}</h2>
              <p>{t(section.bodyKey)}</p>
            </section>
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
              <strong>{ackLabel ?? t('info.acknowledged')}</strong>
              <p>{t('info.ackHint')}</p>
              {!embedded && onBack ? (
                <button type="button" className="btn btn--secondary" onClick={onBack}>
                  {t('info.backCatalog')}
                </button>
              ) : null}
            </div>
          )}
        </div>
      </div>

      <footer className="trainer__footer">{t(scenario.disclaimerKey)}</footer>
    </main>
  )
}
