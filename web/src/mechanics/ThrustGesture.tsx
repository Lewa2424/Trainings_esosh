import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { resolveAssetSrc } from '../assets/characterKit'
import type { ThrustGestureStep } from '../engine/types'
import { t } from '../content/i18n'

interface Props {
  step: ThrustGestureStep
  trainMode: boolean
  onComplete: (ok: boolean, metrics: { count: number; cleared: boolean }) => void
}

/** Zone diameter is 28% of frame width (CSS); radius as width fraction. */
const ZONE_RADIUS_X = 0.14
const FIST_CORE_PX = 14
const FIST_HALO_PX = 22

/**
 * Abdominal thrusts: drag clasped hands up across a visible threshold arc.
 * Crossing the top of the zone circle counts a thrust — no mouse release required.
 * Pull back below the arc to re-arm the next thrust (continuous pumping).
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
  /** Red threshold until crossed; green flash on successful hit. */
  const [boundaryState, setBoundaryState] = useState<'idle' | 'hit'>('idle')
  const countRef = useRef(0)
  const armedRef = useRef(true)
  const prevYRef = useRef<number | null>(null)
  const doneRef = useRef(false)

  const rest = { x: 0.48, y: 0.62 }
  const dragBounds = {
    minX: rest.x - 0.1,
    maxX: rest.x + 0.12,
    minY: rest.y - 0.28,
    maxY: rest.y + 0.06,
  }
  const sceneSrc = step.sceneAssetId
    ? resolveAssetSrc(step.sceneAssetId)
    : null
  const clearedSrc = step.clearedSceneAssetId
    ? resolveAssetSrc(step.clearedSceneAssetId)
    : null
  const showClearedVisual = done && cleared && clearedSrc

  function frameSize() {
    const el = frameRef.current
    if (!el) return { w: 320, h: 400 }
    const r = el.getBoundingClientRect()
    return { w: r.width, h: r.height }
  }

  /** Round zone radii in normalized coords (circle is sized by width %). */
  function zoneRadiusNorm() {
    const { w, h } = frameSize()
    return { xNorm: ZONE_RADIUS_X, yNorm: (ZONE_RADIUS_X * w) / h }
  }

  function toNorm(clientX: number, clientY: number) {
    const el = frameRef.current
    if (!el) return rest
    const r = el.getBoundingClientRect()
    return {
      x: Math.min(1, Math.max(0, (clientX - r.left) / r.width)),
      y: Math.min(1, Math.max(0, (clientY - r.top) / r.height)),
    }
  }

  function clampToDragBounds(p: { x: number; y: number }) {
    return {
      x: Math.min(dragBounds.maxX, Math.max(dragBounds.minX, p.x)),
      y: Math.min(dragBounds.maxY, Math.max(dragBounds.minY, p.y)),
    }
  }

  function finishSeries(next: number, isCleared: boolean) {
    doneRef.current = true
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

  function registerThrust() {
    if (doneRef.current) return
    const next = countRef.current + 1
    countRef.current = next
    setCount(next)
    setPulse(true)
    setBoundaryState('hit')
    window.setTimeout(() => setPulse(false), 280)
    window.setTimeout(() => {
      if (!doneRef.current) setBoundaryState('idle')
    }, 420)
    armedRef.current = false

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

  function checkCrossing(p: { x: number; y: number }) {
    const { yNorm } = zoneRadiusNorm()
    const thresholdY = rest.y - yNorm
    const prevY = prevYRef.current
    prevYRef.current = p.y

    // Re-arm only after a clear return below the arc (avoids double-count on one stroke).
    if (!armedRef.current) {
      if (p.y > thresholdY + 0.035) armedRef.current = true
      return
    }

    if (prevY === null) return

    // Count when fist center crosses the top arc upward.
    if (prevY > thresholdY && p.y <= thresholdY) {
      registerThrust()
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
    const { xNorm, yNorm } = zoneRadiusNorm()
    const near =
      Math.abs(p.x - rest.x) < xNorm * 1.35 &&
      Math.abs(p.y - rest.y) < yNorm * 1.35
    if (!near) {
      setWrong(true)
      window.setTimeout(() => setWrong(false), 400)
      if (!trainMode) onComplete(false, { count: countRef.current, cleared: false })
      return
    }
    const clamped = clampToDragBounds(p)
    armedRef.current = clamped.y > rest.y - yNorm + 0.012
    prevYRef.current = clamped.y
    setDragging(true)
    setHand(clamped)
    setWrong(false)
    setBoundaryState('idle')
  }

  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (!dragging || doneRef.current) return
    const clamped = clampToDragBounds(toNorm(e.clientX, e.clientY))
    setHand(clamped)
    checkCrossing(clamped)
  }

  function onPointerUp() {
    if (!dragging) return
    setDragging(false)
    setHand(null)
    prevYRef.current = null
    // Continuous thrusts are counted on boundary cross — release alone is not an attempt.
    // In control mode, releasing with zero thrusts after grabbing is a miss.
    if (!trainMode && !doneRef.current && countRef.current === 0) {
      setWrong(true)
      window.setTimeout(() => setWrong(false), 450)
      onComplete(false, { count: 0, cleared: false })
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
          prevYRef.current = null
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
          <div className="thrust-gesture__overlay" aria-hidden>
            {/* Dashed zone around clasped hands */}
            {!done ? (
              <span
                className="thrust-gesture__zone"
                style={{ left: `${rest.x * 100}%`, top: `${rest.y * 100}%` }}
              />
            ) : null}

            {/* Top arc = success threshold (red → green on hit) */}
            {!done ? (
              <svg
                className={[
                  'thrust-gesture__threshold',
                  boundaryState === 'hit' ? 'is-hit' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={{ left: `${rest.x * 100}%`, top: `${rest.y * 100}%` }}
                viewBox="0 0 100 100"
              >
                <path
                  className="thrust-gesture__threshold-arc"
                  d="M 22 18 A 44 44 0 0 1 78 18"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
            ) : null}

            {trainMode && !done && !dragging ? (
              <svg
                className="thrust-gesture__arrow"
                style={{
                  left: `${rest.x * 100}%`,
                  top: `${(rest.y - ZONE_RADIUS_X * 0.85) * 100}%`,
                }}
                viewBox="0 0 28 36"
                width="26"
                height="34"
              >
                <path
                  className="thrust-gesture__arrow-halo"
                  d="M14 32 V10 M7 17 L14 8 L21 17"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  className="thrust-gesture__arrow-line"
                  d="M14 32 V10 M7 17 L14 8 L21 17"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : null}

            {/* Concentric fist handle (restored) */}
            {!done ? (
              <span
                className={
                  pulse
                    ? 'thrust-gesture__fist-stack is-pulse'
                    : 'thrust-gesture__fist-stack'
                }
                style={{ left: `${hx}%`, top: `${hy}%` }}
              >
                <span
                  className="thrust-gesture__fist thrust-gesture__fist--halo"
                  style={{ width: FIST_HALO_PX, height: FIST_HALO_PX }}
                />
                <span
                  className="thrust-gesture__fist"
                  style={{ width: FIST_CORE_PX, height: FIST_CORE_PX }}
                />
              </span>
            ) : null}
          </div>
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
