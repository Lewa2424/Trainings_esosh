import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { resolveAssetSrc } from '../assets/characterKit'
import { clientPointToNormalized, pointInHotspot } from '../engine/geometry'
import type { DeviceSecureStep } from '../engine/types'
import { t } from '../content/i18n'

interface Props {
  step: DeviceSecureStep
  trainMode: boolean
  disabled?: boolean
  onComplete: (ok: boolean) => void
}

/** Tap or drag the windlass into the securement clip. */
export function DeviceSecure({ step, trainMode, disabled, onComplete }: Props) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [secured, setSecured] = useState(false)
  const [wrong, setWrong] = useState(false)

  function trySecure(clientX: number, clientY: number) {
    const frame = frameRef.current
    if (!frame || secured) return
    const p = clientPointToNormalized(clientX, clientY, frame)
    const ok = pointInHotspot(p.x, p.y, step.target)
    if (ok) {
      setSecured(true)
      setWrong(false)
      window.setTimeout(() => onComplete(true), 500)
      return
    }
    setWrong(true)
    if (!trainMode || !step.allowRetryInTrain) {
      onComplete(false)
    }
  }

  function onPointer(e: ReactPointerEvent<HTMLDivElement>) {
    if (disabled || secured || !e.isPrimary || e.button !== 0) return
    e.preventDefault()
    trySecure(e.clientX, e.clientY)
  }

  const sceneId =
    secured && step.successSceneAssetId
      ? step.successSceneAssetId
      : step.sceneAssetId

  return (
    <div className="device-secure">
      <div
        className={[
          'device-secure__frame',
          secured ? 'is-secured' : '',
          trainMode && !secured ? 'has-hint' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        ref={frameRef}
        onPointerDown={onPointer}
        role="button"
        tabIndex={0}
        aria-label={t(step.instructionKey)}
      >
        <img
          className="device-secure__img"
          src={resolveAssetSrc(sceneId)}
          alt=""
          draggable={false}
        />
        {trainMode && !secured && step.target.shape === 'ellipse' ? (
          <span
            className="device-secure__target"
            style={{
              left: `${(step.target.cx - step.target.rx) * 100}%`,
              top: `${(step.target.cy - step.target.ry) * 100}%`,
              width: `${step.target.rx * 200}%`,
              height: `${step.target.ry * 200}%`,
            }}
            aria-hidden
          />
        ) : null}
        {secured ? <span className="device-secure__lock" aria-hidden>✓</span> : null}
      </div>
      <p className="device-secure__cue" role="status">
        {secured
          ? t('m05.secure.done')
          : t(
              trainMode
                ? (step.trainCueKey ?? 'm05.secure.trainCue')
                : (step.controlHintKey ?? 'm05.secure.control'),
            )}
      </p>
      {wrong && trainMode && !secured ? (
        <p className="device-secure__wrong" role="status">
          {t(step.wrongKey ?? 'm05.secure.wrong')}
        </p>
      ) : null}
    </div>
  )
}
