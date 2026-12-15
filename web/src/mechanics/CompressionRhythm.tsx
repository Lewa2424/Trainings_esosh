import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { SceneHotspot } from '../engine/types'
import { HotspotScene } from './HotspotScene'
import {
  evaluateInterval,
  recentBpm,
  resolveMinPresses,
  rhythmPassed,
  shouldAcceptRhythmPress,
  summarizeRhythmPresses,
  toneForTrainFeedback,
  type RhythmPressEvent,
  type RhythmSummary,
  type RhythmTone,
  RHYTHM_DEBOUNCE_MS,
} from './compressionRhythmLogic'

/**
 * Reusable compression-rhythm session for M08 embedding and M09/M10 resume/cycle.
 * Measures zone accuracy + inter-press intervals only (no depth/force).
 */
export interface CompressionSessionConfig {
  sceneAssetId: string
  requireRegionId: string
  regions: SceneHotspot[]
  targetPressCount?: number
  durationMs?: number
  targetBpm: [number, number]
  goodIntervalMs: [number, number]
  minAccuracy: number
  minRhythmRatio: number
  minPresses?: number
  trainMode: boolean
  /** Train: show rate feedback tone. Exam / device phases: false. */
  showRateFeedback: boolean
  debounceMs?: number
}

export type CompressionSessionEvent =
  | {
      type: 'press'
      ok: boolean
      at: number
      intervalMs?: number
      goodInterval?: boolean
      count: number
      bpm: number | null
    }
  | { type: 'pause'; at: number }
  | { type: 'resume'; at: number }
  | { type: 'reset' }
  | { type: 'complete'; metrics: RhythmSummary; passed: boolean }

export interface CompressionRhythmProps {
  config: CompressionSessionConfig
  onEvent?: (event: CompressionSessionEvent) => void
  onComplete?: (passed: boolean, metrics: RhythmSummary) => void
  /** Optional train-mode pulse / overlay children */
  showHintRegion?: boolean
  footer?: ReactNode
}

