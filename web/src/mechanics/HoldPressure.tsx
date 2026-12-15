import { useEffect, useRef, useState } from 'react'
import { resolveAssetSrc } from '../assets/characterKit'
import { clientPointToNormalized, pointInHotspot } from '../engine/geometry'
import type { HoldPressureStep } from '../engine/types'
import { t } from '../content/i18n'

interface Props {
  step: HoldPressureStep
  trainMode: boolean
  disabled?: boolean
  onComplete: (ok: boolean, heldMs: number) => void
}

/**
 * Direct pressure exercise: hold on the wound zone.
 * holdMs is a UI parameter only — never presented as a clinical standard.
 */
export function HoldPressure({ step, trainMode, disabled, onComplete }: Props) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [holding, setHolding] = useState(false)
  const [inZone, setInZone] = useState(false)
  const [progress, setProgress] = useState(0)
  const [releasedEarly, setReleasedEarly] = useState(false)
  const [missPulse, setMissPulse] = useState(false)
  const heldRef = useRef(0)
  const activeRef = useRef(false)
  const inZoneRef = useRef(false)
  const rafRef = useRef<number | null>(null)
  const lastTs = useRef(0)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  useEffect(() => {
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  function pointOk(clientX: number, clientY: number): boolean {
    const el = frameRef.current
    if (!el) return false
    const p = clientPointToNormalized(clientX, clientY, el)
    return step.regions
      .filter((r) => step.correctRegionIds.includes(r.id))
      .some((r) => pointInHotspot(p.x, p.y, r))
  }

  function tick(ts: number) {
    if (!activeRef.current) return
    if (lastTs.current === 0) lastTs.current = ts
    const dt = ts - lastTs.current
    lastTs.current = ts
    if (inZoneRef.current) {
      heldRef.current = Math.min(step.holdMs, heldRef.current + dt)
      setProgress(heldRef.current / step.holdMs)
      if (heldRef.current >= step.holdMs) {
        activeRef.current = false
        setHolding(false)
        onCompleteRef.current(true, heldRef.current)
        return
      }
    }
    rafRef.current = requestAnimationFrame(tick)
  }

  function startHold(clientX: number, clientY: number) {
    if (disabled || activeRef.current) return
    const ok = pointOk(clientX, clientY)
    inZoneRef.current = ok
    setInZone(ok)
    setReleasedEarly(false)
    if (!ok) {
      setMissPulse(true)
      window.setTimeout(() => setMissPulse(false), 400)
      if (!trainMode) {
        onCompleteRef.current(false, 0)
      }
      return
    }
    activeRef.current = true
    heldRef.current = 0
    lastTs.current = 0
    setHolding(true)
    setProgress(0)
    rafRef.current = requestAnimationFrame(tick)
  }

  function moveHold(clientX: number, clientY: number) {
    if (!activeRef.current) return
    const ok = pointOk(clientX, clientY)
    inZoneRef.current = ok
    setInZone(ok)
  }

  function endHold() {
    if (!activeRef.current) return
    activeRef.current = false
    setHolding(false)
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
    const held = heldRef.current
    if (held < step.holdMs) {
      setReleasedEarly(true)
      setProgress(0)
      heldRef.current = 0
      if (!trainMode) {
        onCompleteRef.current(false, held)
      }
    }
  }

  const showPressing = holding && inZone && step.pressingAssetId
  const bleedLevel = holding && inZone ? 1 - progress * 0.85 : releasedEarly ? 1 : 0.9

  return (
    <div className="hold-pressure">
      <div
        className={[
          'hold-pressure__frame',
          missPulse ? 'is-miss' : '',
          holding && inZone ? 'is-holding' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        ref={frameRef}
        onPointerDown={(e) => {
          if (!e.isPrimary) return
          e.currentTarget.setPointerCapture(e.pointerId)
          startHold(e.clientX, e.clientY)
        }}
        onPointerMove={(e) => moveHold(e.clientX, e.clientY)}
        onPointerUp={endHold}
        onPointerCancel={endHold}
        role="application"
        aria-label={t(step.instructionKey)}
      >
        <img
          className="hold-pressure__img"
          src={resolveAssetSrc(step.sceneAssetId)}
          alt=""
          draggable={false}
        />
        <div
          className="hold-pressure__bleed"
          style={{ opacity: bleedLevel }}
          aria-hidden
        />
        {showPressing ? (
          <img
            className="hold-pressure__hand"
            src={resolveAssetSrc(step.pressingAssetId!)}
            alt=""
            draggable={false}
          />
        ) : null}
        {trainMode ? (
          <div className="hold-pressure__hint-zone" aria-hidden>
            {step.regions
              .filter((r) => step.correctRegionIds.includes(r.id))
              .map((r) =>
                r.shape === 'ellipse' ? (
                  <span
                    key={r.id}
                    className="hold-pressure__zone"
                    style={{
                      left: `${(r.cx - r.rx) * 100}%`,
                      top: `${(r.cy - r.ry) * 100}%`,
                      width: `${r.rx * 200}%`,
                      height: `${r.ry * 200}%`,
                    }}
                  />
                ) : null,
              )}
          </div>
        ) : null}
      </div>

      <div className="hold-pressure__bar" role="status">
        <div className="timebar">
          <div style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
        <span>
          {holding && inZone
            ? t(step.holdHintKey ?? 'm04.pressure.holding')
            : releasedEarly
              ? t(step.releaseWarnKey ?? 'm04.pressure.released')
              : t('m04.pressure.statusIdle')}
        </span>
      </div>
    </div>
  )
}
