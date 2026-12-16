import { useEffect, useMemo, useRef, useState } from 'react'
import { resolveAssetSrc } from '../assets/characterKit'
import { t } from '../content/i18n'
import { buildAttemptResult, summarizeRhythm } from '../engine/scoring'
import {
  evaluateInterval,
  recentBpm,
  resolveMinPresses,
  rhythmPassed,
  shouldAcceptRhythmPress,
  toneForTrainFeedback,
  RHYTHM_DEBOUNCE_MS,
} from '../mechanics/compressionRhythmLogic'
import type {
  AssessmentEvent,
  AttemptResult,
  BreathingObserveStep,
  BreathingPattern,
  ChoiceSelectStep,
  DeviceSecureStep,
  DragPlaceStep,
  HazardDetectStep,
  HoldPressureStep,
  HotspotStep,
  RhythmStep,
  Scenario,
  ScenarioStep,
  StrapTightenStep,
  StepResult,
  TimeMarkStep,
  TrainerMode,
  WindlassTurnStep,
  SeriesTapStep,
  ThrustGestureStep,
  WoundPackStep,
} from '../engine/types'
import { BreathingObserve } from '../mechanics/BreathingObserve'
import { ChoiceSelect } from '../mechanics/ChoiceSelect'
import { PracticeStepHeader } from './PracticeStepHeader'
import {
  canTrainStepBack,
  stepIdsBefore,
  truncateStepResults,
} from './trainStepBack'
import { DeviceSecure } from '../mechanics/DeviceSecure'
import { DragPlace } from '../mechanics/DragPlace'
import { HazardDetect } from '../mechanics/HazardDetect'
import { HoldPressure } from '../mechanics/HoldPressure'
import { HotspotScene } from '../mechanics/HotspotScene'
import { ImageSelect } from '../mechanics/ImageSelect'
import { StrapTighten } from '../mechanics/StrapTighten'
import { TimeMark } from '../mechanics/TimeMark'
import { WindlassTurn } from '../mechanics/WindlassTurn'
import { SeriesTap } from '../mechanics/SeriesTap'
import { ThrustGesture } from '../mechanics/ThrustGesture'
import { WoundPack } from '../mechanics/WoundPack'
import type { ProgressStore } from '../progress/localStore'
import { createLocalProgressStore } from '../progress/localStore'
import '../ui/trainer.css'
import { toExternalAttemptPayload } from './exportTypes'
import { orderedOptions } from './optionOrder'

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

function resolveChoiceStep(
  step: ChoiceSelectStep,
  prior: StepResult[],
): ChoiceSelectStep {
  if (!step.branchOn) return step
  const priorResult = prior.find((s) => s.stepId === step.branchOn!.stepId)
  const key = String(
    priorResult?.metrics[step.branchOn.metricKey] ?? step.branchOn.fallback,
  )
  const variant =
    step.branchOn.variants[key] ??
    step.branchOn.variants[step.branchOn.fallback]
  if (!variant) return step
  return {
    ...step,
    instructionKey: variant.instructionKey ?? step.instructionKey,
    hintKey: variant.hintKey ?? step.hintKey,
    contextMessageKey: variant.contextMessageKey ?? step.contextMessageKey,
    options: variant.options,
    correctOptionId: variant.correctOptionId,
    criticalOnFail: variant.criticalOnFail ?? step.criticalOnFail,
  }
}

function packingMaterialFromPrior(prior: StepResult[]): 'gauze' | 'hemostatic' {
  const priorResult = prior.find((s) => s.stepId === 'pick-material')
  const id = String(priorResult?.metrics.optionId ?? '')
  return id === 'hemostatic' ? 'hemostatic' : 'gauze'
}

function resolveHoldPressureStep(
  step: HoldPressureStep,
  prior: StepResult[],
): HoldPressureStep {
  let holdMs = step.holdMs
  let realDurationLabelKey = step.realDurationLabelKey
  let durationPanelVariant = step.durationPanelVariant
  if (step.holdMsFromPrior) {
    const priorResult = prior.find((s) => s.stepId === step.holdMsFromPrior!.stepId)
    const key = String(
      priorResult?.metrics[step.holdMsFromPrior.metricKey] ?? '',
    )
    holdMs =
      step.holdMsFromPrior.map[key] ?? step.holdMsFromPrior.fallbackMs
  }
  if (step.realDurationFromPrior) {
    const priorResult = prior.find(
      (s) => s.stepId === step.realDurationFromPrior!.stepId,
    )
    const key = String(
      priorResult?.metrics[step.realDurationFromPrior.metricKey] ?? '',
    )
    realDurationLabelKey =
      step.realDurationFromPrior.map[key] ??
      step.realDurationFromPrior.fallbackKey
    if (step.durationPanel) {
      durationPanelVariant =
        key in step.durationPanel.variants
          ? key
          : step.durationPanel.fallbackVariant
    }
  } else if (step.durationPanel && !durationPanelVariant) {
    durationPanelVariant = step.durationPanel.fallbackVariant
  }
  const cavityMaterial =
    step.cavityMaterial ??
    (typeof step.cavityFill === 'number'
      ? packingMaterialFromPrior(prior)
      : undefined)
  return {
    ...step,
    holdMs,
    realDurationLabelKey,
    durationPanelVariant,
    cavityMaterial,
  }
}

function resolveWoundPackStep(
  step: WoundPackStep,
  prior: StepResult[],
): WoundPackStep {
  if (!step.itemFromPrior) {
    return {
      ...step,
      packingMaterial: step.packingMaterial ?? packingMaterialFromPrior(prior),
    }
  }
  const priorResult = prior.find((s) => s.stepId === step.itemFromPrior!.stepId)
  const key = String(
    priorResult?.metrics[step.itemFromPrior.metricKey] ?? '',
  )
  const picked =
    step.itemFromPrior.map[key] ?? step.itemFromPrior.fallback
  return {
    ...step,
    itemAssetId: picked.assetId,
    itemLabelKey: picked.labelKey,
    packingMaterial: picked.material,
  }
}

