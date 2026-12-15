import { useEffect, useMemo, useRef, useState } from 'react'
import { t } from '../../content/i18n'
import { CompressionBoard } from './CompressionBoard'
import { VentilationHold } from './VentilationHold'
import {
  BREATHS_PER_CYCLE,
  COMPRESSIONS_PER_CYCLE,
  CONTINUOUS_TARGET_PRESSES,
  TARGET_CYCLES,
  VENTILATION_PAUSE_BUDGET_MS,
  avgRateInRange,
  compressionPhasePassed,
  rateBand,
  shouldResumeCompressionsAfterFailedBreaths,
  ventilationPauseExceeded,
} from './cycleLogic'
import type {
  BreathAttemptRecord,
  CompressionSessionMetrics,
  CyclePhaseMetrics,
  M09Hud,
  M09Path,
} from './types'

type Phase =
  | 'compress'
  | 'ventilate'
  | 'correct'
  | 'continuous'
  | 'done'

export interface CprCycleTrainerProps {
  path: M09Path
  trainMode: boolean
  onFinished: (payload: {
    passed: boolean
    cyclesCompleted: number
    cyclePhases: CyclePhaseMetrics[]
    continuous?: CompressionSessionMetrics
    longPauseCount: number
    criticalError: boolean
  }) => void
  onHudChange?: (hud: M09Hud) => void
}

