import { useEffect, useMemo, useRef, useState } from 'react'
import { resolveAssetSrc } from '../assets/characterKit'
import { t } from '../content/i18n'
import { buildAttemptResult, summarizeRhythm } from '../engine/scoring'
import type {
  AssessmentEvent,
  AttemptResult,
  HazardDetectStep,
  HotspotStep,
  RhythmStep,
  Scenario,
  StepResult,
  TrainerMode,
} from '../engine/types'
import { ChoiceSelect } from '../mechanics/ChoiceSelect'
import { HazardDetect } from '../mechanics/HazardDetect'
import { HotspotScene } from '../mechanics/HotspotScene'
import { ImageSelect } from '../mechanics/ImageSelect'
import type { ProgressStore } from '../progress/localStore'
import { createLocalProgressStore } from '../progress/localStore'
import '../ui/trainer.css'
import { toExternalAttemptPayload } from './exportTypes'

export interface ScenarioRunnerProps {
  scenario: Scenario
  moduleLabel?: string
  previewAssetIds?: string[]
  initialMode?: TrainerMode
  courseId?: string
  moduleId?: string
  progressStore?: ProgressStore
  onBack?: () => void
  onComplete?: (result: AttemptResult) => void
  onDispose?: () => void
  onContinueCourse?: () => void
  hasNextModule?: boolean
}