function resolvePackingChoiceStep(
  step: ChoiceSelectStep,
  prior: StepResult[],
): ChoiceSelectStep {
  const branched = resolveChoiceStep(step, prior)
  if (typeof branched.contextPackFill !== 'number') return branched
  return {
    ...branched,
    contextPackMaterial:
      branched.contextPackMaterial ?? packingMaterialFromPrior(prior),
  }
}

function errorExplanation(
  scenario: Scenario,
  stepResult: StepResult,
  attemptSteps: StepResult[] = [],
): string | null {
  if (stepResult.passed) return null
  // Keep module-specific review copy that was tuned with the customer.
  if (scenario.id === 'primary-survey') {
    if (stepResult.stepId === 'assess-breathing') {
      return t('m02.result.err.breathing')
    }
    if (stepResult.stepId === 'next-action') {
      const shown = String(
        stepResult.metrics.shownBreathing ?? stepResult.metrics.shown ?? '',
      )
      const chosen = String(stepResult.metrics.optionId ?? '')
      if (
        (shown === 'absent' || shown === 'abnormal') &&
        chosen !== 'start-cpr'
      ) {
        return t('m02.result.err.cprNeeded')
      }
      if (shown === 'normal' && chosen === 'start-cpr') {
        return t('m02.result.err.cprWrong')
      }
    }
  }

  const stepDef = scenario.steps.find((x) => x.id === stepResult.stepId)
  if (!stepDef) return stepResult.stepId

  const optionId = String(stepResult.metrics.optionId ?? '')
  if (optionId && stepDef.mechanic === 'choice-select') {
    const orderIdx = attemptSteps.findIndex((s) => s.stepId === stepResult.stepId)
    const prior = orderIdx >= 0 ? attemptSteps.slice(0, orderIdx) : attemptSteps
    const resolved = resolvePackingChoiceStep(stepDef, prior)
    const selected = resolved.options.find((o) => o.id === optionId)
    if (selected?.wrongExplainKey) return t(selected.wrongExplainKey)
  }
  if (optionId && stepDef.mechanic === 'image-select') {
    const selected = stepDef.options.find((o) => o.id === optionId)
    if (selected?.wrongExplainKey) return t(selected.wrongExplainKey)
  }

  if (scenario.id === 'primary-survey') {
    return t('m02.result.err.generic')
  }

  return t('feedback.wrongExplain.generic')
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
  const [hotspotFeedback, setHotspotFeedback] = useState(false)
  const [choiceReveal, setChoiceReveal] = useState(false)
  /** Remount mechanics after train step-back so timers and gestures restart cleanly. */
  const [stepMountKey, setStepMountKey] = useState(0)
  const lastBreathingShown = useRef<BreathingPattern | null>(null)
  /** Effective TQ application time for time-mark step */
  const tqAppliedAt = useRef<number>(0)

  const startedAt = useRef(0)
  const stepResults = useRef<StepResult[]>([])
  const optionOrderRef = useRef(new Map<string, string[]>())
  const rhythmEvents = useRef<AssessmentEvent[]>([])
  const rhythmState = useRef<'idle' | 'ready' | 'run' | 'done'>('idle')
  const rhythmTimer = useRef<number | null>(null)
  const rhythmStarted = useRef(0)
  const rhythmLastAccepted = useRef<number | null>(null)
  const rhythmPaused = useRef(false)
  const rhythmPauseStarted = useRef<number | null>(null)
  const rhythmPausedTotal = useRef(0)
  const [rhythmIsPaused, setRhythmIsPaused] = useState(false)

  const rawStep = scenario.steps[stepIndex] as ScenarioStep | undefined
  const step: ScenarioStep | undefined =
    rawStep?.mechanic === 'choice-select'
      ? resolvePackingChoiceStep(rawStep, stepResults.current)
      : rawStep?.mechanic === 'hold-pressure'
        ? resolveHoldPressureStep(rawStep, stepResults.current)
        : rawStep?.mechanic === 'wound-pack'
          ? resolveWoundPackStep(rawStep, stepResults.current)
          : rawStep

  const trainMode = mode === 'train'
  const isElectrical = scenario.id === 'electrical-injury'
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
  const completed = Boolean(result)
  const showTrainStepBack = canTrainStepBack({
    trainMode,
    active: running,
    completed,
    stepIndex,
  })
  const mechanicKey = step ? `${step.id}-${stepMountKey}` : `idle-${stepMountKey}`

  /** False after unmount — blocks rhythm completion / attempt save from a stray interval. */
  const runnerAliveRef = useRef(true)

  function clearRhythmTimer() {
    if (rhythmTimer.current != null) {
      window.clearInterval(rhythmTimer.current)
      rhythmTimer.current = null
    }
  }

  function abortRhythmOnDispose() {
    clearRhythmTimer()
    if (rhythmState.current === 'run' || rhythmState.current === 'ready') {
      rhythmState.current = 'idle'
    }
    rhythmPaused.current = false
    rhythmPauseStarted.current = null
  }

  function resetRhythmSession() {
    clearRhythmTimer()
    rhythmEvents.current = []
    rhythmState.current = 'idle'
    rhythmLastAccepted.current = null
    rhythmPaused.current = false
    rhythmPauseStarted.current = null
    rhythmPausedTotal.current = 0
    rhythmStarted.current = 0
    setRhythmIsPaused(false)
  }

  useEffect(() => {
    runnerAliveRef.current = true
    return () => {
      runnerAliveRef.current = false
      abortRhythmOnDispose()
      onDispose?.()
    }
  }, [onDispose])

  function rhythmActiveElapsed(now = performance.now()) {
    if (!rhythmStarted.current) return 0
    const openPause =
      rhythmPaused.current && rhythmPauseStarted.current != null
        ? now - rhythmPauseStarted.current
        : 0
    return now - rhythmStarted.current - rhythmPausedTotal.current - openPause
  }

  useEffect(() => {
    function syncPauseFromFocus() {
      const onRhythm =
        running && step?.mechanic === 'rhythm' && rhythmState.current === 'run'
      if (!onRhythm) return
      const shouldPause = document.hidden || !document.hasFocus()
      if (shouldPause && !rhythmPaused.current) {
        rhythmPaused.current = true
        rhythmPauseStarted.current = performance.now()
        setRhythmIsPaused(true)
        setStatus(t('cpr.rhythm.paused'))
        setStatusTone('warn')
      } else if (!shouldPause && rhythmPaused.current) {
        if (rhythmPauseStarted.current != null) {
          rhythmPausedTotal.current +=
            performance.now() - rhythmPauseStarted.current
        }
        rhythmPauseStarted.current = null
        rhythmPaused.current = false
        setRhythmIsPaused(false)
        if (step) setStatus(t(step.instructionKey))
        setStatusTone('neutral')
      }
    }
    document.addEventListener('visibilitychange', syncPauseFromFocus)
    window.addEventListener('blur', syncPauseFromFocus)
    window.addEventListener('focus', syncPauseFromFocus)
    return () => {
      document.removeEventListener('visibilitychange', syncPauseFromFocus)
      window.removeEventListener('blur', syncPauseFromFocus)
      window.removeEventListener('focus', syncPauseFromFocus)
    }
  }, [running, step])

  function resetAll() {
    resetRhythmSession()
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
    setHotspotFeedback(false)
    setChoiceReveal(false)
    setStatus(t('status.ready'))
    setStatusTone('neutral')
    stepResults.current = []
    optionOrderRef.current = new Map()
    lastBreathingShown.current = null
    tqAppliedAt.current = 0
  }

  function start() {
    resetAll()
    startedAt.current = Date.now()
    tqAppliedAt.current = 0
    setStepMountKey((n) => n + 1)
    setRunning(true)
    const first = scenario.steps[0]
    setStatus(t(first.instructionKey))
    setStatusTone('neutral')
    if (first.mechanic === 'rhythm') {
      rhythmState.current = 'ready'
      const rs = first as RhythmStep
      setTimeLeft(
        rs.targetPressCount != null
          ? rs.targetPressCount
          : Math.ceil(rs.durationMs / 1000),
      )
    }
  }

  function clearStepLocalUi() {
    setSelectedOption(null)
    setFoundHazards([])
    setFalseMarks(0)
    setMarker(null)
    setPulse(null)
    setRate(null)
    setCount(0)
    setProgress(0)
    setHotspotFeedback(false)
    setChoiceReveal(false)
    resetRhythmSession()
  }

  /** Train-only: reopen the previous step and drop later progress for this attempt. */
  function goToPreviousStep() {
    if (
      !canTrainStepBack({
        trainMode,
        active: running,
        completed,
        stepIndex,
      })
    ) {
      return
    }
    const prevIndex = stepIndex - 1
    const keepIds = stepIdsBefore(
      scenario.steps.map((s) => s.id),
      prevIndex,
    )
    stepResults.current = truncateStepResults(stepResults.current, keepIds)
    // TQ clock only exists after a successful secure/apply step still kept above.
    if (
      !stepResults.current.some(
        (s) =>
          s.passed &&
          (s.stepId.includes('secure') ||
            s.stepId.includes('windlass') ||
            s.stepId.includes('apply')),
      )
    ) {
      tqAppliedAt.current = 0
    }
    clearStepLocalUi()
    setStepMountKey((n) => n + 1)
    setStepIndex(prevIndex)
    const prevRaw = scenario.steps[prevIndex]
    const prev =
      prevRaw.mechanic === 'choice-select'
        ? resolvePackingChoiceStep(prevRaw, stepResults.current)
        : prevRaw.mechanic === 'hold-pressure'
          ? resolveHoldPressureStep(prevRaw, stepResults.current)
          : prevRaw.mechanic === 'wound-pack'
            ? resolveWoundPackStep(prevRaw, stepResults.current)
            : prevRaw
    setStatus(t(prev.instructionKey))
    setStatusTone('neutral')
    if (prev.mechanic === 'rhythm') {
      rhythmState.current = 'ready'
      const rs = prev as RhythmStep
      setTimeLeft(
        rs.targetPressCount != null
          ? rs.targetPressCount
          : Math.ceil(rs.durationMs / 1000),
      )
    }
  }

  function finishAttempt(finalSteps: StepResult[]) {
    clearRhythmTimer()
    if (!runnerAliveRef.current) return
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
    setHotspotFeedback(false)
    setChoiceReveal(false)
    if (isElectrical && !attempt.passed) {
      setStatus(t(attempt.criticalErrors ? 'm15.stopped' : 'm15.failed'))
      setStatusTone(attempt.criticalErrors ? 'bad' : 'warn')
    } else if (isElectrical && trainMode) {
      setStatus(t('m15.trained'))
      setStatusTone('good')
    } else if (scenario.id === 'primary-survey') {
      if (attempt.passed && mode === 'exam') {
        setStatus(t('m02.result.examPass'))
        setStatusTone('good')
      } else if (attempt.passed && mode === 'train') {
        setStatus(t('m02.result.trainPass'))
        setStatusTone('good')
      } else {
        setStatus(t('m02.result.examFail'))
        setStatusTone('warn')
      }
    } else {
      setStatus(attempt.passed ? t('result.pass') : t('result.fail'))
      setStatusTone(attempt.passed ? 'good' : 'warn')
    }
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
    setHotspotFeedback(false)
    setChoiceReveal(false)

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
    const nextRaw = scenario.steps[nextIndex]
    const next =
      nextRaw.mechanic === 'choice-select'
        ? resolvePackingChoiceStep(nextRaw, nextResults)
        : nextRaw.mechanic === 'hold-pressure'
          ? resolveHoldPressureStep(nextRaw, nextResults)
          : nextRaw.mechanic === 'wound-pack'
            ? resolveWoundPackStep(nextRaw, nextResults)
            : nextRaw
    setStatus(t(next.instructionKey))
    setStatusTone('neutral')
    if (next.mechanic === 'rhythm') {
      resetRhythmSession()
      rhythmState.current = 'ready'
      const rs = next as RhythmStep
      setTimeLeft(
        rs.targetPressCount != null
          ? rs.targetPressCount
          : Math.ceil(rs.durationMs / 1000),
      )
      setCount(0)
      setProgress(0)
    }
  }

  function onOptionSelect(
    mechanic: 'image-select' | 'choice-select',
    optionId: string,
    ok: boolean,
  ) {
    if (!running || !step || step.mechanic !== mechanic) return
    setSelectedOption(optionId)
    if (ok) {
      setStatusTone('good')
      if (
        mechanic === 'choice-select' &&
        step.mechanic === 'choice-select' &&
        (!isElectrical || trainMode) &&
        (step.successRevealAssetId || step.successRevealKey)
      ) {
        setChoiceReveal(true)
        setStatus(t(step.successRevealKey ?? step.instructionKey))
        return
      }
      completeStep({
        stepId: step.id,
        passed: true,
        criticalError: false,
        metrics: {
          optionId,
          ok: true,
          shownBreathing: lastBreathingShown.current ?? '',
        },
      })
      return
    }
    setStatusTone('bad')
    const wrongExplain =
      (mechanic === 'choice-select' && step.mechanic === 'choice-select') ||
      (mechanic === 'image-select' && step.mechanic === 'image-select')
        ? step.options.find((o) => o.id === optionId)?.wrongExplainKey
        : undefined
    // Full why-text lives under the option; sidebar stays short (no duplicate)
    setStatus(
      wrongExplain ? t('feedback.incorrectChoice') : t(step.instructionKey),
    )
    if (mode === 'exam') {
      completeStep({
        stepId: step.id,
        passed: false,
        criticalError: Boolean(step.criticalOnFail),
        metrics: {
          optionId,
          ok: false,
          shownBreathing: lastBreathingShown.current ?? '',
        },
      })
    }
  }

  function confirmChoiceReveal() {
    if (!step || step.mechanic !== 'choice-select' || !selectedOption) return
    completeStep({
      stepId: step.id,
      passed: true,
      criticalError: false,
      metrics: {
        optionId: selectedOption,
        ok: true,
        shownBreathing: lastBreathingShown.current ?? '',
      },
    })
  }

  function onHazardMark(regionId: string | null, _point: { x: number; y: number }) {
    if (!running || step?.mechanic !== 'hazard-detect') return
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
    if (!running || step?.mechanic !== 'hazard-detect') return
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
    if (!running || !step) return
    if (step.mechanic === 'hotspot') {
      if (hotspotFeedback) return
      const hs = step as HotspotStep
      const ok = hs.correctRegionIds.some((id) => hitIds.includes(id))
      setMarker(point)
      if (ok) {
        setStatusTone('good')
        setPulse({ x: point.x, y: point.y, ok: true })
        if (hs.successCalloutKey || hs.successDetailKey) {
          setHotspotFeedback(true)
          setStatus(
            [hs.successCalloutKey && t(hs.successCalloutKey), hs.successDetailKey && t(hs.successDetailKey)]
              .filter(Boolean)
              .join(' '),
          )
          return
        }
        completeStep({
          stepId: hs.id,
          passed: true,
          criticalError: false,
          metrics: { x: point.x, y: point.y, ok: true },
        })
        return
      }
      setStatusTone('bad')
      setPulse({ x: point.x, y: point.y, ok: false })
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

  function confirmHotspotFeedback() {
    if (!step || step.mechanic !== 'hotspot' || !marker) return
    completeStep({
      stepId: step.id,
      passed: true,
      criticalError: false,
      metrics: { x: marker.x, y: marker.y, ok: true },
    })
  }

  function onHoldPressure(ok: boolean, heldMs: number) {
    if (!running || step?.mechanic !== 'hold-pressure') return
    const hs = step as HoldPressureStep
    if (ok) {
      setStatusTone('good')
      completeStep({
        stepId: hs.id,
        passed: true,
        criticalError: false,
        metrics: { heldMs, holdMs: hs.holdMs, ok: true },
      })
      return
    }
    setStatusTone('bad')
    if (mode === 'exam') {
      completeStep({
        stepId: hs.id,
        passed: false,
        criticalError: Boolean(hs.criticalOnFail),
        metrics: { heldMs, holdMs: hs.holdMs, ok: false },
      })
    }
  }

  function onWoundPack(ok: boolean, fillLevel: number) {
    if (!running || step?.mechanic !== 'wound-pack') return
    const ws = step as WoundPackStep
    if (ok) {
      setStatusTone('good')
      completeStep({
        stepId: ws.id,
        passed: true,
        criticalError: false,
        metrics: { fillLevel, ok: true },
      })
      return
    }
    setStatusTone('bad')
    if (mode === 'exam') {
      completeStep({
        stepId: ws.id,
        passed: false,
        criticalError: Boolean(ws.criticalOnFail),
        metrics: { fillLevel, ok: false },
      })
    }
  }

  function onSeriesTap(
    ok: boolean,
    metrics: { count: number; cleared: boolean },
  ) {
    if (!running || step?.mechanic !== 'series-tap') return
    const ss = step as SeriesTapStep
    if (ok) {
      setStatusTone('good')
      completeStep({
        stepId: ss.id,
        passed: true,
        criticalError: false,
        metrics: { ...metrics, ok: true },
      })
      return
    }
    setStatusTone('bad')
    if (mode === 'exam') {
      completeStep({
        stepId: ss.id,
        passed: false,
        criticalError: Boolean(ss.criticalOnFail),
        metrics: { ...metrics, ok: false },
      })
    }
  }

  function onThrustGesture(
    ok: boolean,
    metrics: { count: number; cleared: boolean },
  ) {
    if (!running || step?.mechanic !== 'thrust-gesture') return
    const ts = step as ThrustGestureStep
    if (ok) {
      setStatusTone('good')
      completeStep({
        stepId: ts.id,
        passed: true,
        criticalError: false,
        metrics: { ...metrics, ok: true },
      })
      return
    }
    setStatusTone('bad')
    if (mode === 'exam') {
      completeStep({
        stepId: ts.id,
        passed: false,
        criticalError: Boolean(ts.criticalOnFail),
        metrics: { ...metrics, ok: false },
      })
    }
  }

  function onDragPlace(ok: boolean) {
    if (!running || step?.mechanic !== 'drag-place') return
    const ds = step as DragPlaceStep
    if (ok) {
      setStatusTone('good')
      completeStep({
        stepId: ds.id,
        passed: true,
        criticalError: false,
        metrics: { ok: true },
      })
      return
    }
    setStatusTone('bad')
    if (mode === 'exam') {
      completeStep({
        stepId: ds.id,
        passed: false,
        criticalError: Boolean(ds.criticalOnFail),
        metrics: { ok: false },
      })
    }
  }

  function onStrapTighten(ok: boolean) {
    if (!running || step?.mechanic !== 'strap-tighten') return
    const ss = step as StrapTightenStep
    if (ok) {
      setStatusTone('good')
      completeStep({
        stepId: ss.id,
        passed: true,
        criticalError: false,
        metrics: { ok: true },
      })
      return
    }
    setStatusTone('bad')
    if (mode === 'exam') {
      completeStep({
        stepId: ss.id,
        passed: false,
        criticalError: Boolean(ss.criticalOnFail),
        metrics: { ok: false },
      })
    }
  }

  function onWindlassTurn(ok: boolean, progressValue: number) {
    if (!running || step?.mechanic !== 'windlass-turn') return
    const ws = step as WindlassTurnStep
    if (ok) {
      tqAppliedAt.current = Date.now()
      setStatusTone('good')
      completeStep({
        stepId: ws.id,
        passed: true,
        criticalError: false,
        metrics: { ok: true, progress: progressValue },
      })
      return
    }
    setStatusTone('bad')
    if (mode === 'exam') {
      completeStep({
        stepId: ws.id,
        passed: false,
        criticalError: Boolean(ws.criticalOnFail),
        metrics: { ok: false, progress: progressValue },
      })
    }
  }

  function onDeviceSecure(ok: boolean) {
    if (!running || step?.mechanic !== 'device-secure') return
    const ds = step as DeviceSecureStep
    if (ok) {
      if (!tqAppliedAt.current) tqAppliedAt.current = Date.now()
      setStatusTone('good')
      completeStep({
        stepId: ds.id,
        passed: true,
        criticalError: false,
        metrics: { ok: true },
      })
      return
    }
    setStatusTone('bad')
    if (mode === 'exam') {
      completeStep({
        stepId: ds.id,
        passed: false,
        criticalError: Boolean(ds.criticalOnFail),
        metrics: { ok: false },
      })
    }
  }

  function onTimeMark(ok: boolean, marked: string) {
    if (!running || step?.mechanic !== 'time-mark') return
    const ts = step as TimeMarkStep
    if (ok) {
      setStatusTone('good')
      completeStep({
        stepId: ts.id,
        passed: true,
        criticalError: false,
        metrics: { ok: true, marked },
      })
      return
    }
    setStatusTone('bad')
    if (mode === 'exam') {
      completeStep({
        stepId: ts.id,
        passed: false,
        criticalError: Boolean(ts.criticalOnFail),
        metrics: { ok: false, marked },
      })
    }
  }

  function onBreathingClassified(
    shown: BreathingPattern,
    chosen: BreathingPattern,
    ok: boolean,
  ) {
    if (!running || step?.mechanic !== 'breathing-observe') return
    const bs = step as BreathingObserveStep
    lastBreathingShown.current = shown
    setSelectedOption(chosen)
    if (ok) {
      setStatusTone('good')
      completeStep({
        stepId: bs.id,
        passed: true,
        criticalError: false,
        metrics: { shown, chosen, ok: true },
      })
      return
    }
    setStatusTone('bad')
    if (mode === 'exam') {
      completeStep({
        stepId: bs.id,
        passed: false,
        criticalError: Boolean(bs.criticalOnFail),
        metrics: { shown, chosen, ok: false },
      })
    }
  }

  function handleRhythmTap(point: { x: number; y: number }, hitIds: string[]) {
    const rs = step as RhythmStep
    if (!runnerAliveRef.current) return
    if (rhythmState.current === 'done' || rhythmState.current === 'idle') return
    if (rhythmPaused.current) return
    const now = performance.now()
    if (!shouldAcceptRhythmPress(now, rhythmLastAccepted.current, RHYTHM_DEBOUNCE_MS)) {
      return
    }
    if (rhythmState.current === 'ready') {
      rhythmState.current = 'run'
      rhythmStarted.current = now
      rhythmPausedTotal.current = 0
      clearRhythmTimer()
      rhythmTimer.current = window.setInterval(() => {
        if (
          !runnerAliveRef.current ||
          rhythmPaused.current ||
          rhythmState.current !== 'run'
        ) {
          return
        }
        const elapsed = rhythmActiveElapsed()
        if (rs.targetPressCount != null) {
          const n = rhythmEvents.current.length
          setTimeLeft(Math.max(0, rs.targetPressCount - n))
          setProgress(Math.min(100, (n / rs.targetPressCount) * 100))
        } else {
          setTimeLeft(Math.max(0, Math.ceil((rs.durationMs - elapsed) / 1000)))
          setProgress(Math.min(100, (elapsed / rs.durationMs) * 100))
        }
        if (elapsed >= rs.durationMs) finishRhythm(rs)
      }, 50)
    }
    if (rhythmActiveElapsed(now) >= rs.durationMs) {
      finishRhythm(rs)
      return
    }
    const ok = hitIds.includes(rs.requireRegionId)
    const last = rhythmEvents.current.at(-1)
    let goodInterval = false
    let intervalMs: number | undefined
    if (last) {
      intervalMs = now - last.at
      goodInterval = evaluateInterval(intervalMs, rs.goodIntervalMs)
    }
    rhythmLastAccepted.current = now
    rhythmEvents.current.push({
      stepId: rs.id,
      type: 'rhythm-tap',
      ok,
      at: now,
      meta: {
        goodInterval,
        ...(intervalMs != null ? { intervalMs } : {}),
        x: point.x,
        y: point.y,
      },
    })
    const presses = rhythmEvents.current.length
    setCount(presses)
    setPulse({ x: point.x, y: point.y, ok: mode === 'exam' ? true : ok })
    if (trainMode) {
      const bpm = recentBpm(
        rhythmEvents.current.map((e) => ({
          at: e.at,
          ok: e.ok,
          goodInterval: Boolean(e.meta?.goodInterval),
          x: Number(e.meta?.x ?? 0),
          y: Number(e.meta?.y ?? 0),
        })),
      )
      if (bpm != null) {
        setRate(Math.round(bpm))
        const tone = toneForTrainFeedback(ok, bpm, rs.targetBpm)
        setStatusTone(tone)
        if (!ok) setStatus(t('cpr.rhythm.zoneBad'))
        else if (tone === 'warn' && bpm < rs.targetBpm[0]) setStatus(t('cpr.rhythm.slow'))
        else if (tone === 'warn') setStatus(t('cpr.rhythm.fast'))
        else setStatus(t('cpr.rhythm.good'))
      } else if (!ok) {
        setStatusTone('bad')
        setStatus(t('cpr.rhythm.zoneBad'))
      }
    }
    if (rs.targetPressCount != null && presses >= rs.targetPressCount) {
      finishRhythm(rs)
    }
  }

  function finishRhythm(rs: RhythmStep) {
    if (!runnerAliveRef.current || rhythmState.current !== 'run') return
    rhythmState.current = 'done'
    clearRhythmTimer()
    setProgress(100)
    setRhythmIsPaused(false)
    const summary = summarizeRhythm(rhythmEvents.current)
    setRate(Math.round(summary.avgBpm))
    if (rs.targetPressCount != null) setTimeLeft(0)
    else setTimeLeft(0)
    const minPresses = resolveMinPresses(rs.targetPressCount, rs.minPresses)
    const passed = rhythmPassed(summary, {
      targetBpm: rs.targetBpm,
      minAccuracy: rs.minAccuracy,
      minRhythmRatio: rs.minRhythmRatio,
      minPresses,
    })
    completeStep({
      stepId: rs.id,
      passed,
      criticalError: Boolean(rs.criticalOnFail) && !passed,
      metrics: {
        presses: summary.presses,
        accuracy: Number(summary.accuracy.toFixed(3)),
        rhythmRatio: Number(summary.rhythmRatio.toFixed(3)),
        avgBpm: Math.round(summary.avgBpm),
        goodIntervals: summary.goodIntervals,
        totalIntervals: summary.totalIntervals,
        measured: 'zone+interval+count',
        notMeasured: 'depth_force_recoil',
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

  const stepTotal = scenario.steps.length
  /** Successful steps only — early critical exit must not count unfinished work. */
  const completedSteps = result
    ? result.steps.filter((s) => s.passed).length
    : 0
  const stepDisplay = completed
    ? completedSteps
    : running
      ? stepIndex + 1
      : 0

  return (
    <main className={isElectrical ? 'trainer trainer--electrical' : 'trainer'}>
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
      {!completed ? (
        <p className="trainer__lead">{t(scenario.subtitleKey)}</p>
      ) : null}

      <div className="trainer__layout">
        <section className="panel scene-panel">
          <PracticeStepHeader
            trainMode={trainMode}
            onPrevious={showTrainStepBack ? goToPreviousStep : undefined}
          >
            {completed
              ? t('scene.complete')
              : running && step
                ? t(step.titleKey)
                : t('scene.briefing')}
          </PracticeStepHeader>

          {completed && result ? (
            <div className="completion-panel">
              <p className="completion-panel__progress">
                {t('result.progressDone')}: {completedSteps}/{stepTotal}
              </p>
              <ul className="completion-panel__steps">
                {result.steps.map((s) => {
                  const stepDef = scenario.steps.find((x) => x.id === s.stepId)
                  const label = stepDef ? t(stepDef.titleKey) : s.stepId
                  return (
                    <li key={s.stepId} className={s.passed ? 'is-ok' : 'is-bad'}>
                      <span>
                        {label}: {s.passed ? '✓' : '✗'}
                        {s.criticalError ? ` · ${t('result.critical')}` : ''}
                      </span>
                      {!s.passed ? (
                        <small>
                          {isElectrical && <strong>{t('m15.review')}: </strong>}
                          {errorExplanation(scenario, s, result.steps)}
                        </small>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
              {!isElectrical && result.steps.some((s) => !s.passed) ? (
                <div className="completion-panel__errors">
                  <strong>{t('m02.result.errors')}</strong>
                </div>
              ) : null}
              {scenario.id === 'cpr-compressions' ? (
                <p className="completion-panel__note">{t('cpr.result.measured')}</p>
              ) : null}
            </div>
          ) : null}

          {!running && !completed ? (
            <div
              className={[
                'scene-idle',
                previews.length === 1 ? 'scene-idle--single' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {previews.map((id) => (
                <img key={id} src={resolveAssetSrc(id)} alt="" />
              ))}
            </div>
          ) : null}

          {running && step?.mechanic === 'image-select' && (
            <ImageSelect
              key={mechanicKey}
              step={{
                ...step,
                options: orderedOptions(
                  optionOrderRef.current,
                  step.id,
                  step.options,
                ),
              }}
              trainMode={trainMode}
              selectedId={selectedOption}
              onSelect={(id, ok) => onOptionSelect('image-select', id, ok)}
            />
          )}

          {running && step?.mechanic === 'choice-select' && !choiceReveal && (
            <ChoiceSelect
              key={mechanicKey}
              step={{
                ...step,
                options: orderedOptions(
                  optionOrderRef.current,
                  step.id,
                  step.options,
                ),
              }}
              trainMode={trainMode}
              selectedId={selectedOption}
              onSelect={(id, ok) => onOptionSelect('choice-select', id, ok)}
            />
          )}

          {running && step?.mechanic === 'choice-select' && choiceReveal && (
            <div className="choice-reveal" key={`${mechanicKey}-reveal`}>
              {step.successRevealAssetId ? (
                <img
                  src={resolveAssetSrc(step.successRevealAssetId)}
                  alt=""
                  draggable={false}
                />
              ) : null}
              {step.successRevealKey ? (
                <p>{t(step.successRevealKey)}</p>
              ) : null}
              <button
                type="button"
                className="btn btn--primary"
                onClick={confirmChoiceReveal}
              >
                {t('action.continue')}
              </button>
            </div>
          )}

          {running && step?.mechanic === 'hazard-detect' && (
            <HazardDetect
              key={mechanicKey}
              step={step}
              trainMode={trainMode}
              foundIds={foundHazards}
              onMark={onHazardMark}
              onConfirm={onHazardConfirm}
            />
          )}

          {running &&
            step &&
            (step.mechanic === 'hotspot' || step.mechanic === 'rhythm') && (
              <div
                key={mechanicKey}
                className={[
                  'hotspot-with-feedback',
                  step.mechanic === 'rhythm' && rhythmIsPaused
                    ? 'hotspot-with-feedback--paused'
                    : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <HotspotScene
                  sceneAssetId={step.sceneAssetId}
                  regions={step.regions}
                  showHintRegion={
                    trainMode && step.mechanic === 'hotspot' && !hotspotFeedback
                  }
                  marker={marker}
                  pulse={pulse}
                  onTap={onHotspotTap}
                />
                {hotspotFeedback && step.mechanic === 'hotspot' ? (
                  <div className="hotspot-feedback" role="status">
                    {step.successRevealAssetId ? (
                      <img
                        className="hotspot-feedback__reveal"
                        src={resolveAssetSrc(step.successRevealAssetId)}
                        alt=""
                        draggable={false}
                      />
                    ) : null}
                    {step.successCalloutKey ? (
                      <p className="hotspot-feedback__callout">
                        {t(step.successCalloutKey)}
                      </p>
                    ) : null}
                    {step.successDetailKey ? (
                      <p className="hotspot-feedback__detail">
                        {t(step.successDetailKey)}
                      </p>
                    ) : null}
                    <button
                      type="button"
                      className="btn btn--primary"
                      onClick={confirmHotspotFeedback}
                    >
                      {t('action.continue')}
                    </button>
                  </div>
                ) : null}
              </div>
            )}

          {running && step?.mechanic === 'hold-pressure' && (
            <HoldPressure
              key={mechanicKey}
              step={step}
              trainMode={trainMode}
              onComplete={onHoldPressure}
            />
          )}

          {running && step?.mechanic === 'wound-pack' && (
            <WoundPack
              key={mechanicKey}
              step={step}
              trainMode={trainMode}
              onComplete={onWoundPack}
            />
          )}

          {running && step?.mechanic === 'series-tap' && (
            <SeriesTap
              key={mechanicKey}
              step={step}
              trainMode={trainMode}
              onComplete={onSeriesTap}
            />
          )}

          {running && step?.mechanic === 'thrust-gesture' && (
            <ThrustGesture
              key={mechanicKey}
              step={step}
              trainMode={trainMode}
              onComplete={onThrustGesture}
            />
          )}

          {running && step?.mechanic === 'drag-place' && (
            <DragPlace
              key={mechanicKey}
              step={step}
              trainMode={trainMode}
              onComplete={onDragPlace}
            />
          )}

          {running && step?.mechanic === 'strap-tighten' && (
            <StrapTighten
              key={mechanicKey}
              step={step}
              trainMode={trainMode}
              onComplete={onStrapTighten}
            />
          )}

          {running && step?.mechanic === 'windlass-turn' && (
            <WindlassTurn
              key={mechanicKey}
              step={step}
              trainMode={trainMode}
              onComplete={onWindlassTurn}
            />
          )}

          {running && step?.mechanic === 'device-secure' && (
            <DeviceSecure
              key={mechanicKey}
              step={step}
              trainMode={trainMode}
              onComplete={onDeviceSecure}
            />
          )}

          {running && step?.mechanic === 'time-mark' && (
            <TimeMark
              key={mechanicKey}
              step={step}
              trainMode={trainMode}
              eventTimeMs={tqAppliedAt.current || startedAt.current || Date.now()}
              onComplete={onTimeMark}
            />
          )}

          {running && step?.mechanic === 'breathing-observe' && (
            <BreathingObserve
              key={mechanicKey}
              step={{
                ...step,
                options: orderedOptions(
                  optionOrderRef.current,
                  step.id,
                  step.options,
                ),
              }}
              trainMode={trainMode}
              onClassified={onBreathingClassified}
            />
          )}

          {!completed &&
          !(isElectrical && running) &&
          !(
            running &&
            step &&
            (step.mechanic === 'hold-pressure' ||
              step.mechanic === 'wound-pack' ||
              step.mechanic === 'series-tap' ||
              step.mechanic === 'thrust-gesture' ||
              step.mechanic === 'drag-place' ||
              step.mechanic === 'strap-tighten' ||
              step.mechanic === 'windlass-turn' ||
              step.mechanic === 'device-secure' ||
              step.mechanic === 'time-mark')
          ) ? (
            <div className="scene-panel__foot">
              {isElectrical
                ? t(trainMode ? 'm15.brief.train' : 'm15.brief.exam')
                : running && step ? t(step.instructionKey) : t('status.ready')}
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

          {/* Metrics only while running/complete — avoid idle 0/3 · fake timer · presses */}
          {running || completed ? (
            <div className="metrics">
              {showStepProgress ? (
                <div className="metric">
                  <small>{t('metric.step')}</small>
                  <strong>
                    {stepDisplay}
                    <span className="unit"> / {stepTotal}</span>
                  </strong>
                </div>
              ) : null}
              {showHazards && running ? (
                <div className="metric">
                  <small>{t('metric.hazards')}</small>
                  <strong>{hazardsFound}</strong>
                </div>
              ) : null}
              {showRhythm && running && step?.mechanic === 'rhythm' ? (
                <>
                  {trainMode ? (
                    <div className="metric">
                      <small>{t('metric.rate')}</small>
                      <strong>{rate ?? '—'}</strong>
                      <span className="unit">/ хв</span>
                    </div>
                  ) : null}
                  {(step as RhythmStep).targetPressCount != null ? (
                    <div className="metric">
                      <small>{t('metric.remaining')}</small>
                      <strong>{timeLeft}</strong>
                    </div>
                  ) : (
                    <div className="metric">
                      <small>{t('metric.time')}</small>
                      <strong>{timeLeft}</strong>
                      <span className="unit">с</span>
                    </div>
                  )}
                  <div className="metric">
                    <small>{t('metric.count')}</small>
                    <strong>{count}</strong>
                    {(step as RhythmStep).targetPressCount != null ? (
                      <span className="unit">
                        {' '}
                        / {(step as RhythmStep).targetPressCount}
                      </span>
                    ) : null}
                  </div>
                </>
              ) : null}
            </div>
          ) : null}

          {showRhythm && trainMode && running && step?.mechanic === 'rhythm' ? (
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

          {showRhythm && running && step?.mechanic === 'rhythm' ? (
            <div className="timebar">
              <div style={{ width: `${progress}%` }} />
            </div>
          ) : null}

          {(running || completed) && !(isElectrical && choiceReveal) ? (
            <div className={`status status--${statusTone}`} role="status">
              {status}
              {trainMode &&
              running &&
              step?.hintKey &&
              !hotspotFeedback &&
              !choiceReveal &&
              statusTone !== 'bad' ? (
                <div className="status__hint">{t(step.hintKey)}</div>
              ) : null}
              {!trainMode &&
              running &&
              step?.mechanic === 'drag-place' &&
              step.controlHintKey &&
              statusTone !== 'bad' ? (
                <div className="status__hint">{t(step.controlHintKey)}</div>
              ) : null}
              {trainMode &&
              running &&
              step?.hintKey &&
              !hotspotFeedback &&
              !choiceReveal &&
              statusTone === 'bad' &&
              !(
                (step.mechanic === 'choice-select' ||
                  step.mechanic === 'image-select') &&
                selectedOption &&
                step.options.find((o) => o.id === selectedOption)?.wrongExplainKey
              ) ? (
                <div className="status__hint">
                  {t('feedback.tryInstead')}: {t(step.hintKey)}
                </div>
              ) : null}
            </div>
          ) : null}

          {!running ? (
            <button type="button" className="btn btn--primary" onClick={start}>
              {result ? t('action.retry') : t('action.start')}
            </button>
          ) : !hotspotFeedback && !choiceReveal ? (
            <button type="button" className="btn btn--secondary" onClick={resetAll}>
              {t('action.reset')}
            </button>
          ) : null}

          {result && (
            <div className="award" aria-live="polite">
              {(!isElectrical || result.awardId) && <strong>
                {result.passed
                  ? result.awardId
                    ? awardLabel
                    : scenario.id === 'primary-survey' && mode === 'train'
                      ? t('m02.result.trainPass')
                      : t('result.pass')
                  : t('result.fail')}
              </strong>}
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
