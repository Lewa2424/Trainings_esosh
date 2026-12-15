import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { resolveAssetSrc } from '../assets/characterKit'
import { clientPointToNormalized, pointInHotspot } from '../engine/geometry'
import type { WoundPackStep } from '../engine/types'
import { t } from '../content/i18n'
import { WoundCavityStage } from './WoundCavityStage'

interface Props {
  step: WoundPackStep
  trainMode: boolean
  disabled?: boolean
  onComplete: (ok: boolean, fillLevel: number) => void
}

const TAP_SLOP_PX = 24

/** Sequential cavity packing via drag or tap-to-place. */
export function WoundPack({ step, trainMode, disabled, onComplete }: Props) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [fill, setFill] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [armed, setArmed] = useState(false)
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  const [wrong, setWrong] = useState(false)
  const [done, setDone] = useState(false)
  const dragOrigin = useRef<{ x: number; y: number } | null>(null)
  const hasMovedRef = useRef(false)
  const need = step.fillCount

  const targetStyle =
    step.target.shape === 'ellipse'
      ? {
          left: `${(step.target.cx - step.target.rx) * 100}%`,
          top: `${(step.target.cy - step.target.ry) * 100}%`,
          width: `${step.target.rx * 200}%`,
          height: `${step.target.ry * 200}%`,
        }
      : {
          left: `${step.target.x * 100}%`,
          top: `${step.target.y * 100}%`,
          width: `${step.target.w * 100}%`,
          height: `${step.target.h * 100}%`,
        }

  function tryPlace(clientX: number, clientY: number) {
    const frame = frameRef.current
    if (!frame || done) return
    const p = clientPointToNormalized(clientX, clientY, frame)
    const ok = pointInHotspot(p.x, p.y, step.target)
    if (!ok) {
      setWrong(true)
      setArmed(false)
      setPos(null)
      if (!trainMode || !step.allowRetryInTrain) {
        onComplete(false, fill)
      }
      return
    }
    setWrong(false)
    setArmed(false)
    setPos(null)
    const next = fill + 1
    setFill(next)
    if (next >= need) {
      setDone(true)
      if (!step.awaitContinue) {
        window.setTimeout(() => onComplete(true, next), 500)
      }
    }
  }

  function onItemPointerDown(e: ReactPointerEvent<HTMLButtonElement>) {
    if (disabled || done) return
    e.preventDefault()
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
    dragOrigin.current = { x: e.clientX, y: e.clientY }
    hasMovedRef.current = false
    setDragging(true)
    setWrong(false)
    const frame = frameRef.current
    if (frame) setPos(clientPointToNormalized(e.clientX, e.clientY, frame))
  }

  function onItemPointerMove(e: ReactPointerEvent<HTMLButtonElement>) {
    if (!dragging || !frameRef.current || !dragOrigin.current) return
    const dx = e.clientX - dragOrigin.current.x
    const dy = e.clientY - dragOrigin.current.y
    if (dx * dx + dy * dy > TAP_SLOP_PX * TAP_SLOP_PX) {
      hasMovedRef.current = true
      setArmed(false)
    }
    setPos(clientPointToNormalized(e.clientX, e.clientY, frameRef.current))
  }

  function onItemPointerUp(e: ReactPointerEvent<HTMLButtonElement>) {
    if (!dragging) return
    setDragging(false)
    const frame = frameRef.current
    const overFrame = Boolean(
      frame &&
        (() => {
          const r = frame.getBoundingClientRect()
          return (
            e.clientX >= r.left &&
            e.clientX <= r.right &&
            e.clientY >= r.top &&
            e.clientY <= r.bottom
          )
        })(),
    )
    if (!hasMovedRef.current || !overFrame) {
      setArmed(true)
      setPos(null)
      return
    }
    tryPlace(e.clientX, e.clientY)
  }

  function onFramePointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (disabled || done || !armed || !e.isPrimary) return
    e.preventDefault()
    tryPlace(e.clientX, e.clientY)
  }

  return (
    <div className="wound-pack">
      <WoundCavityStage
        fillLevel={fill}
        fillCount={need}
        packingMaterial={step.packingMaterial ?? 'gauze'}
        bleedOutcome={fill >= need ? 'stopped' : 'active'}
        showBleed={fill < need}
        showTarget={trainMode && !done}
        targetStyle={targetStyle}
        baseSceneAssetId={step.baseSceneAssetId}
        frameRef={frameRef}
        onPointerDown={onFramePointerDown}
        ariaLabel={t(step.instructionKey)}
        className={[armed ? 'is-armed' : '', trainMode && !done ? 'has-target-hint' : '']
          .filter(Boolean)
          .join(' ')}
      >
        {dragging && pos ? (
          <img
            className="wound-pack__ghost"
            src={resolveAssetSrc(step.itemAssetId)}
            alt=""
            draggable={false}
            style={{ left: `${pos.x * 100}%`, top: `${pos.y * 100}%` }}
          />
        ) : null}
      </WoundCavityStage>

      {!done ? (
        <div className="wound-pack__tray">
          <p className="wound-pack__tray-label">{t(step.itemLabelKey)}</p>
          <p className="wound-pack__progress" role="status">
            {`${t('m06.pack.progressPrefix')} ${fill}/${need}`}
          </p>
          <button
            type="button"
            className={[
              'wound-pack__item',
              'equip-kit__thumb',
              wrong ? 'is-wrong' : '',
              armed ? 'is-armed' : '',
              dragging ? 'is-dragging' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            disabled={disabled}
            aria-pressed={armed}
            aria-label={t(step.itemLabelKey)}
            onPointerDown={onItemPointerDown}
            onPointerMove={onItemPointerMove}
            onPointerUp={onItemPointerUp}
            onPointerCancel={() => {
              setDragging(false)
              setPos(null)
            }}
            onClick={() => {
              if (disabled || done) return
              if (!hasMovedRef.current) {
                setArmed(true)
                setWrong(false)
              }
            }}
          >
            <img src={resolveAssetSrc(step.itemAssetId)} alt="" draggable={false} />
          </button>
          <p className="wound-pack__cue" role="status">
            {armed
              ? t('m04.dressing.armed')
              : t(
                  trainMode
                    ? (step.trainCueKey ?? 'm06.pack.trainCue')
                    : (step.controlHintKey ?? 'm06.pack.control'),
                )}
          </p>
          {wrong && trainMode ? (
            <p className="wound-pack__wrong" role="status">
              {t(step.wrongPlaceKey ?? 'm06.pack.wrong')}
            </p>
          ) : null}
        </div>
      ) : (
        <div className="op-result" role="status">
          <p className="op-result__text">
            {t(step.successResultKey ?? 'm06.pack.result')}
          </p>
          {step.awaitContinue ? (
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => onComplete(true, fill)}
            >
              {t('action.next')}
            </button>
          ) : null}
        </div>
      )}
    </div>
  )
}
