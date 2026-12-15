import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { resolveAssetSrc } from '../assets/characterKit'
import type { StrapTightenStep } from '../engine/types'
import { t } from '../content/i18n'

interface Props {
  step: StrapTightenStep
  trainMode: boolean
  disabled?: boolean
  onComplete: (ok: boolean) => void
}

/** Drag the free strap end until the band seats (trainer imitation). */
export function StrapTighten({ step, trainMode, disabled, onComplete }: Props) {
  const frameRef = useRef<HTMLDivElement>(null)
  const start = useRef<{ x: number; y: number } | null>(null)
  const [progress, setProgress] = useState(0)
  const [done, setDone] = useState(false)
  const threshold = step.pullThreshold ?? 0.28

  function onDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (disabled || done || !e.isPrimary) return
    e.preventDefault()
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
    start.current = { x: e.clientX, y: e.clientY }
  }

  function onMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (!start.current || disabled || done) return
    const frame = frameRef.current
    if (!frame) return
    const r = frame.getBoundingClientRect()
    const diag = Math.hypot(r.width, r.height) || 1
    const dist = Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y)
    const p = Math.min(1, dist / (diag * threshold))
    setProgress(p)
    if (p >= 1) {
      setDone(true)
      start.current = null
      window.setTimeout(() => onComplete(true), 500)
    }
  }

  function onUp() {
    start.current = null
    if (!done && progress > 0.15 && progress < 1 && !trainMode) {
      onComplete(false)
    }
  }

  const sceneId = done ? step.successSceneAssetId : step.sceneAssetId

  return (
    <div className="strap-tighten">
      <div
        className={['strap-tighten__frame', done ? 'is-done' : ''].filter(Boolean).join(' ')}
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
          className="strap-tighten__img"
          src={resolveAssetSrc(sceneId)}
          alt=""
          draggable={false}
        />
        {!done ? (
          <div className="strap-tighten__handle" aria-hidden style={{ left: `${12 + progress * 40}%` }}>
            <span className="strap-tighten__grip" />
          </div>
        ) : null}
        <div className="strap-tighten__bleed" style={{ opacity: Math.max(0.25, 0.9 - progress * 0.35) }} />
      </div>
      <div className="strap-tighten__bar" role="status">
        <div className="strap-tighten__fill" style={{ width: `${Math.round(progress * 100)}%` }} />
        <span>
          {done
            ? t('m05.strap.done')
            : t(step.pullHintKey ?? 'm05.strap.hint')}
        </span>
      </div>
    </div>
  )
}
