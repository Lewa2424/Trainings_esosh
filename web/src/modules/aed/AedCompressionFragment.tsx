import { useEffect, useRef, useState } from 'react'
import { summarizeRhythm } from '../../engine/scoring'
import type { AssessmentEvent } from '../../engine/types'
import { HotspotScene } from '../../mechanics/HotspotScene'
import { t } from '../../content/i18n'
import { AED_CPR_FRAGMENT } from './aedTypes'

interface Props {
  trainMode: boolean
  onComplete: (ok: boolean, meta: Record<string, number | string | boolean>) => void
}

/**
 * Short M08-compatible compression resume after AED command.
 * Local adapter until shared CPR fragment is extracted by coordinator.
 * Does not claim a full 2-minute clinical cycle.
 */
export function AedCompressionFragment({ trainMode, onComplete }: Props) {
  const cfg = AED_CPR_FRAGMENT
  const [rate, setRate] = useState<number | null>(null)
  const [count, setCount] = useState(0)
  const [progress, setProgress] = useState(0)
  const [tone, setTone] = useState<'neutral' | 'good' | 'warn' | 'bad'>('neutral')
  const [pulse, setPulse] = useState<{ x: number; y: number; ok: boolean } | null>(
    null,
  )
  const events = useRef<AssessmentEvent[]>([])
  const state = useRef<'ready' | 'run' | 'done'>('ready')
  const started = useRef(0)
  const timer = useRef<number | null>(null)
  const doneRef = useRef(false)

  useEffect(() => {
    return () => {
      if (timer.current != null) window.clearInterval(timer.current)
    }
  }, [])

  function finish() {
    if (doneRef.current) return
    doneRef.current = true
    state.current = 'done'
    if (timer.current != null) {
      window.clearInterval(timer.current)
      timer.current = null
    }
    setProgress(100)
    const summary = summarizeRhythm(events.current)
    setRate(Math.round(summary.avgBpm))
    const passed =
      summary.presses >= cfg.minPresses &&
      summary.accuracy >= cfg.minAccuracy &&
      summary.rhythmRatio >= cfg.minRhythmRatio &&
      summary.avgBpm >= cfg.targetBpm[0] &&
      summary.avgBpm <= cfg.targetBpm[1]
    // Resume itself is educational continuity — fail soft in train, score in exam
    onComplete(trainMode ? true : passed, {
      presses: summary.presses,
      accuracy: Number(summary.accuracy.toFixed(3)),
      rhythmRatio: Number(summary.rhythmRatio.toFixed(3)),
      avgBpm: Math.round(summary.avgBpm),
      educationalFragment: true,
      notFullCprCycle: true,
    })
  }

  function onTap(point: { x: number; y: number }, hitIds: string[]) {
    if (state.current === 'done') return
    const now = performance.now()
    if (state.current === 'ready') {
      state.current = 'run'
      started.current = now
      timer.current = window.setInterval(() => {
        const elapsed = performance.now() - started.current
        setProgress(Math.min(100, (elapsed / cfg.durationMs) * 100))
        if (elapsed >= cfg.durationMs) finish()
      }, 50)
    }
    if (now - started.current >= cfg.durationMs) {
      finish()
      return
    }
    const ok = hitIds.includes(cfg.requireRegionId)
    const last = events.current.at(-1)
    let goodInterval = false
    if (last) {
      const delta = now - last.at
      goodInterval =
        delta >= cfg.goodIntervalMs[0] && delta <= cfg.goodIntervalMs[1]
    }
    events.current.push({
      stepId: 'cpr-resume',
      type: 'rhythm-tap',
      ok,
      at: now,
      meta: { goodInterval, x: point.x, y: point.y },
    })
    setCount(events.current.length)
    setPulse({ x: point.x, y: point.y, ok: trainMode ? ok : true })
    if (trainMode) {
      const recent = events.current.slice(-6)
      if (recent.length > 1) {
        const bpm =
          (60000 * (recent.length - 1)) /
          (recent[recent.length - 1].at - recent[0].at)
        setRate(Math.round(bpm))
        if (!ok) setTone('bad')
        else if (bpm < cfg.targetBpm[0] || bpm > cfg.targetBpm[1]) setTone('warn')
        else setTone('good')
      }
    }
  }

  return (
    <div className="aed-cpr">
      <p className="aed-cpr__banner" role="status">
        {t('m10.cpr.banner')}
      </p>
      <HotspotScene
        sceneAssetId={cfg.sceneAssetId}
        regions={cfg.regions}
        showHintRegion={trainMode}
        pulse={pulse}
        onTap={onTap}
      />
      <div className="aed-cpr__metrics">
        <span>
          {t('metric.count')}: <strong>{count}</strong>
        </span>
        {trainMode && rate != null ? (
          <span className={`aed-cpr__rate aed-cpr__rate--${tone}`}>
            {t('metric.rate')}: <strong>{rate}</strong>
          </span>
        ) : null}
      </div>
      <div className="timebar" aria-hidden>
        <div style={{ width: `${progress}%` }} />
      </div>
      <p className="aed-cpr__note">{t('m10.cpr.note')}</p>
    </div>
  )
}