export function CprCycleTrainer({
  path,
  trainMode,
  onFinished,
  onHudChange,
}: CprCycleTrainerProps) {
  const [phase, setPhase] = useState<Phase>(
    path === 'continuous' ? 'continuous' : 'compress',
  )
  const [cycleIndex, setCycleIndex] = useState(0)
  const [resetToken, setResetToken] = useState(0)
  const [breathAttempt, setBreathAttempt] = useState(0)
  const [status, setStatus] = useState<string | null>(null)
  const [statusTone, setStatusTone] = useState<'ok' | 'warn' | 'bad' | null>(
    null,
  )
  const [livePresses, setLivePresses] = useState('0')
  const [liveRate, setLiveRate] = useState<string | undefined>()
  const [liveBand, setLiveBand] = useState<'slow' | 'ok' | 'fast' | undefined>()
  const [liveBreaths, setLiveBreaths] = useState<string | undefined>()

  const phasesRef = useRef<CyclePhaseMetrics[]>([])
  const currentCompressRef = useRef<CompressionSessionMetrics | null>(null)
  const breathsRef = useRef<BreathAttemptRecord[]>([])
  const ineffectiveRef = useRef(0)
  const ventStartRef = useRef(0)
  const longPauseRef = useRef(0)
  const resumedFailRef = useRef(false)
  const continuousRef = useRef<CompressionSessionMetrics | null>(null)
  const finishedRef = useRef(false)
  const roseInCycleRef = useRef(0)

  const showRate = trainMode

  const phaseLabel = useMemo(() => {
    if (path === 'continuous') return t('m09.cycle.phase.continuous')
    if (phase === 'compress') return t('m09.cycle.phase.compress')
    if (phase === 'ventilate') return t('m09.cycle.phase.ventilate')
    if (phase === 'correct') return t('m09.cycle.phase.correct')
    return t('m09.cycle.phase.done')
  }, [path, phase])

  useEffect(() => {
    onHudChange?.({
      phaseLabel,
      cycleLabel:
        path !== 'continuous'
          ? `${Math.min(cycleIndex + 1, TARGET_CYCLES)}/${TARGET_CYCLES}`
          : undefined,
      compressions:
        phase === 'compress' || phase === 'continuous' ? livePresses : undefined,
      breaths:
        phase === 'ventilate' || phase === 'correct' ? liveBreaths : undefined,
      rate:
        showRate && (phase === 'compress' || phase === 'continuous')
          ? liveRate
          : undefined,
      rateBand:
        showRate && (phase === 'compress' || phase === 'continuous')
          ? liveBand
          : undefined,
      status,
      statusTone,
    })
  }, [
    onHudChange,
    phaseLabel,
    path,
    cycleIndex,
    phase,
    livePresses,
    liveBreaths,
    liveRate,
    liveBand,
    showRate,
    status,
    statusTone,
  ])

  function resetBreathSlot() {
    setBreathAttempt(0)
    breathsRef.current = []
    ineffectiveRef.current = 0
    resumedFailRef.current = false
    roseInCycleRef.current = 0
    ventStartRef.current = performance.now()
    setLiveBreaths(`0/${BREATHS_PER_CYCLE}`)
    setResetToken((n) => n + 1)
  }

  function finishAll(passed: boolean, criticalError: boolean) {
    if (finishedRef.current) return
    finishedRef.current = true
    setPhase('done')
    onFinished({
      passed,
      cyclesCompleted:
        path === 'continuous' ? TARGET_CYCLES : phasesRef.current.length,
      cyclePhases: phasesRef.current,
      continuous: continuousRef.current ?? undefined,
      longPauseCount: longPauseRef.current,
      criticalError,
    })
  }

  function commitCycleAndContinue(opts: {
    compress: CompressionSessionMetrics
    breaths: BreathAttemptRecord[]
    pauseMs: number
    resumedAfterFailedBreaths: boolean
  }) {
    phasesRef.current.push({
      compressions: opts.compress,
      breaths: opts.breaths,
      ventilationPauseMs: opts.pauseMs,
      resumedAfterFailedBreaths: opts.resumedAfterFailedBreaths,
    })
    const nextCycle = cycleIndex + 1
    if (nextCycle >= TARGET_CYCLES) {
      const allOk = phasesRef.current.every((p) => {
        const cOk = compressionPhasePassed(
          p.compressions,
          COMPRESSIONS_PER_CYCLE,
          !trainMode,
        )
        const pauseOk =
          trainMode || !ventilationPauseExceeded(p.ventilationPauseMs)
        const breathOk =
          p.resumedAfterFailedBreaths ||
          p.breaths.filter((b) => b.rose).length >= BREATHS_PER_CYCLE
        return cOk && pauseOk && (trainMode || breathOk)
      })
      const longCritical =
        !trainMode &&
        phasesRef.current.some((p) =>
          ventilationPauseExceeded(p.ventilationPauseMs),
        )
      finishAll(allOk && !longCritical, longCritical)
      return
    }
    setCycleIndex(nextCycle)
    currentCompressRef.current = null
    setPhase('compress')
    setStatus(t('m09.cycle.resumeCompress'))
    setStatusTone('ok')
    setLivePresses(`0/${COMPRESSIONS_PER_CYCLE}`)
    setLiveRate(undefined)
    setLiveBand(undefined)
    setResetToken((n) => n + 1)
  }

  function rateWarning(metrics: CompressionSessionMetrics): string | null {
    if (!trainMode || avgRateInRange(metrics)) return null
    const bpm = Math.round(metrics.avgBpm)
    return rateBand(metrics.avgBpm) === 'fast'
      ? t('m09.comp.rateFastWarn').replace('{bpm}', String(bpm))
      : t('m09.comp.rateSlowWarn').replace('{bpm}', String(bpm))
  }

  function onCompressComplete(
    _passed: boolean,
    metrics: CompressionSessionMetrics,
  ) {
    if (path === 'continuous') {
      continuousRef.current = metrics
      const ok = compressionPhasePassed(
        metrics,
        CONTINUOUS_TARGET_PRESSES,
        !trainMode,
      )
      finishAll(ok, false)
      return
    }

    currentCompressRef.current = metrics
    // Immediate transition — no «Далі»
    resetBreathSlot()
    setPhase('ventilate')
    const warn = rateWarning(metrics)
    setStatus(warn ?? t('m09.cycle.toBreaths'))
    setStatusTone(warn ? 'warn' : null)
  }

  function onBreath(record: BreathAttemptRecord) {
    breathsRef.current = [...breathsRef.current, record]
    if (!record.rose) {
      ineffectiveRef.current += 1
      if (shouldResumeCompressionsAfterFailedBreaths(ineffectiveRef.current)) {
        resumedFailRef.current = true
        const pauseMs = performance.now() - ventStartRef.current
        if (ventilationPauseExceeded(pauseMs)) longPauseRef.current += 1
        setStatus(t('m09.cycle.failedBreathsResume'))
        setStatusTone('warn')
        const compress =
          currentCompressRef.current ??
          ({
            presses: 0,
            accuracy: 0,
            rhythmRatio: 0,
            avgBpm: 0,
            goodIntervals: 0,
            pauseCount: 0,
          } satisfies CompressionSessionMetrics)
        window.setTimeout(() => {
          commitCycleAndContinue({
            compress,
            breaths: breathsRef.current,
            pauseMs,
            resumedAfterFailedBreaths: true,
          })
        }, trainMode ? 450 : 200)
        return
      }
      setPhase('correct')
      setStatus(t('m09.cycle.correctThenRetry'))
      setStatusTone('warn')
      return
    }

    roseInCycleRef.current += 1
    setLiveBreaths(`${roseInCycleRef.current}/${BREATHS_PER_CYCLE}`)
    const effectiveCount = breathsRef.current.filter((b) => b.rose).length
    if (effectiveCount >= BREATHS_PER_CYCLE) {
      const pauseMs = performance.now() - ventStartRef.current
      if (ventilationPauseExceeded(pauseMs)) {
        longPauseRef.current += 1
        setStatus(t('m09.cycle.pauseLong'))
        setStatusTone('bad')
      }
      const compress = currentCompressRef.current!
      window.setTimeout(() => {
        commitCycleAndContinue({
          compress,
          breaths: breathsRef.current,
          pauseMs,
          resumedAfterFailedBreaths: false,
        })
      }, trainMode ? 350 : 150)
      return
    }

    setBreathAttempt((n) => n + 1)
    setResetToken((n) => n + 1)
    setStatus(t('m09.cycle.secondBreath'))
    setStatusTone('ok')
  }

  function confirmCorrection() {
    setPhase('ventilate')
    setBreathAttempt((n) => n + 1)
    setResetToken((n) => n + 1)
    setStatus(t('m09.cycle.retryBreath'))
    setStatusTone(null)
  }

  const targetPresses =
    path === 'continuous' ? CONTINUOUS_TARGET_PRESSES : COMPRESSIONS_PER_CYCLE

  return (
    <div className="m09-cycle">
      <p className="m09-instruction">
        {path === 'continuous'
          ? t('m09.cycle.instruction.continuous')
          : phase === 'compress'
            ? t('m09.cycle.instruction.compress')
            : phase === 'correct'
              ? t('m09.cycle.instruction.correct')
              : phase === 'ventilate'
                ? t('m09.cycle.instruction.ventilate')
                : t('m09.cycle.instruction.done')}
      </p>

      {(phase === 'compress' || phase === 'continuous') && (
        <CompressionBoard
          targetPressCount={targetPresses}
          trainMode={trainMode}
          showRateFeedback={showRate}
          resetToken={resetToken}
          onEvent={() => {
            /* metrics aggregated on complete */
          }}
          onComplete={onCompressComplete}
          onLiveStats={({ presses, target, bpm }) => {
            setLivePresses(`${presses}/${target}`)
            const valid = bpm != null && Number.isFinite(bpm)
            setLiveRate(valid ? `${Math.round(bpm)}/хв` : undefined)
            setLiveBand(valid ? rateBand(bpm) : undefined)
          }}
        />
      )}

      {phase === 'ventilate' && (
        <VentilationHold
          trainMode={trainMode}
          resetToken={resetToken}
          allowCorrection
          attemptIndex={breathAttempt}
          maxAttempts={BREATHS_PER_CYCLE}
          onBreath={onBreath}
          onLiveStats={({ attempt, maxAttempts }) => {
            setLiveBreaths(`${Math.min(attempt, maxAttempts)}/${maxAttempts}`)
          }}
        />
      )}

      {phase === 'correct' && (
        <div className="m09-vent">
          <p className="m09-instruction">{t('m09.cycle.correctBody')}</p>
          <div className="m09-actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={confirmCorrection}
            >
              {t('m09.cycle.correctCta')}
            </button>
          </div>
          <p className="m09-note">{t('m09.cycle.correctNote')}</p>
        </div>
      )}

      {(phase === 'ventilate' || phase === 'correct') && trainMode ? (
        <p className="m09-note">
          {t('m09.cycle.pauseBudget')}: ≤
          {Math.round(VENTILATION_PAUSE_BUDGET_MS / 1000)} {t('m09.cycle.sec')}
        </p>
      ) : null}
    </div>
  )
}
