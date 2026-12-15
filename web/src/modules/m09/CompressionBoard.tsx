/**
 * LOCAL / NON-PORTABLE compression board for M09.
 * Emulates the proposed CompressionRhythm contract with controlled events.
 * Do NOT treat as the shared engine extract — see m09-shared-patch-request.md.
 * After coordinator lands CompressionRhythm, replace this adapter.
 */

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { resolveAssetSrc } from '../../assets/characterKit'
import { clientPointToNormalized, pointInHotspot } from '../../engine/geometry'
import type { SceneHotspot } from '../../engine/types'
import { t } from '../../content/i18n'
import {
  GOOD_INTERVAL_MS,
  TARGET_BPM,
  summarizePressIntervals,
} from './cycleLogic'
import type { CompressionSessionEvent, CompressionSessionMetrics } from './types'

const REGION: SceneHotspot = {
  id: 'sternum-lower',
  shape: 'ellipse',
  cx: 0.5,
  cy: 0.58,
  rx: 0.12,
  ry: 0.18,
}

export interface CompressionBoardProps {
  targetPressCount: number
  trainMode: boolean
  showRateFeedback: boolean
  disabled?: boolean
  resetToken: number
  onEvent: (event: CompressionSessionEvent) => void
  onComplete: (passed: boolean, metrics: CompressionSessionMetrics) => void
}

export function CompressionBoard({
  targetPressCount,
  trainMode,
  showRateFeedback,
  disabled,
  resetToken,
  onEvent,
  onComplete,
}: CompressionBoardProps) {
  const frameRef = useRef<HTMLDivElement>(null)
  const pressesRef = useRef<
    Array<{ ok: boolean; at: number; goodInterval?: boolean }>
  >([])
  const lastAtRef = useRef(0)
  const lastPointerId = useRef<number | null>(null)
  const lastTapAt = useRef(0)
  const pauseCountRef = useRef(0)
  const doneRef = useRef(false)
  const [count, setCount] = useState(0)
  const [rate, setRate] = useState(0)
  const [pulse, setPulse] = useState<{
    x: number
    y: number
    ok: boolean
  } | null>(null)
  const onEventRef = useRef(onEvent)
  const onCompleteRef = useRef(onComplete)
  onEventRef.current = onEvent
  onCompleteRef.current = onComplete

  useEffect(() => {
    pressesRef.current = []
    lastAtRef.current = 0
    lastPointerId.current = null
    lastTapAt.current = 0
    pauseCountRef.current = 0
    doneRef.current = false
    setCount(0)
    setRate(0)
    setPulse(null)
    onEventRef.current({ type: 'reset' })
  }, [resetToken, targetPressCount])

  useEffect(() => {
    function onBlur() {
      if (doneRef.current) return
      pauseCountRef.current += 1
      onEventRef.current({ type: 'pause', at: performance.now() })
    }
    window.addEventListener('blur', onBlur)
    return () => window.removeEventListener('blur', onBlur)
  }, [])

  function finish() {
    if (doneRef.current) return
    doneRef.current = true
    const metrics = summarizePressIntervals(pressesRef.current)
    metrics.pauseCount = pauseCountRef.current
    const inBand =
      metrics.avgBpm >= TARGET_BPM[0] && metrics.avgBpm <= TARGET_BPM[1]
    const passed =
      metrics.presses >= targetPressCount &&
      metrics.accuracy >= (trainMode ? 0.7 : 0.85) &&
      (trainMode || (metrics.rhythmRatio >= 0.55 && inBand))
    const completeEvt = {
      type: 'complete' as const,
      metrics,
      passed,
    }
    onEventRef.current(completeEvt)
    onCompleteRef.current(passed, metrics)
  }

  function handlePointer(e: ReactPointerEvent<HTMLDivElement>) {
    if (disabled || doneRef.current) return
    if (!e.isPrimary || e.button !== 0) return
    // Deduplicate touch + synthetic click / double fire
    const now = performance.now()
    if (now - lastTapAt.current < 80) return
    if (lastPointerId.current === e.pointerId && now - lastTapAt.current < 120)
      return
    lastPointerId.current = e.pointerId
    lastTapAt.current = now

    const el = frameRef.current
    if (!el) return
    e.preventDefault()
    const p = clientPointToNormalized(e.clientX, e.clientY, el)
    const ok = pointInHotspot(p.x, p.y, REGION)
    let goodInterval: boolean | undefined
    let intervalMs: number | undefined
    if (lastAtRef.current > 0) {
      intervalMs = now - lastAtRef.current
      goodInterval =
        intervalMs >= GOOD_INTERVAL_MS[0] && intervalMs <= GOOD_INTERVAL_MS[1]
      if (intervalMs > 1500) {
        pauseCountRef.current += 1
        onEventRef.current({ type: 'pause', at: now })
      }
    }
    lastAtRef.current = now
    pressesRef.current.push({ ok, at: now, goodInterval })
    setCount(pressesRef.current.length)
    setPulse({ x: p.x, y: p.y, ok: trainMode ? ok : true })
    window.setTimeout(() => setPulse(null), 280)

    onEventRef.current({
      type: 'press',
      ok,
      at: now,
      intervalMs,
      goodInterval,
    })

    if (showRateFeedback && pressesRef.current.length > 1) {
      const recent = pressesRef.current.slice(-6)
      const bpm =
        (60_000 * (recent.length - 1)) /
        (recent[recent.length - 1].at - recent[0].at)
      setRate(Math.round(bpm))
    }

    if (pressesRef.current.length >= targetPressCount) {
      finish()
    }
  }

  const rateClass =
    rate <= 0
      ? ''
      : rate < TARGET_BPM[0]
        ? 'is-slow'
        : rate > TARGET_BPM[1]
          ? 'is-fast'
          : 'is-ok'

  return (
    <div className="m09-comp">
      <p className="m09-hint">{t('m09.comp.controlHint')}</p>
      <div
        className="m09-comp__frame"
        ref={frameRef}
        onPointerDown={handlePointer}
        role="button"
        tabIndex={0}
        aria-label={t('m09.comp.aria')}
      >
        <img src={resolveAssetSrc('chest-closeup')} alt="" draggable={false} />
        {pulse ? (
          <span
            className={`m09-comp__pulse${pulse.ok ? '' : ' is-miss'}`}
            style={{ left: `${pulse.x * 100}%`, top: `${pulse.y * 100}%` }}
          />
        ) : null}
      </div>
      <div className="m09-comp__meters" aria-live="polite">
        <span>
          {t('m09.comp.count')}: <strong>{count}</strong> / {targetPressCount}
        </span>
        {showRateFeedback ? (
          <span className={`m09-rate ${rateClass}`}>
            {t('m09.comp.rate')}: <strong>{rate || '—'}</strong>
            {rate > 0
              ? rate < TARGET_BPM[0]
                ? ` · ${t('m09.comp.slow')}`
                : rate > TARGET_BPM[1]
                  ? ` · ${t('m09.comp.fast')}`
                  : ` · ${t('m09.comp.inRange')}`
              : null}
          </span>
        ) : (
          <span className="m09-hint" style={{ margin: 0 }}>
            {t('m09.comp.examMeters')}
          </span>
        )}
      </div>
      <p className="m09-note">{t('m09.comp.honesty')}</p>
    </div>
  )
}
