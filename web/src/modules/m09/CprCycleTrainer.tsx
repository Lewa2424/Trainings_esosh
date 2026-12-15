import { useMemo, useRef, useState } from 'react'
import { t } from '../../content/i18n'
import { CompressionBoard } from './CompressionBoard'
import { VentilationHold } from './VentilationHold'
import {
  BREATHS_PER_CYCLE,
  COMPRESSIONS_PER_CYCLE,
  CONTINUOUS_TARGET_PRESSES,
  TARGET_CYCLES,
  VENTILATION_PAUSE_BUDGET_MS,
  compressionPhasePassed,
  shouldResumeCompressionsAfterFailedBreaths,
  ventilationPauseExceeded,
} from './cycleLogic'
import type {
  BreathAttemptRecord,
  CompressionSessionMetrics,
  CyclePhaseMetrics,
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
}

export function CprCycleTrainer({
  path,
  trainMode,
  onFinished,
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

  const phasesRef = useRef<CyclePhaseMetrics[]>([])
  const currentCompressRef = useRef<CompressionSessionMetrics | null>(null)
  const breathsRef = useRef<BreathAttemptRecord[]>([])
  const ineffectiveRef = useRef(0)
  const ventStartRef = useRef(0)
  const longPauseRef = useRef(0)
  const resumedFailRef = useRef(false)
  const continuousRef = useRef<CompressionSessionMetrics | null>(null)
  const finishedRef = useRef(false)

  const showRate = trainMode

  const phaseLabel = useMemo(() => {
    if (path === 'continuous') return t('m09.cycle.phase.continuous')
    if (phase === 'compress') return t('m09.cycle.phase.compress')
    if (phase === 'ventilate') return t('m09.cycle.phase.ventilate')
    if (phase === 'correct') return t('m09.cycle.phase.correct')
    return t('m09.cycle.phase.done')
  }, [path, phase])

  function resetBreathSlot() {
    setBreathAttempt(0)
    breathsRef.current = []
    ineffectiveRef.current = 0
    resumedFailRef.current = false
    ventStartRef.current = performance.now()
    setResetToken((n) => n + 1)
  }

  function finishAll(passed: boolean, criticalError: boolean) {
    if (finishedRef.current) return
    finishedRef.current = true
    setPhase('done')
    onFinished({
      passed,
      cyclesCompleted:
        path === 'continuous'
          ? TARGET_CYCLES
          : phasesRef.current.length,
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
        // Train: long pause is measured + warned, not an automatic fail.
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
    setResetToken((n) => n + 1)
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
    setStatus(t('m09.cycle.toBreaths'))
    setStatusTone(null)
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
        // Immediate resume path — commit cycle and go next compressions
        window.setTimeout(() => {
          commitCycleAndContinue({
            compress,
            breaths: breathsRef.current,
            pauseMs,
            resumedAfterFailedBreaths: true,
          })
        }, trainMode ? 700 : 400)
        return
      }
      setPhase('correct')
      setStatus(t('m09.cycle.correctThenRetry'))
      setStatusTone('warn')
      return
    }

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
      }, trainMode ? 500 : 250)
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

  function resetPhase() {
    if (phase === 'compress' || phase === 'continuous') {
      setResetToken((n) => n + 1)
      setStatus(t('m09.cycle.phaseReset'))
      setStatusTone(null)
      return
    }
    if (phase === 'ventilate' || phase === 'correct') {
      resetBreathSlot()
      setPhase('ventilate')
      setStatus(t('m09.cycle.phaseReset'))
      setStatusTone(null)
    }
  }

  return (
    <div className="m09-cycle">
      <div className="m09-phase-bar" role="status">
        <span className="m09-phase-bar__ratio">
          {path === 'continuous' ? t('m09.cycle.ratio.continuous') : '30 : 2'}
        </span>
        <span className="m09-phase-bar__meta">
          {phaseLabel}
          {path !== 'continuous'
            ? ` · ${t('m09.cycle.progress')}: ${Math.min(cycleIndex + 1, TARGET_CYCLES)}/${TARGET_CYCLES}`
            : null}
        </span>
        {phase === 'ventilate' || phase === 'correct' ? (
          <span className="m09-phase-bar__meta">
            {t('m09.cycle.pauseBudget')}: ≤{Math.round(VENTILATION_PAUSE_BUDGET_MS / 1000)}{' '}
            {t('m09.cycle.sec')}
          </span>
        ) : null}
      </div>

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

      {status ? (
        <p className={`m09-status${statusTone ? ` is-${statusTone}` : ''}`}>
          {status}
        </p>
      ) : null}

      {(phase === 'compress' || phase === 'continuous') && (
        <CompressionBoard
          targetPressCount={
            path === 'continuous'
              ? CONTINUOUS_TARGET_PRESSES
              : COMPRESSIONS_PER_CYCLE
          }
          trainMode={trainMode}
          showRateFeedback={showRate}
          resetToken={resetToken}
          onEvent={() => {
            /* metrics aggregated on complete */
          }}
          onComplete={onCompressComplete}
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

      {phase !== 'done' ? (
        <div className="m09-actions">
          <button type="button" className="btn" onClick={resetPhase}>
            {t('action.reset')}
          </button>
        </div>
      ) : null}
    </div>
  )
}
