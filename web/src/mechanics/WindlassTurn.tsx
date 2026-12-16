import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { WindlassTurnStep } from '../engine/types'
import { t } from '../content/i18n'
import { TQ_BAND, TourniquetLimbStage } from './TourniquetLimbStage'
import { resolveAssetSrc } from '../assets/characterKit'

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
  const [angle, setAngle] = useState(-8)
  const [progress, setProgress] = useState(0)
  const [done, setDone] = useState(false)
  const need = step.stopProgress ?? 0.55
  const useLimb = step.useLimbStage !== false
  const awaitContinue = Boolean(step.awaitContinue ?? useLimb)

  function angleAt(clientX: number, clientY: number) {
    const frame = frameRef.current
    if (!frame) return 0
    const r = frame.getBoundingClientRect()
    const cx = r.left + r.width * TQ_BAND.wlCx
    const cy = r.top + r.height * TQ_BAND.cy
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
    setAngle((prev) => prev + delta * (180 / Math.PI))
    // ~1 full turn is enough for the educational stop threshold.
    const p = Math.min(1, accumulated.current / (Math.PI * 2 * 0.95))
    setProgress(p)
    if (p >= need) {
      setDone(true)
      setProgress(1)
      lastAngle.current = null
      if (!awaitContinue) {
        window.setTimeout(() => onComplete(true, 1), 400)
      }
    }
  }

  function onUp() {
    lastAngle.current = null
    if (!done && progress > 0.2 && progress < need && !trainMode) {
      onComplete(false, progress)
    }
  }

  return (
    <div className="windlass-turn">
      {useLimb ? (
        <TourniquetLimbStage
          /* Keep full windlass visible after stop — do not jump to clipped «secured». */
          phase="turning"
          progress={progress}
          windlassAngleDeg={angle}
          trainMode={trainMode}
          trainHighlight={trainMode && !done ? 'twist' : undefined}
          frameRef={frameRef}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          ariaLabel={t(step.instructionKey)}
        />
      ) : (
        <div
          className={['windlass-turn__frame', done ? 'is-done' : ''].filter(Boolean).join(' ')}
          ref={frameRef}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          role="button"
          tabIndex={0}
          aria-label={t(step.instructionKey)}
        >
          <img
            className="windlass-turn__img"
            src={resolveAssetSrc(
              done && step.successSceneAssetId
                ? step.successSceneAssetId
                : step.sceneAssetId,
            )}
            alt=""
            draggable={false}
          />
        </div>
      )}

      <div className="windlass-turn__status" role="status">
        {done
          ? t(step.doneHintKey ?? 'm05.windlass.done')
          : t(step.turningHintKey ?? 'm05.windlass.hint')}
      </div>

      {done && awaitContinue ? (
        <div className="op-result">
          <p className="op-result__text">{t('m05.windlass.result')}</p>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => onComplete(true, 1)}
          >
            {t('action.next')}
          </button>
        </div>
      ) : null}
    </div>
  )
}
