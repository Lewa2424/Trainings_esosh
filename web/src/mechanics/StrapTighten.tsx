import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { StrapTightenStep } from '../engine/types'
import { t } from '../content/i18n'
import { TQ_BAND, TourniquetLimbStage } from './TourniquetLimbStage'
import { resolveAssetSrc } from '../assets/characterKit'

interface Props {
  step: StrapTightenStep
  trainMode: boolean
  disabled?: boolean
  onComplete: (ok: boolean) => void
}

/** Pull the free strap end near the buckle until the band seats. */
export function StrapTighten({ step, trainMode, disabled, onComplete }: Props) {
  const frameRef = useRef<HTMLDivElement>(null)
  const start = useRef<{ x: number; y: number } | null>(null)
  const [progress, setProgress] = useState(0)
  const [done, setDone] = useState(false)
  const threshold = step.pullThreshold ?? 0.22
  const useLimb = step.useLimbStage !== false
  const awaitContinue = Boolean(step.awaitContinue ?? useLimb)

  function onDown(e: ReactPointerEvent<HTMLElement>) {
    if (disabled || done || !e.isPrimary) return
    e.preventDefault()
    const frame = frameRef.current
    if (!frame) return
    const r = frame.getBoundingClientRect()
    const p = {
      x: (e.clientX - r.left) / r.width,
      y: (e.clientY - r.top) / r.height,
    }
    // Hit free-end / buckle region (left of band)
    const nearBuckle =
      p.x >= TQ_BAND.x0 - 0.28 &&
      p.x <= TQ_BAND.x0 + 0.08 &&
      p.y >= TQ_BAND.cy - 0.08 &&
      p.y <= TQ_BAND.cy + 0.1
    if (!nearBuckle && useLimb) return
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
    start.current = { x: e.clientX, y: e.clientY }
  }

  function onMove(e: ReactPointerEvent<HTMLElement>) {
    if (!start.current || disabled || done) return
    const frame = frameRef.current
    if (!frame) return
    const r = frame.getBoundingClientRect()
    // Prefer leftward pull (free end direction)
    const dx = Math.max(0, start.current.x - e.clientX)
    const dy = Math.abs(e.clientY - start.current.y)
    const dist = Math.hypot(dx, dy * 0.35)
    const p = Math.min(1, dist / (r.width * threshold))
    setProgress(p)
    if (p >= 1) {
      setDone(true)
      start.current = null
      if (!awaitContinue) {
        window.setTimeout(() => onComplete(true), 400)
      }
    }
  }

  function onUp() {
    start.current = null
    if (!done && progress > 0.15 && progress < 1 && !trainMode) {
      onComplete(false)
    }
  }

  const phase = done ? 'tight' : 'placed'

  return (
    <div className="strap-tighten">
      {useLimb ? (
        <TourniquetLimbStage
          phase={phase}
          progress={progress}
          trainMode={trainMode}
          frameRef={frameRef}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          ariaLabel={t(step.instructionKey)}
        >
          {!done && trainMode ? (
            <div
              className="tq-limb__pull-cue"
              style={{
                left: `${Math.max(0.02, TQ_BAND.x0 - 0.16) * 100}%`,
                top: `${TQ_BAND.cy * 100}%`,
              }}
              aria-hidden
            >
              <span className="tq-limb__pull-arrow">←</span>
              <span className="tq-limb__pull-label">{t('m05.strap.direction')}</span>
            </div>
          ) : null}
          {!done ? (
            <button
              type="button"
              className="tq-limb__free-hit"
              style={{
                left: `${Math.max(0.01, TQ_BAND.x0 - 0.2) * 100}%`,
                top: `${(TQ_BAND.cy - 0.06) * 100}%`,
                width: '22%',
                height: '14%',
              }}
              aria-label={t(step.pullHintKey ?? 'm05.strap.pull')}
              disabled={disabled}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
            />
          ) : null}
        </TourniquetLimbStage>
      ) : (
        <div
          className={['strap-tighten__frame', done ? 'is-done' : ''].filter(Boolean).join(' ')}
          ref={frameRef}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          role="button"
          tabIndex={0}
          aria-label={t(step.instructionKey)}
        >
          <img
            className="strap-tighten__img"
            src={resolveAssetSrc(done && step.successSceneAssetId ? step.successSceneAssetId : step.sceneAssetId)}
            alt=""
            draggable={false}
          />
        </div>
      )}

      <div className="strap-tighten__bar" role="status">
        <div className="strap-tighten__fill" style={{ width: `${Math.round(progress * 100)}%` }} />
        <span>
          {done ? t('m05.strap.done') : t(step.pullHintKey ?? 'm05.strap.hint')}
        </span>
      </div>

      {done && awaitContinue ? (
        <div className="op-result">
          <p className="op-result__text">{t('m05.strap.result')}</p>
          <button type="button" className="btn btn--primary" onClick={() => onComplete(true)}>
            {t('action.next')}
          </button>
        </div>
      ) : null}
    </div>
  )
}
