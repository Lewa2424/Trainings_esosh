import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { ThrustGestureStep } from '../engine/types'
import { t } from '../content/i18n'

interface Props {
  step: ThrustGestureStep
  trainMode: boolean
  onComplete: (ok: boolean, metrics: { count: number; cleared: boolean }) => void
}

/**
 * Schematic abdominal thrusts: drag fist inward and upward.
 * Does not measure real force — only direction/completion of the gesture.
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

  const rest = { x: 0.5, y: 0.58 }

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
    // Must start near the clasped hands (abdomen center)
    const near =
      Math.abs(p.x - rest.x) < 0.22 && Math.abs(p.y - rest.y) < 0.2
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
    const dy = startRef.current.y - end.y // up is positive
    setDragging(false)
    setHand(null)
    startRef.current = null
    // Inward (toward midline roughly stable x) and upward: dy dominant, slight inward OK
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

  return (
    <div className="thrust-gesture">
      <div
        className={[
          'thrust-gesture__frame',
          wrong ? 'is-miss' : '',
          pulse ? 'is-pulse' : '',
          dragging ? 'is-dragging' : '',
          done ? 'is-done' : '',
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
        <svg
          className="thrust-gesture__svg"
          viewBox="0 0 100 120"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden
        >
          <ellipse className="thrust-gesture__torso" cx="50" cy="58" rx="24" ry="38" />
          <circle className="thrust-gesture__head" cx="50" cy="18" r="12" />
          {/* Ribs cue */}
          <path
            className="thrust-gesture__ribs"
            d="M32 42 Q50 36 68 42"
            fill="none"
            strokeWidth="1.2"
          />
          <text className="thrust-gesture__navel" x="50" y="78" textAnchor="middle">
            ·
          </text>
          {/* Correct zone marker (train) */}
          {trainMode && !done ? (
            <ellipse
              className="thrust-gesture__zone"
              cx="50"
              cy="62"
              rx="12"
              ry="9"
            />
          ) : null}
          {/* Rescuer arms schematic */}
          <path
            className="thrust-gesture__arm"
            d="M18 70 Q35 62 44 64"
            fill="none"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            className="thrust-gesture__arm"
            d="M82 70 Q65 62 56 64"
            fill="none"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle
            className="thrust-gesture__fist"
            cx={(hand?.x ?? rest.x) * 100}
            cy={(hand?.y ?? rest.y) * 100}
            r="7"
          />
          {trainMode && !done ? (
            <path
              className="thrust-gesture__arrow"
              d="M50 68 L50 48 M44 54 L50 46 L56 54"
              fill="none"
              strokeWidth="2"
              strokeLinecap="round"
            />
          ) : null}
        </svg>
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