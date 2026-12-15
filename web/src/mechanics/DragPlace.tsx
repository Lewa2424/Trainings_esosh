import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { resolveAssetSrc } from '../assets/characterKit'
import { clientPointToNormalized, pointInHotspot } from '../engine/geometry'
import type { DragPlaceStep } from '../engine/types'
import { t } from '../content/i18n'
import { TourniquetLimbStage } from './TourniquetLimbStage'

interface Props {
  step: DragPlaceStep
  trainMode: boolean
  disabled?: boolean
  onComplete: (ok: boolean) => void
}

const TAP_SLOP_PX = 24

/**
 * Place an item on a scene target by drag-and-drop or tap-select + tap-target.
 */
export function DragPlace({ step, trainMode, disabled, onComplete }: Props) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = useState(false)
  const [armed, setArmed] = useState(false)
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  const [placed, setPlaced] = useState(false)
  const [wrong, setWrong] = useState(false)
  const [hasMoved, setHasMoved] = useState(false)
  const dragOrigin = useRef<{ x: number; y: number } | null>(null)
  const hasMovedRef = useRef(false)

  const useLimb = Boolean(step.successLimbPhase)
  const awaitContinue = Boolean(step.awaitContinue ?? useLimb)

  function finishOk() {
    onComplete(true)
  }

  function tryPlace(clientX: number, clientY: number) {
    const frame = frameRef.current
    if (!frame || placed) return
    const p = clientPointToNormalized(clientX, clientY, frame)
    const ok = pointInHotspot(p.x, p.y, step.target)
    if (ok) {
      setPlaced(true)
      setArmed(false)
      setPos(null)
      setWrong(false)
      if (!awaitContinue) {
        window.setTimeout(finishOk, 700)
      }
      return
    }
    setWrong(true)
    setArmed(false)
    setPos(null)
    if (!trainMode || !step.allowRetryInTrain) {
      onComplete(false)
    }
  }

  function onItemPointerDown(e: ReactPointerEvent<HTMLButtonElement>) {
    if (disabled || placed) return
    e.preventDefault()
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
    dragOrigin.current = { x: e.clientX, y: e.clientY }
    hasMovedRef.current = false
    setHasMoved(false)
    setDragging(true)
    setWrong(false)
    const frame = frameRef.current
    if (frame) {
      setPos(clientPointToNormalized(e.clientX, e.clientY, frame))
    }
  }

  function onItemPointerMove(e: ReactPointerEvent<HTMLButtonElement>) {
    if (!dragging || !frameRef.current || !dragOrigin.current) return
    const dx = e.clientX - dragOrigin.current.x
    const dy = e.clientY - dragOrigin.current.y
    if (dx * dx + dy * dy > TAP_SLOP_PX * TAP_SLOP_PX) {
      hasMovedRef.current = true
      setHasMoved(true)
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
    if (disabled || placed || !armed) return
    if (!e.isPrimary) return
    e.preventDefault()
    tryPlace(e.clientX, e.clientY)
  }

  const showTarget = trainMode && !placed
  const showGhost = dragging && hasMoved && pos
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

  return (
    <div className="drag-place">
      {useLimb ? (
        <TourniquetLimbStage
          phase={placed ? (step.successLimbPhase ?? 'placed') : 'bare'}
          trainMode={trainMode}
          showScale={Boolean(step.trainScale) && showTarget}
          showTarget={showTarget}
          targetStyle={targetStyle}
          frameRef={frameRef}
          onPointerDown={onFramePointerDown}
          ariaLabel={t(step.instructionKey)}
          className={[armed ? 'is-armed' : '', showTarget ? 'has-target-hint' : '']
            .filter(Boolean)
            .join(' ')}
        >
          {showGhost && pos ? (
            <img
              className="drag-place__ghost"
              src={resolveAssetSrc(step.itemAssetId)}
              alt=""
              draggable={false}
              style={{ left: `${pos.x * 100}%`, top: `${pos.y * 100}%` }}
            />
          ) : null}
        </TourniquetLimbStage>
      ) : (
        <div
          className={[
            'drag-place__frame',
            armed ? 'is-armed' : '',
            showTarget ? 'has-target-hint' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          ref={frameRef}
          onPointerDown={onFramePointerDown}
        >
          <img
            className="drag-place__img"
            src={resolveAssetSrc(
              placed ? step.successSceneAssetId : step.sceneAssetId,
            )}
            alt=""
            draggable={false}
          />
          {showTarget ? (
            <span className="drag-place__target" style={targetStyle} aria-hidden />
          ) : null}
          {showTarget && step.trainScale ? (
            <svg
              className="drag-place__scale"
              viewBox="0 0 1 1"
              preserveAspectRatio="none"
              aria-hidden
            >
              <line
                x1={0.08}
                y1={step.trainScale.woundCy}
                x2={0.08}
                y2={step.trainScale.correctBandCy}
                className="drag-place__scale-line"
              />
              <circle
                cx={0.08}
                cy={step.trainScale.woundCy}
                r={0.018}
                className="drag-place__scale-dot"
              />
              <circle
                cx={0.08}
                cy={step.trainScale.correctBandCy}
                r={0.018}
                className="drag-place__scale-dot ok"
              />
              <circle
                cx={0.08}
                cy={step.trainScale.jointCy}
                r={0.014}
                className="drag-place__scale-dot joint"
              />
              <text
                x={0.12}
                y={step.trainScale.woundCy}
                className="drag-place__scale-label"
              >
                {t(step.trainScale.woundLabelKey)}
              </text>
              <text
                x={0.12}
                y={step.trainScale.correctBandCy}
                className="drag-place__scale-label ok"
              >
                {t(step.trainScale.distanceLabelKey)}
              </text>
              <text
                x={0.12}
                y={step.trainScale.jointCy}
                className="drag-place__scale-label joint"
              >
                {t(step.trainScale.jointLabelKey)}
              </text>
            </svg>
          ) : null}
          {showGhost && pos ? (
            <img
              className="drag-place__ghost"
              src={resolveAssetSrc(step.itemAssetId)}
              alt=""
              draggable={false}
              style={{ left: `${pos.x * 100}%`, top: `${pos.y * 100}%` }}
            />
          ) : null}
        </div>
      )}

      {!placed ? (
        <div className="drag-place__tray">
          <p className="drag-place__tray-label">{t(step.itemLabelKey)}</p>
          <div className="drag-place__item-wrap">
            <button
              type="button"
              className={[
                'drag-place__item',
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
                if (disabled || placed) return
                if (!hasMovedRef.current) {
                  setArmed(true)
                  setWrong(false)
                }
              }}
            >
              <img
                src={resolveAssetSrc(step.itemAssetId)}
                alt=""
                draggable={false}
              />
            </button>
          </div>
          <p className="drag-place__cue" role="status">
            {armed
              ? t('m04.dressing.armed')
              : t(
                  trainMode
                    ? (step.trainCueKey ?? 'm04.dressing.trainCue')
                    : (step.controlHintKey ?? 'm04.dressing.control'),
                )}
          </p>
          {wrong && trainMode ? (
            <p className="drag-place__wrong" role="status">
              {t(step.wrongPlaceKey ?? 'm04.dressing.wrong')}
            </p>
          ) : null}
        </div>
      ) : (
        <div className="op-result" role="status">
          <p className="op-result__text">{t('m05.place.result')}</p>
          {awaitContinue ? (
            <button type="button" className="btn btn--primary" onClick={finishOk}>
              {t('action.next')}
            </button>
          ) : null}
        </div>
      )}
    </div>
  )
}
