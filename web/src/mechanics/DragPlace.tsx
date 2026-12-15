import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { resolveAssetSrc } from '../assets/characterKit'
import { clientPointToNormalized, pointInHotspot } from '../engine/geometry'
import type { DragPlaceStep } from '../engine/types'
import { t } from '../content/i18n'

interface Props {
  step: DragPlaceStep
  trainMode: boolean
  disabled?: boolean
  onComplete: (ok: boolean) => void
}

export function DragPlace({ step, trainMode, disabled, onComplete }: Props) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = useState(false)
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  const [placed, setPlaced] = useState(false)
  const [wrong, setWrong] = useState(false)
  const dragOrigin = useRef<{ x: number; y: number } | null>(null)

  function onItemPointerDown(e: ReactPointerEvent<HTMLButtonElement>) {
    if (disabled || placed) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    dragOrigin.current = { x: e.clientX, y: e.clientY }
    setDragging(true)
    setWrong(false)
    const frame = frameRef.current
    if (frame) {
      const p = clientPointToNormalized(e.clientX, e.clientY, frame)
      setPos(p)
    }
  }

  function onItemPointerMove(e: ReactPointerEvent<HTMLButtonElement>) {
    if (!dragging || !frameRef.current) return
    const p = clientPointToNormalized(e.clientX, e.clientY, frameRef.current)
    setPos(p)
  }

  function onItemPointerUp(e: ReactPointerEvent<HTMLButtonElement>) {
    if (!dragging || !frameRef.current) return
    setDragging(false)
    const p = clientPointToNormalized(e.clientX, e.clientY, frameRef.current)
    const ok = pointInHotspot(p.x, p.y, step.target)
    if (ok) {
      setPlaced(true)
      setPos(null)
      window.setTimeout(() => onComplete(true), 700)
      return
    }
    setWrong(true)
    setPos(null)
    if (!trainMode || !step.allowRetryInTrain) {
      onComplete(false)
    }
  }

  const sceneId = placed ? step.successSceneAssetId : step.sceneAssetId

  return (
    <div className="drag-place">
      <div className="drag-place__frame" ref={frameRef}>
        <img
          className="drag-place__img"
          src={resolveAssetSrc(sceneId)}
          alt=""
          draggable={false}
        />
        {trainMode && !placed ? (
          <span
            className="drag-place__target"
            style={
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
            }
            aria-hidden
          />
        ) : null}
        {dragging && pos ? (
          <img
            className="drag-place__ghost"
            src={resolveAssetSrc(step.itemAssetId)}
            alt=""
            draggable={false}
            style={{ left: `${pos.x * 100}%`, top: `${pos.y * 100}%` }}
          />
        ) : null}
      </div>

      {!placed ? (
        <div className="drag-place__tray">
          <p className="drag-place__tray-label">{t(step.itemLabelKey)}</p>
          <button
            type="button"
            className={['drag-place__item', wrong ? 'is-wrong' : '']
              .filter(Boolean)
              .join(' ')}
            disabled={disabled}
            onPointerDown={onItemPointerDown}
            onPointerMove={onItemPointerMove}
            onPointerUp={onItemPointerUp}
            onPointerCancel={() => {
              setDragging(false)
              setPos(null)
            }}
          >
            <img src={resolveAssetSrc(step.itemAssetId)} alt="" draggable={false} />
          </button>
          {wrong && trainMode ? (
            <p className="drag-place__wrong" role="status">
              {t(step.wrongPlaceKey ?? 'm04.dressing.wrong')}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
