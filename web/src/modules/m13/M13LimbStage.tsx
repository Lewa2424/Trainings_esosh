import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { resolveAssetSrc } from '../../assets/characterKit'
import { t } from '../../content/i18n'
import { clientPointToNormalized, pointInHotspot } from '../../engine/geometry'
import {
  M13_DRESSING_BOX,
  M13_LIMB,
  M13_SPLINT_BOX,
  boxStyle,
  hotspotStyle,
  type M13Box,
  type M13Limb,
  type M13PlaceStep,
  type M13TapStep,
  type M13Zone,
} from './m13Types'

const TAP_SLOP_PX = 24

/** Equipment already on the limb — kept across steps until the case ends. */
export interface M13SceneLayers {
  splint: boolean
  dressing: boolean
  bands: M13Box[]
}

/** Result of one learner action on the limb. */
export type M13StageEvent =
  | { type: 'ok'; targetId: string; done: boolean }
  | { type: 'wrong'; whyKey: string; critical: boolean; zoneId: string }
  | { type: 'miss' }

interface Props {
  limb: M13Limb
  layers: M13SceneLayers
  trainMode: boolean
  /** Interaction for the current step; none = view only */
  tap?: M13TapStep
  place?: M13PlaceStep
  locked?: boolean
  onEvent?: (e: M13StageEvent) => void
}

