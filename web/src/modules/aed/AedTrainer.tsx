import { useEffect, useMemo, useRef, useState } from 'react'
import { resolveAssetSrc } from '../../assets/characterKit'
import { t } from '../../content/i18n'
import { buildAttemptResult, buildAcknowledgmentResult } from '../../engine/scoring'
import type {
  AttemptResult,
  Scenario,
  StepResult,
  TrainerMode,
} from '../../engine/types'
import type { ProgressStore } from '../../progress/localStore'
import { createLocalProgressStore } from '../../progress/localStore'
import { PracticeStepHeader } from '../../runtime/PracticeStepHeader'
import { toExternalAttemptPayload } from '../../runtime/exportTypes'
import { canTrainStepBack, truncateStepResults } from '../../runtime/trainStepBack'
import '../../ui/trainer.css'
import './aed.css'
import { AedCompressionFragment } from './AedCompressionFragment'
import { AedDevicePanel, type AedDeviceScreen } from './AedDevicePanel'
import { AedPadPlace } from './AedPadPlace'
import {
  AED_PADS,
  padTargetCenter,
  type AedPhase,
  type DeviceOutcome,
} from './aedTypes'

export interface AedTrainerProps {
  scenario: Scenario
  moduleLabel?: string
  courseId?: string
  moduleId?: string
  progressStore?: ProgressStore
  onBack?: () => void
  onComplete?: (result: AttemptResult) => void
  onContinueCourse?: () => void
  hasNextModule?: boolean
}

const PHASE_ORDER: AedPhase[] = [
  'power',
  'chest-prep',
  'pads',
  'clear-before-analysis',
  'analysis',
  'decision',
  'shock',
  'cpr-resume',
]

/** Resume markers are recorded for attempt continuity, not as standalone progress steps. */
const AED_SERVICE_STEP_IDS = new Set(['post-shock-resume', 'no-shock-resume'])

const ANALYSIS_MS = 3500

type ShellPhase = 'info' | 'practice'

/**
 * Module-local AED trainer. Uses existing scoring / progress contracts.
 * Shared runtime routing: see docs/qa/parallel-m08-m10/m10-shared-patch-request.md
 */
