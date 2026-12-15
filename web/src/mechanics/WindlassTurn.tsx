import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { resolveAssetSrc } from '../assets/characterKit'
import type { WindlassTurnStep } from '../engine/types'
import { t } from '../content/i18n'

interface Props {
  step: WindlassTurnStep
  trainMode: boolean
  disabled?: boolean
  onComplete: (ok: boolean, progress: number) => void
}

/**
 * Rotate the windlass until bleeding in the virtual scene stops.
 * Progress is user-driven; no fixed clinical turn count.
 */
export function WindlassTurn({ step, trainMode, disabled, onComplete }: Props) {
  const frameRef = useRef<HTMLDivElement>(null)
  const lastAngle = useRef<number | null>(null)
  const accumulated = useRef(0)
  const [angle, setAngle] = useState(0)
  const [progress, setProgress] = useState(0)
  const [done, setDone] = useState(false)
  const need = step.stopProgress ?? 0.72

  function angleAt(clientX: number, clientY: number) {
    const frame = frameRef.current
    if (!frame) return 0
    const r = frame.getBoundingClientRect()
    const cx = r.left + r.width * 0.52
    const cy = r.top + r.height * 0.42
    return Math.atan2(clientY - cy, clientX - cx)
  }

  function onDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (disabled || done || !e.isPrimary) return
    e.preventDefault()
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
    lastAngle.current = angleAt(e.clientX, e.clientY)
  }

  function onMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (lastAngle.current == null || disabled || done) return
    const a = angleAt(e.clientX, e.clientY)
    let delta = a - lastAngle.current
    if (delta > Math.PI) delta -= Math.PI * 2
    if (delta < -Math.PI) delta += Math.PI * 2
    lastAngle.current = a
    accumulated.current += Math.abs(delta)
    const nextAngle = angle + delta * (180 / Math.PI)
    setAngle(nextAngle)
    // ~1.25 full turns of absolute rotation → progress 1 (trainer threshold only)
    const p = Math.min(1, accumulated.current / (Math.PI * 2 * 1.25))
    setProgress(p)
    if (p >= need) {
      setDone(true)
      setProgress(1)
      lastAngle.current = null
      window.setTimeout(() => onComplete(true, 1), 450)
    }
  }

  function onUp() {
    lastAngle.current = null
    if (!done && progress > 0.2 && progress < need && !trainMode) {
      onComplete(false, progress)
    }
  }

  const sceneId =
    done && step.successSceneAssetId ? step.successSceneAssetId : step.sceneAssetId
  const bleed = done ? 0.05 : Math.max(0.12, 0.95 - progress * 0.9)

  return (
    <div className="windlass-turn">
      <div
        className={['windlass-turn__frame', done ? 'is-done' : ''].filter(Boolean).join(' ')}
        ref={frameRef}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        role="button"
        tabIndex={0}
        aria-label={t(step.instructionKey)}
      >
        <img
          className="windlass-turn__img"
          src={resolveAssetSrc(sceneId)}
          alt=""
          draggable={false}
        />
        <div
          className="windlass-turn__rod"
          aria-hidden
          style={{ transform: `translate(-50%, -50%) rotate(${angle}deg)` }}
        />
        <div className="windlass-turn__bleed" style={{ opacity: bleed }} />
      </div>
      <div className="windlass-turn__status" role="status">
        {done
          ? t(step.doneHintKey ?? 'm05.windlass.done')
          : t(step.turningHintKey ?? 'm05.windlass.hint')}
      </div>
    </div>
  )
}