export function CompressionRhythm({
  config,
  onEvent,
  onComplete,
  showHintRegion = false,
  footer,
}: CompressionRhythmProps) {
  const pressesRef = useRef<RhythmPressEvent[]>([])
  const lastAtRef = useRef<number | null>(null)
  const startedAtRef = useRef<number | null>(null)
  const pausedRef = useRef(false)
  const pauseStartedRef = useRef<number | null>(null)
  const pausedTotalRef = useRef(0)
  const doneRef = useRef(false)
  const timerRef = useRef<number | null>(null)

  const [count, setCount] = useState(0)
  const [rate, setRate] = useState<number | null>(null)
  const [pulse, setPulse] = useState<{ x: number; y: number; ok: boolean } | null>(
    null,
  )
  const [tone, setTone] = useState<RhythmTone>('neutral')
  const [paused, setPaused] = useState(false)
  const [progress, setProgress] = useState(0)

  const clearTimer = useCallback(() => {
    if (timerRef.current != null) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const finish = useCallback(() => {
    if (doneRef.current) return
    doneRef.current = true
    clearTimer()
    const summary = summarizeRhythmPresses(pressesRef.current)
    const minPresses = resolveMinPresses(
      config.targetPressCount,
      config.minPresses,
    )
    const passed = rhythmPassed(summary, {
      targetBpm: config.targetBpm,
      minAccuracy: config.minAccuracy,
      minRhythmRatio: config.minRhythmRatio,
      minPresses,
    })
    setProgress(100)
    onEvent?.({ type: 'complete', metrics: summary, passed })
    onComplete?.(passed, summary)
  }, [clearTimer, config, onComplete, onEvent])

  const activeElapsed = useCallback(() => {
    if (startedAtRef.current == null) return 0
    const now = performance.now()
    const pauseOpen =
      pausedRef.current && pauseStartedRef.current != null
        ? now - pauseStartedRef.current
        : 0
    return now - startedAtRef.current - pausedTotalRef.current - pauseOpen
  }, [])

  useEffect(() => {
    function onVis() {
      if (document.hidden) {
        if (!pausedRef.current && !doneRef.current && startedAtRef.current != null) {
          pausedRef.current = true
          pauseStartedRef.current = performance.now()
          setPaused(true)
          onEvent?.({ type: 'pause', at: performance.now() })
        }
      } else if (pausedRef.current && pauseStartedRef.current != null) {
        pausedTotalRef.current += performance.now() - pauseStartedRef.current
        pauseStartedRef.current = null
        pausedRef.current = false
        setPaused(false)
        onEvent?.({ type: 'resume', at: performance.now() })
      }
    }
    document.addEventListener('visibilitychange', onVis)
    window.addEventListener('blur', onVis)
    return () => {
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('blur', onVis)
      clearTimer()
    }
  }, [clearTimer, onEvent])

  function ensureRunning(now: number) {
    if (startedAtRef.current != null) return
    startedAtRef.current = now
    /** Time limit only when explicitly set; count-only sessions finish on presses. */
    const durationMs = config.durationMs
    timerRef.current = window.setInterval(() => {
      if (pausedRef.current || doneRef.current) return
      const elapsed = activeElapsed()
      const target = config.targetPressCount
      if (target != null) {
        setProgress(
          Math.min(100, (pressesRef.current.length / target) * 100),
        )
      } else if (durationMs != null) {
        setProgress(Math.min(100, (elapsed / durationMs) * 100))
      }
      if (durationMs != null && elapsed >= durationMs) finish()
    }, 50)
  }

  function onTap(point: { x: number; y: number }, hitIds: string[]) {
    if (doneRef.current || pausedRef.current) return
    const now = performance.now()
    if (
      !shouldAcceptRhythmPress(
        now,
        lastAtRef.current,
        config.debounceMs ?? RHYTHM_DEBOUNCE_MS,
      )
    ) {
      return
    }
    ensureRunning(now)
    if (config.durationMs != null && activeElapsed() >= config.durationMs) {
      finish()
      return
    }

    const ok = hitIds.includes(config.requireRegionId)
    const last = pressesRef.current.at(-1)
    let goodInterval = false
    let intervalMs: number | undefined
    if (last) {
      intervalMs = now - last.at
      goodInterval = evaluateInterval(intervalMs, config.goodIntervalMs)
    }
    const press: RhythmPressEvent = {
      at: now,
      ok,
      goodInterval,
      intervalMs,
      x: point.x,
      y: point.y,
    }
    pressesRef.current.push(press)
    lastAtRef.current = now
    const nextCount = pressesRef.current.length
    setCount(nextCount)
    setPulse({ x: point.x, y: point.y, ok: config.trainMode ? ok : true })

    const bpm = recentBpm(pressesRef.current)
    if (config.showRateFeedback && config.trainMode) {
      setRate(bpm != null ? Math.round(bpm) : null)
      setTone(toneForTrainFeedback(ok, bpm, config.targetBpm))
    } else {
      setRate(null)
      setTone('neutral')
    }

    onEvent?.({
      type: 'press',
      ok,
      at: now,
      intervalMs,
      goodInterval,
      count: nextCount,
      bpm,
    })

    if (
      config.targetPressCount != null &&
      nextCount >= config.targetPressCount
    ) {
      finish()
    }
  }

  return (
    <div
      className="compression-rhythm"
      data-tone={tone}
      data-paused={paused ? '1' : '0'}
    >
      <HotspotScene
        sceneAssetId={config.sceneAssetId}
        regions={config.regions}
        showHintRegion={showHintRegion}
        pulse={pulse}
        onTap={onTap}
      />
      <div className="compression-rhythm__meta" aria-live="polite">
        <span>{count}</span>
        {config.showRateFeedback && rate != null ? (
          <span className="compression-rhythm__rate">{rate}/хв</span>
        ) : null}
        {paused ? <span className="compression-rhythm__paused">пауза</span> : null}
      </div>
      <div className="compression-rhythm__bar" aria-hidden>
        <div style={{ width: `${progress}%` }} />
      </div>
      {footer}
    </div>
  )
}