export function AedTrainer({
  scenario,
  moduleLabel,
  courseId,
  moduleId,
  progressStore,
  onBack,
  onComplete,
  onContinueCourse,
  hasNextModule,
}: AedTrainerProps) {
  const store = useMemo(
    () => progressStore ?? createLocalProgressStore(),
    [progressStore],
  )

  const [shell, setShell] = useState<ShellPhase>(
    scenario.kind === 'combined' || scenario.info ? 'info' : 'practice',
  )
  const [mode, setMode] = useState<TrainerMode>('train')
  const [deviceOutcome, setDeviceOutcome] =
    useState<DeviceOutcome>('shock-advised')
  const [phase, setPhase] = useState<AedPhase>('briefing')
  const [running, setRunning] = useState(false)
  const [powered, setPowered] = useState(false)
  const [screen, setScreen] = useState<AedDeviceScreen>('off')
  const [contactClear, setContactClearState] = useState(true)
  const [shockArmed, setShockArmed] = useState(false)
  const [status, setStatus] = useState(t('status.ready'))
  const [statusTone, setStatusTone] = useState<'neutral' | 'good' | 'warn' | 'bad'>(
    'neutral',
  )
  const [choiceWrong, setChoiceWrong] = useState<string | null>(null)
  const [blockedShockAttempts, setBlockedShockAttempts] = useState(0)
  const [result, setResult] = useState<AttemptResult | null>(null)
  const [analysisProgress, setAnalysisProgress] = useState(0)
  const [padsMountKey, setPadsMountKey] = useState(0)
  const [cprMountKey, setCprMountKey] = useState(0)

  const startedAt = useRef(0)
  const stepResults = useRef<StepResult[]>([])
  const analysisTimer = useRef<number | null>(null)
  const analysisRaf = useRef<number | null>(null)
  /** Avoid stale contactClear inside analysis setTimeout (same-tick setState). */
  const contactClearRef = useRef(true)

  const AED_STEP_IDS_BEFORE: Record<AedPhase, string[]> = {
    briefing: [],
    power: [],
    'chest-prep': ['power'],
    pads: ['power', 'chest-prep'],
    'clear-before-analysis': ['power', 'chest-prep', 'pads'],
    analysis: ['power', 'chest-prep', 'pads', 'clear-before-analysis'],
    decision: ['power', 'chest-prep', 'pads', 'clear-before-analysis', 'analysis'],
    shock: ['power', 'chest-prep', 'pads', 'clear-before-analysis', 'analysis'],
    'cpr-resume': [
      'power',
      'chest-prep',
      'pads',
      'clear-before-analysis',
      'analysis',
      'shock',
      'post-shock-resume',
      'no-shock-resume',
    ],
    result: [],
  }

  function setContactClear(next: boolean) {
    contactClearRef.current = next
    setContactClearState(next)
  }

  const trainMode = mode === 'train'
  const completed = Boolean(result)
  /** Branch length for the chosen outcome; `decision` is UI-only, not a scored step. */
  const stepsForProgress = useMemo(() => {
    return PHASE_ORDER.filter((p) => {
      if (p === 'decision') return false
      if (deviceOutcome === 'no-shock' && p === 'shock') return false
      return true
    })
  }, [deviceOutcome])

  const progressStepResults = useMemo(() => {
    if (!result) return []
    return result.steps.filter((s) => !AED_SERVICE_STEP_IDS.has(s.stepId))
  }, [result])

  const completedProgressSteps = progressStepResults.filter((s) => s.passed).length

  const stepDisplay = (() => {
    if (completed) return completedProgressSteps
    if (!running || phase === 'briefing' || phase === 'result') return 0
    if (phase === 'decision') {
      const analysisIdx = stepsForProgress.indexOf('analysis')
      return analysisIdx >= 0 ? analysisIdx + 1 : stepsForProgress.length
    }
    const idx = stepsForProgress.indexOf(phase)
    return idx >= 0 ? idx + 1 : stepsForProgress.length
  })()

  useEffect(() => {
    return () => clearAnalysisTimers()
  }, [])

  function clearAnalysisTimers() {
    if (analysisTimer.current != null) {
      window.clearTimeout(analysisTimer.current)
      analysisTimer.current = null
    }
    if (analysisRaf.current != null) {
      window.clearInterval(analysisRaf.current)
      analysisRaf.current = null
    }
  }

  function resetPractice() {
    clearAnalysisTimers()
    setPhase('briefing')
    setRunning(false)
    setPowered(false)
    setScreen('off')
    setContactClear(true)
    setShockArmed(false)
    setChoiceWrong(null)
    setBlockedShockAttempts(0)
    setAnalysisProgress(0)
    setResult(null)
    setStatus(t('status.ready'))
    setStatusTone('neutral')
    stepResults.current = []
  }

  function start() {
    resetPractice()
    startedAt.current = Date.now()
    setRunning(true)
    setPhase('power')
    setStatus(t('m10.power.instruction'))
    setStatusTone('neutral')
  }

  function previousAedPhase(from: AedPhase): AedPhase | null {
    // Timed analysis / shock / CPR resume return to the clear checkpoint.
    if (
      from === 'analysis' ||
      from === 'decision' ||
      from === 'shock' ||
      from === 'cpr-resume'
    ) {
      return 'clear-before-analysis'
    }
    const idx = PHASE_ORDER.indexOf(from)
    if (idx <= 0) return null
    return PHASE_ORDER[idx - 1]
  }

  function enterPhaseFresh(target: AedPhase) {
    clearAnalysisTimers()
    setChoiceWrong(null)
    setBlockedShockAttempts(0)
    setAnalysisProgress(0)
    setShockArmed(false)
    stepResults.current = truncateStepResults(
      stepResults.current,
      AED_STEP_IDS_BEFORE[target],
    )
    switch (target) {
      case 'power':
        setPowered(false)
        setScreen('off')
        setContactClear(true)
        setStatus(t('m10.power.instruction'))
        break
      case 'chest-prep':
        setPowered(true)
        setScreen('attach-pads')
        setContactClear(true)
        setStatus(t('m10.chest.instruction'))
        break
      case 'pads':
        setPowered(true)
        setScreen('attach-pads')
        setContactClear(true)
        setPadsMountKey((n) => n + 1)
        setStatus(t('m10.pads.instruction'))
        break
      case 'clear-before-analysis':
        setPowered(true)
        setScreen('stand-clear')
        setContactClear(true)
        setCprMountKey((n) => n + 1)
        setStatus(t('m10.clear.instruction'))
        break
      default:
        break
    }
    setStatusTone('neutral')
    setPhase(target)
  }

  function goToPreviousStep() {
    if (
      !canTrainStepBack({
        trainMode,
        active: running && phase !== 'briefing' && phase !== 'result',
        completed,
        stepIndex: Math.max(0, stepsForProgress.indexOf(phase)),
      })
    ) {
      return
    }
    if (phase === 'power') return
    const target = previousAedPhase(phase)
    if (!target) return
    enterPhaseFresh(target)
  }

  function recordStep(step: StepResult) {
    stepResults.current = [...stepResults.current, step]
  }

  function failCritical(
    stepId: string,
    metrics: Record<string, number | string | boolean>,
  ) {
    if (!trainMode) {
      recordStep({
        stepId,
        passed: false,
        criticalError: true,
        metrics,
      })
      finishAttempt(stepResults.current)
      return
    }
    // Train must not freeze and must not lock a critical fail into the attempt.
    clearAnalysisTimers()
    setShockArmed(false)
    setStatusTone('bad')
    if (stepId === 'analysis' || stepId === 'clear-before-analysis') {
      setContactClear(false)
      setChoiceWrong(
        stepId === 'clear-before-analysis' && typeof metrics.choice === 'string'
          ? metrics.choice
          : 'touch',
      )
      setScreen('stand-clear')
      setPhase('clear-before-analysis')
      setStatus(t('m10.analysis.contactInterrupted'))
      return
    }
    if (stepId === 'shock') {
      setContactClear(false)
      setStatus(t('m10.shock.contactBlock'))
      return
    }
    setStatus(t('m10.feedback.criticalTrain'))
  }

  function finishAttempt(finalSteps: StepResult[]) {
    clearAnalysisTimers()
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
    setPhase('result')
    setShockArmed(false)
    setStatus(attempt.passed ? t('result.pass') : t('result.fail'))
    setStatusTone(attempt.passed ? 'good' : 'warn')
    onComplete?.(attempt)
    void toExternalAttemptPayload(attempt, {
      courseId,
      moduleId,
      locale: scenario.localeDefault,
    })
  }

  function goCprResume(from: 'after-shock' | 'no-shock') {
    setShockArmed(false)
    setScreen('resume-cpr')
    setPhase('cpr-resume')
    setStatus(t('m10.cpr.instruction'))
    setStatusTone('neutral')
    recordStep({
      stepId: from === 'after-shock' ? 'post-shock-resume' : 'no-shock-resume',
      passed: true,
      criticalError: false,
      metrics: { immediateResume: true, from },
    })
  }

  function onPower() {
    if (!running || phase !== 'power' || powered) return
    setPowered(true)
    setScreen('attach-pads')
    recordStep({
      stepId: 'power',
      passed: true,
      criticalError: false,
      metrics: { powered: true },
    })
    setPhase('chest-prep')
    setStatus(t('m10.chest.instruction'))
    setStatusTone('good')
  }

  function onChestChoice(id: string) {
    if (!running || phase !== 'chest-prep') return
    setChoiceWrong(null)
    if (id === 'open') {
      recordStep({
        stepId: 'chest-prep',
        passed: true,
        criticalError: false,
        metrics: { choice: id },
      })
      setPhase('pads')
      setStatus(t('m10.pads.instruction'))
      setStatusTone('neutral')
      return
    }
    if (trainMode) {
      setChoiceWrong(id)
      setStatusTone('bad')
      setStatus(t('feedback.incorrectChoice'))
      return
    }
    failCritical('chest-prep', { choice: id })
  }

  function onPadsComplete(
    ok: boolean,
    meta: Record<string, string | boolean | number>,
  ) {
    if (!running || phase !== 'pads') return
    if (!ok) {
      if (trainMode) {
        setStatusTone('bad')
        setStatus(t('m10.pads.wrong'))
        return
      }
      failCritical('pads', meta)
      return
    }
    // Guard against duplicate pointer/click completion in the same tick.
    if (stepResults.current.some((s) => s.stepId === 'pads')) return
    recordStep({
      stepId: 'pads',
      passed: true,
      criticalError: false,
      metrics: meta,
    })
    setPhase('clear-before-analysis')
    setScreen('stand-clear')
    setStatus(t('m10.clear.instruction'))
    setStatusTone('neutral')
  }

  function onClearChoice(id: string) {
    if (!running || phase !== 'clear-before-analysis') return
    setChoiceWrong(null)
    if (id === 'clear') {
      setContactClear(true)
      recordStep({
        stepId: 'clear-before-analysis',
        passed: true,
        criticalError: false,
        metrics: { clear: true },
      })
      beginAnalysis()
      return
    }
    setContactClear(false)
    if (trainMode) {
      setChoiceWrong(id)
      setStatusTone('bad')
      setStatus(t('m10.clear.contactWarn'))
      return
    }
    failCritical('clear-before-analysis', { clear: false, choice: id })
  }

  function beginAnalysis() {
    clearAnalysisTimers()
    // Analysis starts only after a clear scene; pin ref before the timeout closes.
    setContactClear(true)
    setChoiceWrong(null)
    setPhase('analysis')
    setScreen('analyzing')
    setStatus(t('m10.analysis.instruction'))
    setStatusTone('warn')
    setAnalysisProgress(0)
    const t0 = performance.now()
    analysisRaf.current = window.setInterval(() => {
      const p = Math.min(100, ((performance.now() - t0) / ANALYSIS_MS) * 100)
      setAnalysisProgress(p)
    }, 50)
    analysisTimer.current = window.setTimeout(() => {
      clearAnalysisTimers()
      setAnalysisProgress(100)
      if (!contactClearRef.current) {
        failCritical('analysis', { contactDuringAnalysis: true })
        return
      }
      recordStep({
        stepId: 'analysis',
        passed: true,
        criticalError: false,
        metrics: { completed: true, outcome: deviceOutcome },
      })
      if (deviceOutcome === 'shock-advised') {
        setScreen('shock-advised')
        setShockArmed(true)
        setStatus(t('m10.decision.shockAdvised'))
        setStatusTone('warn')
        setPhase('shock')
      } else {
        setScreen('no-shock')
        setShockArmed(false)
        setStatus(t('m10.decision.noShock'))
        setStatusTone('good')
        setPhase('decision')
        // Immediate CPR — no «Далі» gate
        window.setTimeout(() => goCprResume('no-shock'), 600)
      }
    }, ANALYSIS_MS)
  }

  function onContactDuringAnalysis(touching: boolean) {
    if (!running || phase !== 'analysis') return
    setContactClear(!touching)
    if (!touching) return
    clearAnalysisTimers()
    setAnalysisProgress(0)
    if (trainMode) {
      // Recoverable: explain and return to the clear step so analysis can restart.
      setChoiceWrong('touch')
      setScreen('stand-clear')
      setStatusTone('bad')
      setStatus(t('m10.analysis.contactInterrupted'))
      setPhase('clear-before-analysis')
      return
    }
    failCritical('analysis', { contactDuringAnalysis: true })
  }

  function onShock() {
    if (!running || phase !== 'shock') return
    if (!contactClear) {
      failCritical('shock', { contactDuringShock: true })
      return
    }
    setShockArmed(false)
    setScreen('shock-delivered')
    recordStep({
      stepId: 'shock',
      passed: true,
      criticalError: false,
      metrics: { shockDelivered: true, noNaturalisticEffect: true },
    })
    setStatus(t('m10.shock.done'))
    setStatusTone('good')
    // Immediate CPR resume — no fake «heart restarted» claim
    window.setTimeout(() => goCprResume('after-shock'), 700)
  }

  function onShockBlocked() {
    if (!running) return
    setBlockedShockAttempts((n) => n + 1)
    if (phase === 'shock' && shockArmed) return
    setStatusTone('warn')
    setStatus(t('m10.shock.inactive'))
  }

  function onCprComplete(
    ok: boolean,
    meta: Record<string, number | string | boolean>,
  ) {
    if (!running || phase !== 'cpr-resume') return
    recordStep({
      stepId: 'cpr-resume',
      passed: ok,
      criticalError: false,
      metrics: meta,
    })
    finishAttempt(stepResults.current)
  }

  function acknowledgeInfo() {
    const ack = buildAcknowledgmentResult({
      scenario,
      startedAt: Date.now(),
      finishedAt: Date.now(),
    })
    store.saveAttempt(ack)
    setShell('practice')
  }

  const awardLabel = scenario.scoring?.awardLabelKey
    ? t(scenario.scoring.awardLabelKey)
    : t('m10.award')

  if (shell === 'info' && scenario.info) {
    return (
      <main className="trainer trainer--info aed-trainer">
        <header className="trainer__header">
          <div>
            {onBack ? (
              <button type="button" className="btn-back" onClick={onBack}>
                ← {t('nav.catalog')}
              </button>
            ) : null}
            <div className="trainer__brand">{t('app.brand')}</div>
            <div className="trainer__tag">{t('info.tag')}</div>
            <h1>{t(scenario.titleKey)}</h1>
            <p className="trainer__lead">{t(scenario.subtitleKey)}</p>
          </div>
        </header>
        <div className="info-body">
          <img
            className="aed-info-hero"
            src={resolveAssetSrc('aed-device-front')}
            alt=""
            draggable={false}
          />
          {scenario.info.sections.map((sec) => (
            <section key={sec.titleKey} className="info-section">
              <h2>{t(sec.titleKey)}</h2>
              <p>{t(sec.bodyKey)}</p>
            </section>
          ))}
          <div className="aed-scheme-card">
            <img
              src={resolveAssetSrc('aed-pad-pair-reference')}
              alt=""
              draggable={false}
            />
            <p>{t('m10.info.schemeCard')}</p>
          </div>
          <button
            type="button"
            className="btn btn--primary"
            onClick={acknowledgeInfo}
          >
            {t(scenario.info.acknowledgeKey ?? 'nav.continuePractice')}
          </button>
        </div>
        <footer className="trainer__footer">{t(scenario.disclaimerKey)}</footer>
      </main>
    )
  }

  return (
    <main className="trainer aed-trainer">
      <header className="trainer__header">
        <div>
          {onBack ? (
            <button type="button" className="btn-back" onClick={onBack}>
              ← {t('nav.catalog')}
            </button>
          ) : null}
          <div className="trainer__brand">{t('app.brand')}</div>
          <div className="trainer__tag">
            {moduleLabel ?? t(scenario.titleKey)}
          </div>
          <h1>{t(scenario.titleKey)}</h1>
          <p className="trainer__lead">{t(scenario.subtitleKey)}</p>
        </div>
      </header>

      <div className="trainer__layout">
        <section className="scene-panel panel">
          <PracticeStepHeader
            trainMode={trainMode}
            previousLabel={
              phase === 'analysis' ||
              phase === 'decision' ||
              phase === 'shock' ||
              phase === 'cpr-resume'
                ? t('action.repeatAedClear')
                : undefined
            }
            onPrevious={
              running &&
              !completed &&
              phase !== 'briefing' &&
              phase !== 'result' &&
              phase !== 'power'
                ? goToPreviousStep
                : undefined
            }
          >
            {completed
              ? t('scene.complete')
              : running
                ? aedPhaseTitle(phase)
                : t('scene.briefing')}
          </PracticeStepHeader>
          <div className="scene-panel__body">
            {completed && result ? (
              <div className="completion-panel">
                <p className="completion-panel__progress">
                  {result.passed
                    ? mode === 'exam'
                      ? t('m10.result.examPass')
                      : t('m10.result.trainPass')
                    : mode === 'exam'
                      ? t('m10.result.examFail')
                      : t('m10.result.trainFail')}
                </p>
                <p className="completion-panel__progress">
                  {t('result.progressDone')}: {completedProgressSteps}/
                  {stepsForProgress.length}
                </p>
                <ul className="completion-panel__steps">
                  {progressStepResults.map((s) => (
                    <li
                      key={`${s.stepId}-${s.metrics?.from ?? ''}`}
                      className={s.passed ? 'is-ok' : 'is-bad'}
                    >
                      <span>
                        {aedStepLabel(s.stepId)}: {s.passed ? '✓' : '✗'}
                        {s.criticalError ? ` · ${t('result.critical')}` : ''}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="completion-panel__note">{t('m10.result.summary')}</p>
              </div>
            ) : null}

            {!running && !completed ? (
              <div className="aed-stage aed-stage--single">
                <AedDevicePanel
                  screen="off"
                  powered={false}
                  shockArmed={false}
                  shockEnabled={false}
                  powerEnabled={false}
                  onPower={() => undefined}
                  onShock={() => undefined}
                />
                <p className="aed-device__caption">{t('m10.briefing.scene')}</p>
              </div>
            ) : null}

            {running && phase === 'power' ? (
              <div className="aed-stage aed-stage--single">
                <AedDevicePanel
                  screen={screen}
                  powered={powered}
                  shockArmed={false}
                  shockEnabled={false}
                  powerEnabled
                  onPower={onPower}
                  onShock={() => undefined}
                  onShockBlocked={onShockBlocked}
                />
              </div>
            ) : null}

            {running && phase === 'chest-prep' ? (
              <div className="aed-stage">
                <AedDevicePanel
                  className="aed-device--compact"
                  screen={screen}
                  powered={powered}
                  shockArmed={false}
                  shockEnabled={false}
                  powerEnabled={false}
                  onPower={() => undefined}
                  onShock={() => undefined}
                  onShockBlocked={onShockBlocked}
                />
                <div className="aed-choice">
                  <button
                    type="button"
                    className="aed-choice__btn"
                    onClick={() => onChestChoice('open')}
                  >
                    {t('m10.chest.opt.open')}
                  </button>
                  <button
                    type="button"
                    className={[
                      'aed-choice__btn',
                      choiceWrong === 'leave' ? 'is-wrong' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={() => onChestChoice('leave')}
                  >
                    {t('m10.chest.opt.leave')}
                  </button>
                  <button
                    type="button"
                    className={[
                      'aed-choice__btn',
                      choiceWrong === 'wet' ? 'is-wrong' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={() => onChestChoice('wet')}
                  >
                    {t('m10.chest.opt.wet')}
                  </button>
                  {choiceWrong && trainMode ? (
                    <p className="aed-choice__explain">
                      {t(`m10.chest.why.${choiceWrong}`)}
                    </p>
                  ) : null}
                </div>
              </div>
            ) : null}

            {running && phase === 'pads' ? (
              <div className="aed-stage">
                <AedDevicePanel
                  className="aed-device--compact"
                  screen={screen}
                  powered={powered}
                  shockArmed={false}
                  shockEnabled={false}
                  powerEnabled={false}
                  onPower={() => undefined}
                  onShock={() => undefined}
                  onShockBlocked={onShockBlocked}
                />
                <AedPadPlace
                  key={padsMountKey}
                  trainMode={trainMode}
                  onComplete={onPadsComplete}
                />
              </div>
            ) : null}

            {running &&
            (phase === 'clear-before-analysis' ||
              phase === 'analysis' ||
              phase === 'decision' ||
              phase === 'shock') ? (
              <div className="aed-stage">
                <AedDevicePanel
                  className="aed-device--compact"
                  screen={screen}
                  powered={powered}
                  shockArmed={shockArmed && phase === 'shock'}
                  shockEnabled={shockArmed && phase === 'shock' && contactClear}
                  powerEnabled={false}
                  onPower={() => undefined}
                  onShock={onShock}
                  onShockBlocked={onShockBlocked}
                />
                <div>
                  <div className="aed-pads__frame aed-pads__frame--summary">
                    <img
                      className="aed-pads__img"
                      src={resolveAssetSrc('aed-bare-chest-top')}
                      alt=""
                      draggable={false}
                    />
                    {AED_PADS.map((pad) => {
                      const c = padTargetCenter(pad)
                      return (
                        <img
                          key={pad.id}
                          className="aed-pads__on-chest"
                          src={resolveAssetSrc(pad.assetId)}
                          alt=""
                          draggable={false}
                          style={{ left: `${c.x * 100}%`, top: `${c.y * 100}%` }}
                        />
                      )
                    })}
                  </div>
                  {phase === 'clear-before-analysis' ? (
                    <div className="aed-choice" style={{ marginTop: '0.65rem' }}>
                      <button
                        type="button"
                        className="aed-choice__btn"
                        onClick={() => onClearChoice('clear')}
                      >
                        {t('m10.clear.opt.clear')}
                      </button>
                      <button
                        type="button"
                        className={[
                          'aed-choice__btn',
                          choiceWrong === 'hold' ? 'is-wrong' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        onClick={() => onClearChoice('hold')}
                      >
                        {t('m10.clear.opt.hold')}
                      </button>
                      <button
                        type="button"
                        className={[
                          'aed-choice__btn',
                          choiceWrong === 'compress' ? 'is-wrong' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        onClick={() => onClearChoice('compress')}
                      >
                        {t('m10.clear.opt.compress')}
                      </button>
                      {choiceWrong && trainMode ? (
                        <p className="aed-choice__explain">
                          {t(
                            choiceWrong === 'touch'
                              ? 'm10.analysis.why.touch'
                              : `m10.clear.why.${choiceWrong}`,
                          )}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                  {phase === 'analysis' ? (
                    <>
                      <div className="timebar" style={{ marginTop: '0.5rem' }}>
                        <div style={{ width: `${analysisProgress}%` }} />
                      </div>
                      <div className="aed-contact">
                        <button
                          type="button"
                          className="btn btn--secondary aed-contact__btn"
                          onClick={() => onContactDuringAnalysis(true)}
                        >
                          {t('m10.analysis.opt.touch')}
                        </button>
                        <button
                          type="button"
                          className="btn btn--secondary aed-contact__btn"
                          onClick={() => onContactDuringAnalysis(false)}
                        >
                          {t('m10.analysis.opt.clear')}
                        </button>
                      </div>
                      <p className="aed-pads__cue">{t('m10.analysis.safetyCue')}</p>
                    </>
                  ) : null}
                  {phase === 'shock' ? (
                    <>
                      <div className="aed-contact">
                        <button
                          type="button"
                          className="btn btn--secondary aed-contact__btn"
                          onClick={() => setContactClear(false)}
                        >
                          {t('m10.analysis.opt.touch')}
                        </button>
                        <button
                          type="button"
                          className="btn btn--secondary aed-contact__btn"
                          onClick={() => setContactClear(true)}
                        >
                          {t('m10.analysis.opt.clear')}
                        </button>
                      </div>
                      <p className="aed-pads__cue" role="status">
                        {contactClear
                          ? t('m10.shock.readyCue')
                          : t('m10.shock.contactBlock')}
                      </p>
                    </>
                  ) : null}
                </div>
              </div>
            ) : null}

            {running && phase === 'cpr-resume' ? (
              <div className="aed-stage">
                <AedDevicePanel
                  className="aed-device--compact"
                  screen="resume-cpr"
                  powered
                  shockArmed={false}
                  shockEnabled={false}
                  powerEnabled={false}
                  onPower={() => undefined}
                  onShock={() => undefined}
                  onShockBlocked={onShockBlocked}
                />
                <AedCompressionFragment
                  key={cprMountKey}
                  trainMode={trainMode}
                  onComplete={onCprComplete}
                />
              </div>
            ) : null}
          </div>
          {!completed ? (
            <div className="scene-panel__foot">
              {running ? status : t('status.ready')}
            </div>
          ) : null}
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
                resetPractice()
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
                resetPractice()
              }}
            >
              {t('mode.exam')}
            </button>
          </div>

          {!running && !completed ? (
            <div className="aed-outcome-pick">
              <p className="aed-outcome-pick__label">{t('m10.outcome.pick')}</p>
              <button
                type="button"
                className={[
                  'aed-choice__btn',
                  deviceOutcome === 'shock-advised' ? 'is-armed' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={
                  deviceOutcome === 'shock-advised'
                    ? { borderColor: '#2563eb' }
                    : undefined
                }
                onClick={() => setDeviceOutcome('shock-advised')}
              >
                {t('m10.outcome.shock')}
              </button>
              <button
                type="button"
                className="aed-choice__btn"
                style={
                  deviceOutcome === 'no-shock'
                    ? { borderColor: '#2563eb' }
                    : undefined
                }
                onClick={() => setDeviceOutcome('no-shock')}
              >
                {t('m10.outcome.noShock')}
              </button>
              <p className="aed-pads__scheme-note">{t('m10.outcome.note')}</p>
            </div>
          ) : null}

          <div className="metrics">
            <div className="metric">
              <small>{t('metric.step')}</small>
              <strong>
                {stepDisplay}
                <span className="unit"> / {stepsForProgress.length}</span>
              </strong>
            </div>
            {blockedShockAttempts > 0 ? (
              <div className="metric">
                <small>{t('m10.metric.blockedShock')}</small>
                <strong>{blockedShockAttempts}</strong>
              </div>
            ) : null}
          </div>

          <div className={`status status--${statusTone}`} role="status">
            {status}
            {trainMode && running && statusTone !== 'bad' ? (
              <div className="status__hint">{hintForPhase(phase)}</div>
            ) : null}
          </div>

          {!running ? (
            <button type="button" className="btn btn--primary" onClick={start}>
              {completed ? t('action.retry') : t('action.start')}
            </button>
          ) : (
            <button
              type="button"
              className="btn btn--secondary"
              onClick={resetPractice}
            >
              {t('action.reset')}
            </button>
          )}

          {result ? (
            <div className="award" aria-live="polite">
              <strong>
                {result.passed
                  ? result.awardId
                    ? awardLabel
                    : t('result.pass')
                  : t('result.fail')}
              </strong>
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
          ) : null}
        </aside>
      </div>

      <footer className="trainer__footer">{t(scenario.disclaimerKey)}</footer>
    </main>
  )
}

function hintForPhase(phase: AedPhase): string {
  switch (phase) {
    case 'power':
      return t('m10.power.hint')
    case 'chest-prep':
      return t('m10.chest.hint')
    case 'pads':
      return t('m10.pads.hint')
    case 'clear-before-analysis':
      return t('m10.clear.hint')
    case 'analysis':
      return t('m10.analysis.hint')
    case 'shock':
      return t('m10.shock.hint')
    case 'cpr-resume':
      return t('m10.cpr.hint')
    default:
      return ''
  }
}

function aedPhaseTitle(phase: AedPhase): string {
  switch (phase) {
    case 'power':
      return t('m10.power.title')
    case 'chest-prep':
      return t('m10.step.chest')
    case 'pads':
      return t('m10.pads.title')
    case 'clear-before-analysis':
      return t('m10.step.clear')
    case 'analysis':
    case 'decision':
      return t('m10.step.analysis')
    case 'shock':
      return t('m10.shock.title')
    case 'cpr-resume':
      return t('m10.step.cpr')
    case 'result':
      return t('scene.complete')
    default:
      return t('scene.briefing')
  }
}

function aedStepLabel(stepId: string): string {
  switch (stepId) {
    case 'power':
      return t('m10.power.title')
    case 'chest-prep':
      return t('m10.step.chest')
    case 'pads':
      return t('m10.pads.title')
    case 'clear-before-analysis':
      return t('m10.step.clear')
    case 'analysis':
      return t('m10.step.analysis')
    case 'shock':
      return t('m10.shock.title')
    case 'post-shock-resume':
    case 'no-shock-resume':
      return t('m10.step.resumeCue')
    case 'cpr-resume':
      return t('m10.step.cpr')
    default:
      return t('scene.complete')
  }
}