export function M13LimbStage({ limb, layers, trainMode, tap, place, locked, onEvent }: Props) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [placed, setPlaced] = useState<string[]>([])
  const [armedId, setArmedId] = useState<string | null>(null)
  const [dragId, setDragId] = useState<string | null>(null)
  const [ghost, setGhost] = useState<{ x: number; y: number } | null>(null)
  const [tapMark, setTapMark] = useState<{ x: number; y: number; ok: boolean } | null>(null)
  const dragOrigin = useRef<{ x: number; y: number } | null>(null)
  const moved = useRef(false)

  const img = M13_LIMB[limb]
  const remainingTargets = place ? place.targets.filter((tg) => !placed.includes(tg.id)) : []
  const placeDone = Boolean(place) && remainingTargets.length === 0

  function emit(e: M13StageEvent) {
    onEvent?.(e)
  }

  function hitWrong(x: number, y: number, zones: M13Zone[]) {
    return zones.find((z) => pointInHotspot(x, y, z.zone))
  }

  function handleTap(clientX: number, clientY: number) {
    const frame = frameRef.current
    if (!frame || !tap || locked) return
    const p = clientPointToNormalized(clientX, clientY, frame)
    const wrong = hitWrong(p.x, p.y, tap.wrong)
    if (wrong) {
      setTapMark(trainMode ? { ...p, ok: false } : null)
      emit({
        type: 'wrong',
        whyKey: wrong.whyKey ?? '',
        critical: Boolean(wrong.critical),
        zoneId: wrong.zone.id,
      })
      return
    }
    const ok = tap.correct.find((z) => pointInHotspot(p.x, p.y, z))
    if (ok) {
      setTapMark({ ...p, ok: true })
      emit({ type: 'ok', targetId: ok.id, done: true })
      return
    }
    setTapMark(null)
    emit({ type: 'miss' })
  }

  function tryPlace(clientX: number, clientY: number, itemId: string) {
    const frame = frameRef.current
    if (!frame || !place || locked) return
    const p = clientPointToNormalized(clientX, clientY, frame)
    const item = place.tray.find((i) => i.id === itemId)
    const onLimb =
      place.targets.some((tg) => pointInHotspot(p.x, p.y, tg.zone)) ||
      place.wrong.some((z) => pointInHotspot(p.x, p.y, z.zone))
    if (item?.whyKey) {
      if (!onLimb) {
        emit({ type: 'miss' })
        return
      }
      emit({ type: 'wrong', whyKey: item.whyKey, critical: false, zoneId: `item:${item.id}` })
      return
    }
    const wrong = hitWrong(p.x, p.y, place.wrong)
    if (wrong) {
      emit({
        type: 'wrong',
        whyKey: wrong.whyKey ?? '',
        critical: Boolean(wrong.critical),
        zoneId: wrong.zone.id,
      })
      return
    }
    const target = remainingTargets.find((tg) => pointInHotspot(p.x, p.y, tg.zone))
    if (target) {
      const next = [...placed, target.id]
      setPlaced(next)
      setArmedId(null)
      emit({ type: 'ok', targetId: target.id, done: next.length === place.targets.length })
      return
    }
    emit({ type: 'miss' })
  }

  function onItemPointerDown(e: ReactPointerEvent<HTMLButtonElement>, itemId: string) {
    if (locked || placeDone) return
    e.preventDefault()
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      /* capture is optional (synthetic events) */
    }
    dragOrigin.current = { x: e.clientX, y: e.clientY }
    moved.current = false
    setDragId(itemId)
  }

  function onItemPointerMove(e: ReactPointerEvent<HTMLButtonElement>) {
    if (!dragId || !dragOrigin.current || !frameRef.current) return
    const dx = e.clientX - dragOrigin.current.x
    const dy = e.clientY - dragOrigin.current.y
    if (dx * dx + dy * dy > TAP_SLOP_PX * TAP_SLOP_PX) moved.current = true
    if (moved.current) setGhost(clientPointToNormalized(e.clientX, e.clientY, frameRef.current))
  }

  function onItemPointerUp(e: ReactPointerEvent<HTMLButtonElement>, itemId: string) {
    if (!dragId) return
    setDragId(null)
    setGhost(null)
    if (!moved.current) {
      setArmedId((cur) => (cur === itemId ? null : itemId))
      return
    }
    const r = frameRef.current?.getBoundingClientRect()
    const over =
      r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
    if (over) tryPlace(e.clientX, e.clientY, itemId)
  }

  function onFramePointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || locked) return
    if (tap) {
      e.preventDefault()
      handleTap(e.clientX, e.clientY)
      return
    }
    if (place && armedId) {
      e.preventDefault()
      tryPlace(e.clientX, e.clientY, armedId)
    }
  }

  const placedBands =
    place?.layer === 'band'
      ? place.targets.filter((tg) => placed.includes(tg.id)).map((tg) => tg.box)
      : []
  const showSplint = layers.splint || (place?.layer === 'splint' && placeDone)
  const showDressing = layers.dressing || (place?.layer === 'dressing' && placeDone)
  const bands = [...layers.bands, ...placedBands]
  const interactive = Boolean(tap || (place && !placeDone))
  const showTargets = trainMode && place && !placeDone

  return (
    <div className="m13-stage">
      <div
        ref={frameRef}
        className={[
          'm13-frame',
          interactive && !locked ? 'is-interactive' : '',
          armedId ? 'is-armed' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        style={{ aspectRatio: `${img.w} / ${img.h}` }}
        onPointerDown={onFramePointerDown}
      >
        {showSplint ? (
          <span className="m13-splint" style={boxStyle(M13_SPLINT_BOX[limb])} aria-hidden />
        ) : null}
        <img className="m13-frame__img" src={resolveAssetSrc(img.assetId)} alt="" draggable={false} />
        {showDressing ? (
          <span className="m13-dressing" style={boxStyle(M13_DRESSING_BOX)} aria-hidden />
        ) : null}
        {bands.map((b) => (
          <span key={`${b.x}-${b.y}`} className="m13-band" style={boxStyle(b)} aria-hidden />
        ))}
        {showTargets
          ? remainingTargets.map((tg) => (
              <span
                key={tg.id}
                className="m13-target"
                style={hotspotStyle(tg.zone)}
                aria-hidden
              />
            ))
          : null}
        {trainMode && tap && !locked
          ? tap.correct.map((z) => (
              <span key={z.id} className="m13-target" style={hotspotStyle(z)} aria-hidden />
            ))
          : null}
        {tapMark ? (
          <span
            className={`m13-tap-mark${tapMark.ok ? ' is-ok' : ' is-bad'}`}
            style={{ left: `${tapMark.x * 100}%`, top: `${tapMark.y * 100}%` }}
            aria-hidden
          />
        ) : null}
        {ghost && dragId && place ? (
          <img
            className="m13-ghost"
            src={resolveAssetSrc(place.tray.find((i) => i.id === dragId)!.assetId)}
            alt=""
            draggable={false}
            style={{ left: `${ghost.x * 100}%`, top: `${ghost.y * 100}%` }}
          />
        ) : null}
      </div>

      {place && !placeDone ? (
        <div className="m13-tray">
          <div className="m13-tray__items">
            {place.tray.map((item) => (
              <div key={item.id} className="m13-tray__wrap">
                <button
                  type="button"
                  className={[
                    'm13-tray__item',
                    armedId === item.id ? 'is-armed' : '',
                    dragId === item.id ? 'is-dragging' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  aria-pressed={armedId === item.id}
                  aria-label={t(item.labelKey)}
                  disabled={locked}
                  onPointerDown={(e) => onItemPointerDown(e, item.id)}
                  onPointerMove={onItemPointerMove}
                  onPointerUp={(e) => onItemPointerUp(e, item.id)}
                  onPointerCancel={() => {
                    setDragId(null)
                    setGhost(null)
                  }}
                >
                  <img src={resolveAssetSrc(item.assetId)} alt="" draggable={false} />
                </button>
                <span className="m13-tray__name">{t(item.labelKey)}</span>
              </div>
            ))}
          </div>
          <p className="m13-tray__cue" role="status">
            {armedId
              ? t('m13.place.armed')
              : place.targets.length > 1
                ? t('m13.place.cueMany')
                    .replace('{done}', String(placed.length))
                    .replace('{total}', String(place.targets.length))
                : ''}
          </p>
        </div>
      ) : null}
    </div>
  )
}