export function ScenarioRunner({
  scenario,
  moduleLabel,
  previewAssetIds,
  initialMode = 'train',
  courseId,
  moduleId,
  progressStore,
  onBack,
  onComplete,
  onDispose,
  onContinueCourse,
  hasNextModule,
}: ScenarioRunnerProps) {
  const store = useMemo(
    () => progressStore ?? createLocalProgressStore(),
    [progressStore],
  )
  const [mode, setMode] = useState<TrainerMode>(initialMode)
  const [running, setRunning] = useState(false)
  const [stepIndex, setStepIndex] = useState(0)
  const [status, setStatus] = useState(t('status.ready'))
  const [statusTone, setStatusTone] = useState<'neutral' | 'good' | 'bad' | 'warn'>(
    'neutral',
  )
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [foundHazards, setFoundHazards] = useState<string[]>([])
  const [falseMarks, setFalseMarks] = useState(0)
  const [marker, setMarker] = useState<{ x: number; y: number } | null>(null)
  const [pulse, setPulse] = useState<{ x: number; y: number; ok: boolean } | null>(
    null,
  )
  const [rate, setRate] = useState<number | null>(null)
  const [count, setCount] = useState(0)
  const [timeLeft, setTimeLeft] = useState(15)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<AttemptResult | null>(null)

  const startedAt = useRef(0)
  const stepResults = useRef<StepResult[]>([])
  const rhythmEvents = useRef<AssessmentEvent[]>([])
  const rhythmState = useRef<'idle' | 'ready' | 'run' | 'done'>('idle')
  const rhythmTimer = useRef<number | null>(null)
  const rhythmStarted = useRef(0)

  const step = scenario.steps[stepIndex]
  const trainMode = mode === 'train'
  const ui = scenario.ui ?? {
    previewAssetIds: [],
    showStepProgress: true,
  }
  const previews = previewAssetIds?.length
    ? previewAssetIds
    : ui.previewAssetIds
  const showRhythm =
    Boolean(ui.showRhythmMetrics) &&
    (!running || step?.mechanic === 'rhythm')
  const showHazards =
    Boolean(ui.showHazardMetrics) &&
    (running ? step?.mechanic === 'hazard-detect' : true)
  const showStepProgress = ui.showStepProgress !== false

  useEffect(() => () => onDispose?.(), [onDispose])

  function clearRhythmTimer() {
    if (rhythmTimer.current != null) {
      window.clearInterval(rhythmTimer.current)
      rhythmTimer.current = null
    }
  }

  function resetAll() {
    clearRhythmTimer()
    setRunning(false)
    setStepIndex(0)
    setSelectedOption(null)
    setFoundHazards([])
    setFalseMarks(0)
    setMarker(null)
    setPulse(null)
    setRate(null)
    setCount(0)
    setTimeLeft(15)
    setProgress(0)
    setResult(null)
    setStatus(t('status.ready'))
    setStatusTone('neutral')
    stepResults.current = []
    rhythmEvents.current = []
    rhythmState.current = 'idle'
  }

  function start() {
    resetAll()
    startedAt.current = Date.now()
    setRunning(true)
    const first = scenario.steps[0]
    setStatus(t(first.instructionKey))
    setStatusTone('neutral')
    if (first.mechanic === 'rhythm') {
      rhythmState.current = 'ready'
      setTimeLeft(Math.ceil((first as RhythmStep).durationMs / 1000))
    }
  }

  function finishAttempt(finalSteps: StepResult[]) {
    clearRhythmTimer()
    const attempt = buildAttemptResult({
      scenario,
      mode,
      stepResults: finalSteps,
      startedAt: startedAt.current,
      finishedAt: Date.now(),
    })
    store.saveAttempt(attempt)
    store.queueRemoteVerification?.(attempt)
    setResult(attempt)
    setRunning(false)
    setStatus(attempt.passed ? t('result.pass') : t('result.fail'))
    setStatusTone(attempt.passed ? 'good' : 'warn')
    onComplete?.(attempt)
    void toExternalAttemptPayload(attempt, {
      courseId,
      moduleId,
      locale: scenario.localeDefault,
    })
  }

  function completeStep(stepResult: StepResult) {
    const nextResults = [...stepResults.current, stepResult]
    stepResults.current = nextResults

    if (!stepResult.passed && mode === 'exam') {
      finishAttempt(nextResults)
      return
    }

    if (stepIndex >= scenario.steps.length - 1) {
      finishAttempt(nextResults)
      return
    }

    const nextIndex = stepIndex + 1
    setStepIndex(nextIndex)
    setSelectedOption(null)
    setFoundHazards([])
    setFalseMarks(0)
    setMarker(null)
    setPulse(null)
    setRate(null)
    setCount(0)
    setProgress(0)
    const next = scenario.steps[nextIndex]
    setStatus(t(next.instructionKey))
    setStatusTone('neutral')
    if (next.mechanic === 'rhythm') {
      rhythmEvents.current = []
      rhythmState.current = 'ready'
      setTimeLeft(Math.ceil((next as RhythmStep).durationMs / 1000))
    }
  }

  function onOptionSelect(
    mechanic: 'image-select' | 'choice-select',
    optionId: string,
    ok: boolean,
  ) {
    if (!running || step.mechanic !== mechanic) return
    setSelectedOption(optionId)
    if (ok) {
      setStatusTone('good')
      completeStep({
        stepId: step.id,
        passed: true,
        criticalError: false,
        metrics: { optionId, ok: true },
      })
      return
    }
    setStatusTone('bad')
    setStatus(t(step.instructionKey))
    if (mode === 'exam') {
      completeStep({
        stepId: step.id,
        passed: false,
        criticalError: Boolean(step.criticalOnFail),
        metrics: { optionId, ok: false },
      })
    }
  }

  function onHazardMark(regionId: string | null, _point: { x: number; y: number }) {
    if (!running || step.mechanic !== 'hazard-detect') return
    const hs = step as HazardDetectStep
    if (!regionId) {
      setFalseMarks((n) => n + 1)
      if (trainMode) {
        setStatusTone('warn')
        setStatus(t('hazard.miss'))
      }
      return
    }
    const isRequired = hs.requiredHazardIds.includes(regionId)
    const isDistractor = hs.distractorIds?.includes(regionId)
    if (isRequired) {
      setFoundHazards((prev) =>
        prev.includes(regionId) ? prev : [...prev, regionId],
      )
      setStatusTone('good')
      setStatus(t('hazard.found'))
      return
    }
    if (isDistractor) {
      setFalseMarks((n) => n + 1)
      if (trainMode || hs.allowFalseMarksInTrain) {
        setStatusTone('warn')
        setStatus(t('hazard.distractor'))
      }
    }
  }

  function onHazardConfirm() {
    if (!running || step.mechanic !== 'hazard-detect') return
    const hs = step as HazardDetectStep
    const foundRequired = hs.requiredHazardIds.filter((id) =>
      foundHazards.includes(id),
    ).length
    const passed = foundRequired >= hs.minRequiredFound
    completeStep({
      stepId: hs.id,
      passed,
      criticalError: Boolean(hs.criticalOnFail) && !passed,
      metrics: {
        foundRequired,
        requiredTotal: hs.requiredHazardIds.length,
        falseMarks,
        coordinatesStatus: hs.coordinatesStatus,
      },
    })
  }

  function onHotspotTap(point: { x: number; y: number }, hitIds: string[]) {
    if (!running) return
    if (step.mechanic === 'hotspot') {
      const hs = step as HotspotStep
      const ok = hs.correctRegionIds.some((id) => hitIds.includes(id))
      setMarker(point)
      if (ok) {
        setStatusTone('good')
        completeStep({
          stepId: hs.id,
          passed: true,
          criticalError: false,
          metrics: { x: point.x, y: point.y, ok: true },
        })
        return
      }
      setStatusTone('bad')
      if (mode === 'exam' || !hs.allowRetryInTrain) {
        completeStep({
          stepId: hs.id,
          passed: false,
          criticalError: Boolean(hs.criticalOnFail),
          metrics: { x: point.x, y: point.y, ok: false },
        })
      }
      return
    }
    if (step.mechanic === 'rhythm') handleRhythmTap(point, hitIds)
  }

  function handleRhythmTap(point: { x: number; y: number }, hitIds: string[]) {
    const rs = step as RhythmStep
    if (rhythmState.current === 'done' || rhythmState.current === 'idle') return
    const now = performance.now()
    if (rhythmState.current === 'ready') {
      rhythmState.current = 'run'
      rhythmStarted.current = now
      rhythmTimer.current = window.setInterval(() => {
        const elapsed = performance.now() - rhythmStarted.current
        setTimeLeft(Math.max(0, Math.ceil((rs.durationMs - elapsed) / 1000)))
        setProgress(Math.min(100, (elapsed / rs.durationMs) * 100))
        if (elapsed >= rs.durationMs) finishRhythm(rs)
      }, 50)
    }
    if (now - rhythmStarted.current >= rs.durationMs) {
      finishRhythm(rs)
      return
    }
    const ok = hitIds.includes(rs.requireRegionId)
    const last = rhythmEvents.current.at(-1)
    let goodInterval = false
    if (last) {
      const delta = now - last.at
      goodInterval =
        delta >= rs.goodIntervalMs[0] && delta <= rs.goodIntervalMs[1]
    }
    rhythmEvents.current.push({
      stepId: rs.id,
      type: 'rhythm-tap',
      ok,
      at: now,
      meta: { goodInterval, x: point.x, y: point.y },
    })
    setCount(rhythmEvents.current.length)
    setPulse({ x: point.x, y: point.y, ok: mode === 'exam' ? true : ok })
    if (trainMode) {
      const recent = rhythmEvents.current.slice(-6)
      if (recent.length > 1) {
        const bpm =
          (60000 * (recent.length - 1)) /
          (recent[recent.length - 1].at - recent[0].at)
        setRate(Math.round(bpm))
        if (!ok) setStatusTone('bad')
        else if (bpm < rs.targetBpm[0] || bpm > rs.targetBpm[1]) setStatusTone('warn')
        else setStatusTone('good')
      }
    }
  }

  function finishRhythm(rs: RhythmStep) {
    if (rhythmState.current === 'done') return
    rhythmState.current = 'done'
    clearRhythmTimer()
    setProgress(100)
    setTimeLeft(0)
    const summary = summarizeRhythm(rhythmEvents.current)
    setRate(Math.round(summary.avgBpm))
    const passed =
      summary.accuracy >= rs.minAccuracy &&
      summary.rhythmRatio >= rs.minRhythmRatio &&
      summary.avgBpm >= rs.targetBpm[0] &&
      summary.avgBpm <= rs.targetBpm[1]
    completeStep({
      stepId: rs.id,
      passed,
      criticalError: Boolean(rs.criticalOnFail) && !passed,
      metrics: {
        presses: summary.presses,
        accuracy: Number(summary.accuracy.toFixed(3)),
        rhythmRatio: Number(summary.rhythmRatio.toFixed(3)),
        avgBpm: Math.round(summary.avgBpm),
      },
    })
  }

  const awardLabel = scenario.scoring?.awardLabelKey
    ? t(scenario.scoring.awardLabelKey)
    : t('result.award.generic')

  const hazardsFound = foundHazards.filter((id) =>
    step?.mechanic === 'hazard-detect'
      ? (step as HazardDetectStep).requiredHazardIds.includes(id)
      : true,
  ).length

  return (
    <main className="trainer">
      <header className="trainer__header">
        <div>
          {onBack ? (
            <button type="button" className="btn-back" onClick={onBack}>
              ← {t('nav.catalog')}
            </button>
          ) : null}
          <div className="trainer__brand">{t('app.brand')}</div>
          <div className="trainer__tag">
            {t('app.tag')}
            {moduleLabel ? ` · ${moduleLabel}` : ''}
          </div>
        </div>
      </header>

      <h1>{t(scenario.titleKey)}</h1>
      <p className="trainer__lead">{t(scenario.subtitleKey)}</p>

      <div className="trainer__layout">
        <section className="panel scene-panel">
          <div className="scene-panel__head">
            {running ? t(step.titleKey) : t('scene.briefing')}
          </div>

          {!running && (
            <div className="scene-idle">
              {previews.map((id) => (
                <img key={id} src={resolveAssetSrc(id)} alt="" />
              ))}
            </div>
          )}

          {running && step.mechanic === 'image-select' && (
            <ImageSelect
              step={step}
              trainMode={trainMode}
              selectedId={selectedOption}
              onSelect={(id, ok) => onOptionSelect('image-select', id, ok)}
            />
          )}

          {running && step.mechanic === 'choice-select' && (
            <ChoiceSelect
              step={step}
              trainMode={trainMode}
              selectedId={selectedOption}
              onSelect={(id, ok) => onOptionSelect('choice-select', id, ok)}
            />
          )}

          {running && step.mechanic === 'hazard-detect' && (
            <HazardDetect
              step={step}
              trainMode={trainMode}
              foundIds={foundHazards}
              onMark={onHazardMark}
              onConfirm={onHazardConfirm}
            />
          )}

          {running && (step.mechanic === 'hotspot' || step.mechanic === 'rhythm') && (
            <HotspotScene
              sceneAssetId={step.sceneAssetId}
              regions={step.regions}
              showHintRegion={trainMode && step.mechanic === 'hotspot'}
              marker={marker}
              pulse={pulse}
              onTap={onHotspotTap}
            />
          )}

          <div className="scene-panel__foot">
            {running ? t(step.instructionKey) : t('status.ready')}
          </div>
        </section>

        <aside className="panel side-panel">
          <h2>{t('panel.task')}</h2>
          <div className="mode-toggle" role="group" aria-label="Режим">
            <button
              type="button"
              className={mode === 'train' ? 'active' : ''}
              aria-pressed={mode === 'train'}
              disabled={running}
              onClick={() => {
                setMode('train')
                resetAll()
              }}
            >
              {t('mode.train')}
            </button>
            <button
              type="button"
              className={mode === 'exam' ? 'active' : ''}
              aria-pressed={mode === 'exam'}
              disabled={running}
              onClick={() => {
                setMode('exam')
                resetAll()
              }}
            >
              {t('mode.exam')}
            </button>
          </div>

          <div className="metrics">
            {showStepProgress ? (
              <div className="metric">
                <small>{t('metric.step')}</small>
                <strong>
                  {running ? stepIndex + 1 : 0}
                  <span className="unit"> / {scenario.steps.length}</span>
                </strong>
              </div>
            ) : null}
            {showHazards ? (
              <div className="metric">
                <small>{t('metric.hazards')}</small>
                <strong>{running ? hazardsFound : '—'}</strong>
              </div>
            ) : null}
            {showRhythm ? (
              <>
                <div className="metric">
                  <small>{t('metric.rate')}</small>
                  <strong>{rate ?? '—'}</strong>
                  <span className="unit">/ хв</span>
                </div>
                <div className="metric">
                  <small>{t('metric.time')}</small>
                  <strong>{timeLeft}</strong>
                  <span className="unit">с</span>
                </div>
                <div className="metric">
                  <small>{t('metric.count')}</small>
                  <strong>{count}</strong>
                </div>
              </>
            ) : null}
          </div>

          {showRhythm && trainMode && running && step.mechanic === 'rhythm' ? (
            <div className="meter" aria-hidden>
              <div
                className="meter__needle"
                style={{
                  left: `${Math.min(100, Math.max(0, (((rate ?? 110) - 45) / 130) * 100))}%`,
                  display: rate == null ? 'none' : 'block',
                }}
              />
            </div>
          ) : null}

          {showRhythm && running && step.mechanic === 'rhythm' ? (
            <div className="timebar">
              <div style={{ width: `${progress}%` }} />
            </div>
          ) : null}

          <div className={`status status--${statusTone}`} role="status">
            {status}
            {trainMode && running && step.hintKey ? (
              <div className="status__hint">{t(step.hintKey)}</div>
            ) : null}
          </div>

          {!running ? (
            <button type="button" className="btn btn--primary" onClick={start}>
              {result ? t('action.retry') : t('action.start')}
            </button>
          ) : (
            <button type="button" className="btn btn--secondary" onClick={resetAll}>
              {t('action.reset')}
            </button>
          )}

          {result && (
            <div className="award" aria-live="polite">
              <strong>
                {result.passed
                  ? result.awardId
                    ? awardLabel
                    : t('result.pass')
                  : t('result.fail')}
              </strong>
              <ul>
                {result.steps.map((s) => {
                  const stepDef = scenario.steps.find((x) => x.id === s.stepId)
                  const label = stepDef ? t(stepDef.titleKey) : s.stepId
                  return (
                    <li key={s.stepId}>
                      {label}: {s.passed ? '✓' : '✗'}
                      {s.criticalError ? ` · ${t('result.critical')}` : ''}
                    </li>
                  )
                })}
              </ul>
              <div className="award__actions">
                {result.passed && onContinueCourse && hasNextModule ? (
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={onContinueCourse}
                  >
                    {t('nav.nextModule')}
                  </button>
                ) : null}
                {onBack ? (
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={onBack}
                  >
                    {t('nav.finishToCatalog')}
                  </button>
                ) : null}
              </div>
            </div>
          )}
        </aside>
      </div>

      <footer className="trainer__footer">{t(scenario.disclaimerKey)}</footer>
    </main>
  )
}
