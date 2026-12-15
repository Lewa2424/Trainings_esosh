import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { resolveAssetSrc } from '../../assets/characterKit'
import { clientPointToNormalized, pointInHotspot } from '../../engine/geometry'
import { t } from '../../content/i18n'
import {
  AED_PADS,
  AED_WRONG_ZONES,
  padTargetCenter,
  type AedPadId,
} from './aedTypes'

const TAP_SLOP_PX = 24

interface PlacedPad {
  id: AedPadId
  x: number
  y: number
}

interface Props {
  trainMode: boolean
  disabled?: boolean
  onComplete: (ok: boolean, meta: Record<string, string | boolean | number>) => void
}

/**
 * Two independent electrodes: drag or tap-to-place onto patient anatomy.
 * Correct L/R is patient-relative. Train may hint targets; exam does not.
 */
export function AedPadPlace({ trainMode, disabled, onComplete }: Props) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [placed, setPlaced] = useState<PlacedPad[]>([])
  const [activeId, setActiveId] = useState<AedPadId | null>(null)
  const [armed, setArmed] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [ghost, setGhost] = useState<{ x: number; y: number } | null>(null)
  const [wrong, setWrong] = useState(false)
  const [wrongKey, setWrongKey] = useState('m10.pads.why.miss')
  const [wrongPadId, setWrongPadId] = useState<AedPadId | null>(null)
  const dragOrigin = useRef<{ x: number; y: number } | null>(null)
  const hasMovedRef = useRef(false)
  const failLocked = useRef(false)

  const remaining = AED_PADS.filter((p) => !placed.some((x) => x.id === p.id))
  const current =
    remaining.find((p) => p.id === activeId) ?? remaining[0] ?? null

  function finishIfDone(next: PlacedPad[]) {
    if (next.length < AED_PADS.length) return
    onComplete(true, {
      padsPlaced: next.length,
      padRightOk: next.some((p) => p.id === 'pad-right'),
      padLeftOk: next.some((p) => p.id === 'pad-left'),
    })
  }

  function fail(meta: Record<string, string | boolean | number>) {
    if (failLocked.current) return
    if (!trainMode) {
      failLocked.current = true
      onComplete(false, meta)
      return
    }
    setWrong(true)
  }

  function tryPlace(clientX: number, clientY: number, padId: AedPadId) {
    const frame = frameRef.current
    if (!frame || failLocked.current) return
    const pad = AED_PADS.find((p) => p.id === padId)
    if (!pad) return
    const p = clientPointToNormalized(clientX, clientY, frame)

    if (pointInHotspot(p.x, p.y, pad.target)) {
      const next = [
        ...placed.filter((x) => x.id !== padId),
        { id: padId, ...padTargetCenter(pad) },
      ]
      setPlaced(next)
      setArmed(false)
      setActiveId(null)
      setGhost(null)
      setWrong(false)
      finishIfDone(next)
      return
    }

    const hitWrong = AED_WRONG_ZONES.find((z) => pointInHotspot(p.x, p.y, z))
    const otherPad = AED_PADS.find(
      (op) => op.id !== padId && pointInHotspot(p.x, p.y, op.target),
    )

    setWrongPadId(padId)
    if (otherPad) {
      setWrongKey('m10.pads.why.side')
      fail({ reason: 'wrong-side', padId, hit: otherPad.id })
      return
    }
    if (hitWrong) {
      setWrongKey(
        hitWrong.id === 'upper-left'
          ? `m10.pads.why.upper-left.${padId}`
          : `m10.pads.why.${hitWrong.id}`,
      )
      fail({ reason: 'wrong-zone', padId, hit: hitWrong.id })
      return
    }
    setWrongKey('m10.pads.why.miss')
    fail({ reason: 'miss', padId })
  }

  function onItemPointerDown(e: ReactPointerEvent<HTMLButtonElement>, padId: AedPadId) {
    if (disabled || failLocked.current) return
    if (placed.some((p) => p.id === padId)) return
    e.preventDefault()
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
    setActiveId(padId)
    setWrong(false)
    dragOrigin.current = { x: e.clientX, y: e.clientY }
    hasMovedRef.current = false
    setDragging(true)
    const frame = frameRef.current
    if (frame) {
      setGhost(clientPointToNormalized(e.clientX, e.clientY, frame))
    }
  }

  function onItemPointerMove(e: ReactPointerEvent<HTMLButtonElement>) {
    if (!dragging || !frameRef.current || !dragOrigin.current) return
    const dx = e.clientX - dragOrigin.current.x
    const dy = e.clientY - dragOrigin.current.y
    if (dx * dx + dy * dy > TAP_SLOP_PX * TAP_SLOP_PX) {
      hasMovedRef.current = true
      setArmed(false)
    }
    setGhost(clientPointToNormalized(e.clientX, e.clientY, frameRef.current))
  }

  function onItemPointerUp(e: ReactPointerEvent<HTMLButtonElement>, padId: AedPadId) {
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
      setActiveId(padId)
      setGhost(null)
      return
    }
    tryPlace(e.clientX, e.clientY, padId)
  }

  function onFramePointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (disabled || !armed || !activeId || failLocked.current) return
    if (!e.isPrimary) return
    e.preventDefault()
    tryPlace(e.clientX, e.clientY, activeId)
  }

  const showHints = trainMode && placed.length < AED_PADS.length

  return (
    <div className="aed-pads">
      <div
        className={[
          'aed-pads__frame',
          armed ? 'is-armed' : '',
          showHints ? 'has-target-hint' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        ref={frameRef}
        onPointerDown={onFramePointerDown}
      >
        <img
          className="aed-pads__img"
          src={resolveAssetSrc('aed-bare-chest-top')}
          alt=""
          draggable={false}
        />
        {remaining.map((pad) => {
          const tg = pad.target
          const style =
            tg.shape === 'ellipse'
              ? {
                  left: `${(tg.cx - tg.rx) * 100}%`,
                  top: `${(tg.cy - tg.ry) * 100}%`,
                  width: `${tg.rx * 200}%`,
                  height: `${tg.ry * 200}%`,
                }
              : {
                  left: `${tg.x * 100}%`,
                  top: `${tg.y * 100}%`,
                  width: `${tg.w * 100}%`,
                  height: `${tg.h * 100}%`,
                }
          // Train: visible hint. Exam: invisible hit target only when a pad is armed (no spoiler fill).
          if (showHints) {
            return (
              <button
                key={pad.id}
                type="button"
                className="aed-pads__target aed-pads__target--btn"
                style={style}
                tabIndex={armed && activeId ? 0 : -1}
                aria-label={`${t('m10.pads.placeAria')}: ${t(pad.labelKey)}`}
                onClick={(e) => {
                  e.stopPropagation()
                  if (!armed || !activeId) return
                  tryPlace(e.clientX, e.clientY, activeId)
                }}
              />
            )
          }
          return armed && activeId ? (
            <button
              key={pad.id}
              type="button"
              className="aed-pads__target aed-pads__target--hit"
              style={style}
              aria-label={t('m10.pads.placeAria')}
              onClick={(e) => {
                e.stopPropagation()
                tryPlace(e.clientX, e.clientY, activeId)
              }}
            />
          ) : null
        })}
        {placed.map((p) => {
          const def = AED_PADS.find((d) => d.id === p.id)!
          return (
            <img
              key={p.id}
              className="aed-pads__on-chest"
              src={resolveAssetSrc(def.assetId)}
              alt=""
              draggable={false}
              style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}
            />
          )
        })}
        {dragging && ghost && current ? (
          <img
            className="aed-pads__ghost"
            src={resolveAssetSrc(current.assetId)}
            alt=""
            draggable={false}
            style={{ left: `${ghost.x * 100}%`, top: `${ghost.y * 100}%` }}
          />
        ) : null}
      </div>

      {remaining.length > 0 ? (
        <div className="aed-pads__tray">
          <p className="aed-pads__tray-label">{t('m10.pads.tray')}</p>
          <div className="aed-pads__items">
            {remaining.map((pad) => (
              <div key={pad.id} className="aed-pads__item-wrap">
                <button
                  type="button"
                  className={[
                    'aed-pads__item',
                    'equip-kit__thumb',
                    activeId === pad.id && armed ? 'is-armed' : '',
                    dragging && activeId === pad.id ? 'is-dragging' : '',
                    wrong && activeId === pad.id ? 'is-wrong' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  disabled={disabled}
                  aria-pressed={activeId === pad.id && armed}
                  aria-label={t(pad.labelKey)}
                  onPointerDown={(e) => onItemPointerDown(e, pad.id)}
                  onPointerMove={onItemPointerMove}
                  onPointerUp={(e) => onItemPointerUp(e, pad.id)}
                  onPointerCancel={() => {
                    setDragging(false)
                    setGhost(null)
                  }}
                  onClick={() => {
                    if (disabled) return
                    if (!hasMovedRef.current) {
                      setActiveId(pad.id)
                      setArmed(true)
                      setWrong(false)
                    }
                  }}
                >
                  <img src={resolveAssetSrc(pad.assetId)} alt="" draggable={false} />
                </button>
                <span className="aed-pads__item-caption">{t(pad.labelKey)}</span>
              </div>
            ))}
          </div>
          <p className="aed-pads__cue" role="status">
            {armed
              ? t('m10.pads.armed')
              : t(trainMode ? 'm10.pads.trainCue' : 'm10.pads.control')}
          </p>
          {wrong && trainMode ? (
            <p className="aed-pads__wrong" role="status">
              <strong>{t('m10.pads.wrongLead')}</strong> {t(wrongKey)}
              {wrongPadId ? ` ${t(`m10.pads.where.${wrongPadId}`)}` : ''}
            </p>
          ) : null}
          {trainMode ? (
            <p className="aed-pads__scheme-note">{t('m10.pads.schemeNote')}</p>
          ) : (
            <p className="aed-pads__scheme-note">{t('m10.pads.schemeNoteExam')}</p>
          )}
        </div>
      ) : (
        <div className="op-result" role="status">
          <p className="op-result__text">{t('m10.pads.result')}</p>
        </div>
      )}
    </div>
  )
}
