import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { clientPointToNormalized, pointInHotspot } from '../engine/geometry'
import type { SeriesTapStep } from '../engine/types'
import { t } from '../content/i18n'

interface Props {
  step: SeriesTapStep
  trainMode: boolean
  onComplete: (ok: boolean, metrics: { count: number; cleared: boolean }) => void
}

/** Back-blow series on an educational scapular schematic. */
export function SeriesTap({ step, trainMode, onComplete }: Props) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [count, setCount] = useState(0)
  const [pulse, setPulse] = useState(false)
  const [miss, setMiss] = useState(false)
  const [done, setDone] = useState(false)
  const [cleared, setCleared] = useState(false)

  const showTarget = trainMode && !done

  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || done) return
    const el = frameRef.current
    if (!el) return
    e.preventDefault()
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
    const p = clientPointToNormalized(e.clientX, e.clientY, el)
    const ok = step.regions
      .filter((r) => step.correctRegionIds.includes(r.id))
      .some((r) => pointInHotspot(p.x, p.y, r))
    if (!ok) {
      setMiss(true)
      window.setTimeout(() => setMiss(false), 350)
      if (!trainMode) {
        onComplete(false, { count, cleared: false })
      }
      return
    }
    const next = count + 1
    setCount(next)
    setPulse(true)
    window.setTimeout(() => setPulse(false), 220)

    const early =
      typeof step.clearAfterCount === 'number' && next >= step.clearAfterCount
    if (early) {
      setCleared(true)
      setDone(true)
      if (!step.awaitContinue) {
        window.setTimeout(
          () => onComplete(true, { count: next, cleared: true }),
          400,
        )
      }
      return
    }
    if (next >= step.maxCount) {
      const isCleared = step.endState === 'cleared'
      setCleared(isCleared)
      setDone(true)
      if (!step.awaitContinue) {
        window.setTimeout(
          () => onComplete(true, { count: next, cleared: isCleared }),
          400,
        )
      }
    }
  }

  const target = step.regions.find((r) => step.correctRegionIds.includes(r.id))
  const targetStyle =
    target && target.shape === 'ellipse'
      ? {
          left: `${(target.cx - target.rx) * 100}%`,
          top: `${(target.cy - target.ry) * 100}%`,
          width: `${target.rx * 200}%`,
          height: `${target.ry * 200}%`,
        }
      : undefined

  return (
    <div className="series-tap">
      <div
        className={[
          'series-tap__frame',
          miss ? 'is-miss' : '',
          pulse ? 'is-pulse' : '',
          done ? 'is-done' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        ref={frameRef}
        onPointerDown={onPointerDown}
        role="application"
        aria-label={t(step.instructionKey)}
      >
        <svg
          className="series-tap__svg"
          viewBox="0 0 100 120"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden
        >
          {/* Back torso */}
          <ellipse className="series-tap__torso" cx="50" cy="62" rx="28" ry="40" />
          <circle className="series-tap__head" cx="50" cy="18" r="12" />
          <ellipse className="series-tap__scapula" cx="38" cy="48" rx="9" ry="12" />
          <ellipse className="series-tap__scapula" cx="62" cy="48" rx="9" ry="12" />
          <path
            className="series-tap__spine"
            d="M50 30 V88"
            fill="none"
            strokeWidth="1.5"
          />
          {pulse ? (
            <circle className="series-tap__impact" cx="50" cy="52" r="10" />
          ) : null}
          {done && cleared ? (
            <path
              className="series-tap__cleared"
              d="M72 28 L78 34 L90 18"
              fill="none"
              strokeWidth="3"
            />
          ) : null}
        </svg>
        {showTarget && targetStyle ? (
          <span className="series-tap__target" style={targetStyle} aria-hidden />
        ) : null}
      </div>

      {!done ? (
        <p className="series-tap__counter" role="status">
          {t(step.counterLabelKey ?? 'm07.blows.counter')}: {count}/{step.maxCount}
        </p>
      ) : (
        <div className="op-result" role="status">
          <p className="op-result__text">
            {t(
              cleared
                ? (step.clearedResultKey ?? step.successResultKey ?? 'm07.blows.cleared')
                : (step.obstructedResultKey ??
                    step.successResultKey ??
                    'm07.blows.obstructed'),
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
