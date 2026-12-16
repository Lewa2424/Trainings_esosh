import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { clientPointToNormalized, pointInHotspot } from '../engine/geometry'
import type { DeviceSecureStep } from '../engine/types'
import { t } from '../content/i18n'
import { TourniquetLimbStage } from './TourniquetLimbStage'
import { resolveAssetSrc } from '../assets/characterKit'

interface Props {
  step: DeviceSecureStep
  trainMode: boolean
  disabled?: boolean
  onComplete: (ok: boolean) => void
}

/** Tap the windlass clip to secure the rod. */
export function DeviceSecure({ step, trainMode, disabled, onComplete }: Props) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [secured, setSecured] = useState(false)
  const [wrong, setWrong] = useState(false)
  const useLimb = step.useLimbStage !== false
  const awaitContinue = Boolean(step.awaitContinue ?? useLimb)

  function trySecure(clientX: number, clientY: number) {
    const frame = frameRef.current
    if (!frame || secured) return
    const p = clientPointToNormalized(clientX, clientY, frame)
    const ok = pointInHotspot(p.x, p.y, step.target)
    if (ok) {
      setSecured(true)
      setWrong(false)
      if (!awaitContinue) {
        window.setTimeout(() => onComplete(true), 400)
      }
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
    <div className="device-secure">
      {useLimb ? (
        <TourniquetLimbStage
          phase={secured ? 'secured' : 'turning'}
          progress={secured ? 1 : 0.85}
          windlassAngleDeg={secured ? 72 : 90}
          trainMode={trainMode}
          trainHighlight={trainMode && !secured ? 'secure' : undefined}
          showTarget={trainMode && !secured}
          targetStyle={targetStyle}
          frameRef={frameRef}
          onPointerDown={onPointer}
          ariaLabel={t(step.instructionKey)}
        />
      ) : (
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
            src={resolveAssetSrc(
              secured && step.successSceneAssetId
                ? step.successSceneAssetId
                : step.sceneAssetId,
            )}
            alt=""
            draggable={false}
          />
          {trainMode && !secured ? (
            <span
              className="device-secure__target is-cue"
              style={targetStyle}
              aria-hidden
            />
          ) : null}
        </div>
      )}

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

      {secured && awaitContinue ? (
        <div className="op-result">
          <p className="op-result__text">{t('m05.secure.result')}</p>
          <button type="button" className="btn btn--primary" onClick={() => onComplete(true)}>
            {t('action.next')}
          </button>
        </div>
      ) : null}
    </div>
  )
}
