import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { resolveAssetSrc } from '../assets/characterKit'
import type { ThrustGestureStep } from '../engine/types'
import { t } from '../content/i18n'

interface Props {
  step: ThrustGestureStep
  trainMode: boolean
  onComplete: (ok: boolean, metrics: { count: number; cleared: boolean }) => void
}

/**
 * Abdominal thrusts on character photo: drag clasped hands inward and upward.
 * Direction overlays are programmatic layers — not baked into the photo.
 */
export function ThrustGesture({ step, trainMode, onComplete }: Props) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [count, setCount] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [hand, setHand] = useState<{ x: number; y: number } | null>(null)
  const [pulse, setPulse] = useState(false)
  const [done, setDone] = useState(false)
  const [cleared, setCleared] = useState(false)
  const [wrong, setWrong] = useState(false)
  const startRef = useRef<{ x: number; y: number } | null>(null)

  const rest = { x: 0.48, y: 0.62 }
  const sceneSrc = step.sceneAssetId
    ? resolveAssetSrc(step.sceneAssetId)
    : null
  const clearedSrc = step.clearedSceneAssetId
    ? resolveAssetSrc(step.clearedSceneAssetId)
    : null
  const showClearedVisual = done && cleared && clearedSrc

  function toNorm(clientX: number, clientY: number) {
    const el = frameRef.current
    if (!el) return rest
    const r = el.getBoundingClientRect()
    return {
      x: Math.min(1, Math.max(0, (clientX - r.left) / r.width)),
      y: Math.min(1, Math.max(0, (clientY - r.top) / r.height)),
    }
  }

  function finishSeries(next: number, isCleared: boolean) {
    setCleared(isCleared)
    setDone(true)
    setDragging(false)
    setHand(null)
    if (!step.awaitContinue) {
      window.setTimeout(
        () => onComplete(true, { count: next, cleared: isCleared }),
        400,
      )
    }
  }

  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || done) return
    e.preventDefault()
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
    const p = toNorm(e.clientX, e.clientY)
    const near =
      Math.abs(p.x - rest.x) < 0.24 && Math.abs(p.y - rest.y) < 0.22
    if (!near) {
      setWrong(true)
      window.setTimeout(() => setWrong(false), 400)
      if (!trainMode) onComplete(false, { count, cleared: false })
      return
    }
    startRef.current = p
    setDragging(true)
    setHand(p)
    setWrong(false)
  }

  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (!dragging || !startRef.current) return
    setHand(toNorm(e.clientX, e.clientY))
  }

  function onPointerUp(e: ReactPointerEvent<HTMLDivElement>) {
    if (!dragging || !startRef.current) return
    const end = toNorm(e.clientX, e.clientY)
    const dx = end.x - startRef.current.x
    const dy = startRef.current.y - end.y
    setDragging(false)
    setHand(null)
    startRef.current = null
    const ok = dy > 0.08 && dy > Math.abs(dx) * 0.6 && dy < 0.45
    if (!ok) {
      setWrong(true)
      window.setTimeout(() => setWrong(false), 450)
      if (!trainMode) onComplete(false, { count, cleared: false })
      return
    }
    const next = count + 1
    setCount(next)
    setPulse(true)
    window.setTimeout(() => setPulse(false), 250)
    const early =
      typeof step.clearAfterCount === 'number' && next >= step.clearAfterCount
    if (early) {
      finishSeries(next, true)
      return
    }
    if (next >= step.maxCount) {
      finishSeries(next, step.endState === 'cleared')
    }
  }

  const hx = (hand?.x ?? rest.x) * 100
  const hy = (hand?.y ?? rest.y) * 100

  return (
    <div className="thrust-gesture">
      <div
        className={[
          'thrust-gesture__frame',
          sceneSrc ? 'thrust-gesture__frame--photo' : '',
          wrong ? 'is-miss' : '',
          pulse ? 'is-pulse' : '',
          dragging ? 'is-dragging' : '',
          done ? 'is-done' : '',
          showClearedVisual ? 'is-cleared' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        ref={frameRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          setDragging(false)
          setHand(null)
          startRef.current = null
        }}
        role="application"
        aria-label={t(step.instructionKey)}
      >
        {showClearedVisual ? (
          <img
            className="thrust-gesture__photo thrust-gesture__photo--cleared"
            src={clearedSrc}
            alt=""
            draggable={false}
          />
        ) : sceneSrc ? (
          <img
            className="thrust-gesture__photo"
            src={sceneSrc}
            alt=""
            draggable={false}
          />
        ) : null}

        {!showClearedVisual ? (
          <svg
            className="thrust-gesture__overlay"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden
          >
            {trainMode && !done ? (
              <ellipse
                className="thrust-gesture__zone"
                cx={rest.x * 100}
                cy={rest.y * 100}
                rx="11"
                ry="8"
              />
            ) : null}
            <g className={pulse ? 'thrust-gesture__fist-group is-pulse' : 'thrust-gesture__fist-group'}>
              <circle
                className="thrust-gesture__fist"
                cx={hx}
                cy={hy}
                r="5.5"
              />
              <circle
                className="thrust-gesture__fist thrust-gesture__fist--outer"
                cx={hx + 3.5}
                cy={hy}
                r="5.5"
              />
            </g>
            {trainMode && !done && !dragging ? (
              <path
                className="thrust-gesture__arrow"
                d={`M${rest.x * 100} ${rest.y * 100 + 8} L${rest.x * 100} ${rest.y * 100 - 14} M${rest.x * 100 - 5} ${rest.y * 100 - 8} L${rest.x * 100} ${rest.y * 100 - 16} L${rest.x * 100 + 5} ${rest.y * 100 - 8}`}
                fill="none"
                strokeWidth="2"
                strokeLinecap="round"
              />
            ) : null}
          </svg>
        ) : (
          <span className="thrust-gesture__cleared-badge" aria-hidden>
            ✓
          </span>
        )}
      </div>

      {!done ? (
        <>
          <p className="thrust-gesture__counter" role="status">
            {t(step.counterLabelKey ?? 'm07.abd.counter')}: {count}/{step.maxCount}
          </p>
          <p className="thrust-gesture__cue" role="status">
            {t(
              trainMode
                ? (step.trainCueKey ?? 'm07.abd.trainCue')
                : (step.controlHintKey ?? 'm07.abd.control'),
            )}
          </p>
        </>
      ) : (
        <div className="op-result" role="status">
          <p className="op-result__text">
            {t(
              cleared
                ? (step.clearedResultKey ?? 'm07.abd.cleared')
                : (step.obstructedResultKey ?? 'm07.abd.obstructed'),
            )}
          </p>
          {step.awaitContinue ? (
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => onComplete(true, { count, cleared })}
            >
              {t('action.next')}
            </button>
          ) : null}
        </div>
      )}
    </div>
  )
}
