import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { resolveAssetSrc } from '../../assets/characterKit'
import { t } from '../../content/i18n'
import {
  BREATH_MAX_GOOD_MS,
  BREATH_MIN_RISE_MS,
  BREATH_TARGET_MS,
  breathAttemptOutcome,
} from './cycleLogic'
import type { BreathAttemptRecord } from './types'

export interface VentilationHoldProps {
  trainMode: boolean
  disabled?: boolean
  resetToken: number
  /** When true, show correction cue after an ineffective attempt. */
  allowCorrection?: boolean
  attemptIndex: number
  maxAttempts: number
  onBreath: (record: BreathAttemptRecord) => void
  onNeedCorrection?: () => void
}

export function VentilationHold({
  trainMode,
  disabled,
  resetToken,
  allowCorrection,
  attemptIndex,
  maxAttempts,
  onBreath,
  onNeedCorrection,
}: VentilationHoldProps) {
  const [holding, setHolding] = useState(false)
  const [progress, setProgress] = useState(0)
  const [rising, setRising] = useState(false)
  const [statusKey, setStatusKey] = useState<string | null>(null)
  const [statusTone, setStatusTone] = useState<'ok' | 'warn' | 'bad' | null>(
    null,
  )
  const heldRef = useRef(0)
  const activeRef = useRef(false)
  const startRef = useRef(0)
  const rafRef = useRef<number | null>(null)
  const onBreathRef = useRef(onBreath)
  const onNeedCorrectionRef = useRef(onNeedCorrection)
  onBreathRef.current = onBreath
  onNeedCorrectionRef.current = onNeedCorrection

  useEffect(() => {
    activeRef.current = false
    heldRef.current = 0
    setHolding(false)
    setProgress(0)
    setRising(false)
    setStatusKey(null)
    setStatusTone(null)
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
  }, [resetToken, attemptIndex])

  useEffect(() => {
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  function release() {
    if (!activeRef.current) return
    activeRef.current = false
    setHolding(false)
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
    const holdMs = Math.round(heldRef.current)
    const { outcome, rose } = breathAttemptOutcome(holdMs)
    const record: BreathAttemptRecord = {
      holdMs,
      outcome: rose ? outcome : 'ineffective',
      rose,
      at: performance.now(),
    }

    if (rose) {
      setRising(true)
      window.setTimeout(() => setRising(false), 700)
      if (trainMode) {
        if (outcome === 'too-long') {
          setStatusKey('m09.vent.feedback.long')
          setStatusTone('warn')
        } else if (outcome === 'too-short') {
          // rose but short window shouldn't happen with current thresholds
          setStatusKey('m09.vent.feedback.ok')
          setStatusTone('ok')
        } else {
          setStatusKey('m09.vent.feedback.ok')
          setStatusTone('ok')
        }
      } else {
        setStatusKey('m09.vent.feedback.rose')
        setStatusTone(null)
      }
    } else {
      setStatusKey(
        trainMode ? 'm09.vent.feedback.noRise' : 'm09.vent.feedback.noRiseExam',
      )
      setStatusTone('bad')
      if (allowCorrection && attemptIndex + 1 < maxAttempts) {
        onNeedCorrectionRef.current?.()
      }
    }

    onBreathRef.current(record)
  }

  function tick(ts: number) {
    if (!activeRef.current) return
    heldRef.current = ts - startRef.current
    const p = Math.min(1.35, heldRef.current / BREATH_TARGET_MS)
    setProgress(p)
    // Soft visual cue once past min rise while still holding
    if (heldRef.current >= BREATH_MIN_RISE_MS && heldRef.current < BREATH_MAX_GOOD_MS + 200) {
      setRising(true)
    }
    rafRef.current = requestAnimationFrame(tick)
  }

  function start(e: ReactPointerEvent<HTMLButtonElement>) {
    if (disabled || activeRef.current) return
    if (!e.isPrimary || e.button !== 0) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    activeRef.current = true
    heldRef.current = 0
    startRef.current = performance.now()
    setHolding(true)
    setRising(false)
    setStatusKey(null)
    setStatusTone(null)
    setProgress(0)
    rafRef.current = requestAnimationFrame(tick)
  }

  function end(e: ReactPointerEvent<HTMLButtonElement>) {
    if (!activeRef.current) return
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
    release()
  }

  const barPct = Math.min(100, progress * 100)

  return (
    <div className="m09-vent">
      <div className="m09-vent__stage">
        <div className="m09-vent__mask-badge">
          <img src={resolveAssetSrc('cpr-pocket-mask')} alt="" />
          <span>{t('m09.vent.maskLabel')}</span>
        </div>
        <div className="m09-vent__chest-wrap">
          <img
            className={`m09-vent__chest${rising ? ' is-rising' : ''}`}
            src={resolveAssetSrc('chest-closeup')}
            alt=""
            draggable={false}
          />
        </div>
      </div>

      <button
        type="button"
        className={`m09-vent__hold${holding ? ' is-holding' : ''}`}
        disabled={disabled}
        onPointerDown={start}
        onPointerUp={end}
        onPointerCancel={end}
        onContextMenu={(ev) => ev.preventDefault()}
      >
        {holding ? t('m09.vent.holding') : t('m09.vent.holdCta')}
      </button>
      <div className="m09-vent__progress" aria-hidden>
        <span style={{ width: `${barPct}%` }} />
      </div>

      {statusKey ? (
        <p className={`m09-status${statusTone ? ` is-${statusTone}` : ''}`}>
          {t(statusKey)}
        </p>
      ) : trainMode ? (
        <p className="m09-hint">{t('m09.vent.hint')}</p>
      ) : (
        <p className="m09-hint">{t('m09.vent.hintExam')}</p>
      )}
      <p className="m09-note">{t('m09.vent.honesty')}</p>
      <p className="m09-hint">
        {t('m09.vent.attempt')}: {Math.min(attemptIndex + 1, maxAttempts)}/
        {maxAttempts}
      </p>
    </div>
  )
}
