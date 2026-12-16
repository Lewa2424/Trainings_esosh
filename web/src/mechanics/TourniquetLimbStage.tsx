import type {
  CSSProperties,
  PointerEventHandler,
  ReactNode,
  Ref,
} from 'react'
import { resolveAssetSrc } from '../assets/characterKit'
import { t } from '../content/i18n'
import { TQ_BAND } from '../engine/tqLimbModel'

export { TQ_BAND }

export type TqLimbPhase =
  | 'bare'
  | 'placed'
  | 'tight'
  | 'turning'
  | 'secured'
  | 'bleeding'

/** Train-only cue for the active tourniquet control. */
export type TqTrainHighlight = 'pull' | 'twist' | 'secure'

interface Props {
  phase: TqLimbPhase
  /** 0..1 windlass rotation progress / pull progress */
  progress?: number
  windlassAngleDeg?: number
  trainMode?: boolean
  /** Pulsing highlight of the part to pull / twist / press (train only). */
  trainHighlight?: TqTrainHighlight
  showScale?: boolean
  showTarget?: boolean
  targetStyle?: CSSProperties
  children?: ReactNode
  className?: string
  frameRef?: Ref<HTMLDivElement>
  onPointerDown?: PointerEventHandler<HTMLDivElement>
  onPointerMove?: PointerEventHandler<HTMLDivElement>
  onPointerUp?: PointerEventHandler<HTMLDivElement>
  onPointerCancel?: PointerEventHandler<HTMLDivElement>
  ariaLabel?: string
}

/**
 * Wound base + schematic CAT-like TQ proximal to the wound.
 * Never uses frames that place the device on the wound.
 */
export function TourniquetLimbStage({
  phase,
  progress = 0,
  windlassAngleDeg = 0,
  trainMode,
  trainHighlight,
  showScale,
  showTarget,
  targetStyle,
  children,
  className,
  frameRef,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  ariaLabel,
}: Props) {
  const showDevice = phase !== 'bare'
  const secured = phase === 'secured' || phase === 'bleeding'
  const cue = trainMode ? trainHighlight : undefined
  const cuePull = cue === 'pull'
  const cueTwist = cue === 'twist'
  const cueSecure = cue === 'secure'
  const strapPull =
    phase === 'placed'
      ? 0
      : phase === 'tight' ||
          phase === 'turning' ||
          phase === 'secured' ||
          phase === 'bleeding'
        ? 1
        : progress

  const bandY = (TQ_BAND.cy - TQ_BAND.h / 2) * 100
  const bandH = TQ_BAND.h * 100
  const bandX = TQ_BAND.x0 * 100
  const bandW = (TQ_BAND.x1 - TQ_BAND.x0) * 100
  const cy = TQ_BAND.cy * 100
  const wlX = TQ_BAND.wlCx * 100

  /** Free end stays on-limb (band starts at x0≈0.10). */
  const freeLen = (0.08 - strapPull * 0.05) * 100
  const freeX = Math.max(1.5, bandX - freeLen)

  /** Full-length windlass always; secured lies in the clip, not truncated. */
  const rodAngle =
    phase === 'placed' || phase === 'tight'
      ? -12
      : secured
        ? 72 /* lie into clip, stay fully inside the frame */
        : windlassAngleDeg
  const rodHalf = secured ? 10 : 13

  return (
    <div className={['tq-limb', className].filter(Boolean).join(' ')}>
      <div
        className="tq-limb__frame"
        ref={frameRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        role={onPointerDown ? 'button' : undefined}
        tabIndex={onPointerDown ? 0 : undefined}
        aria-label={ariaLabel}
      >
        <img
          className="tq-limb__img"
          src={resolveAssetSrc('tourniquet-limb-wound')}
          alt=""
          draggable={false}
        />

        {showDevice ? (
          <svg
            className="tq-limb__device"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden
          >
            {/* Main strap */}
            <rect
              className="tq-limb__strap"
              x={bandX}
              y={bandY}
              width={bandW}
              height={bandH}
              rx={1.4}
            />

            {/* Buckle body */}
            <rect
              className="tq-limb__buckle"
              x={bandX - 2.2}
              y={bandY - 0.8}
              width={6.2}
              height={bandH + 1.6}
              rx={0.8}
            />
            <rect
              className="tq-limb__buckle-slot"
              x={bandX - 0.6}
              y={bandY + 1.2}
              width={2.4}
              height={bandH - 2.4}
              rx={0.4}
            />

            {/* Free strap end near buckle */}
            <path
              className={[
                'tq-limb__free-end',
                cuePull ? 'is-cue' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              d={`M ${bandX} ${cy - bandH * 0.15}
                  L ${freeX} ${cy + 1.2 + strapPull * 2}
                  L ${freeX} ${cy + bandH * 0.45 + strapPull * 2}
                  L ${bandX} ${cy + bandH * 0.35}
                  Z`}
            />
            {/* Pull tip marker on free end */}
            {cuePull ? (
              <circle
                className="tq-limb__cue-halo"
                cx={freeX + 0.8}
                cy={cy + 1.5 + strapPull * 2}
                r={3.4}
              />
            ) : null}
            <circle
              className={[
                'tq-limb__free-tip',
                cuePull ? 'is-cue' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              cx={freeX + 0.8}
              cy={cy + 1.5 + strapPull * 2}
              r={cuePull ? 1.45 : 1.1}
            />

            {/* Windlass bridge / clip (CAT-style) */}
            <rect
              className="tq-limb__bridge"
              x={wlX - 5}
              y={bandY - 1.2}
              width={10}
              height={bandH + 2.4}
              rx={1}
            />
            <path
              className={[
                'tq-limb__clip',
                cueSecure ? 'is-cue' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              d={`M ${wlX - 4.2} ${bandY - 0.4}
                  L ${wlX - 4.2} ${bandY + bandH + 0.4}
                  L ${wlX - 1.6} ${bandY + bandH + 0.4}
                  L ${wlX - 1.6} ${cy + 1.2}
                  L ${wlX + 1.6} ${cy + 1.2}
                  L ${wlX + 1.6} ${bandY + bandH + 0.4}
                  L ${wlX + 4.2} ${bandY + bandH + 0.4}
                  L ${wlX + 4.2} ${bandY - 0.4}
                  Z`}
            />

            {/* Windlass rod — always full length */}
            <g transform={`translate(${wlX} ${cy}) rotate(${rodAngle})`}>
              {cueTwist ? (
                <>
                  <circle className="tq-limb__cue-halo" cx={0} cy={-rodHalf} r={4.2} />
                  <circle className="tq-limb__cue-halo" cx={0} cy={rodHalf} r={4.2} />
                  <circle className="tq-limb__cue-halo" cx={0} cy={0} r={4.6} />
                </>
              ) : null}
              <rect
                className={[
                  'tq-limb__rod',
                  cueTwist ? 'is-cue' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                x={-2.2}
                y={-rodHalf}
                width={4.4}
                height={rodHalf * 2}
                rx={1.1}
              />
              <circle
                className={[
                  'tq-limb__rod-tip',
                  cueTwist ? 'is-cue' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                cx={0}
                cy={-rodHalf}
                r={cueTwist ? 3 : 2.6}
              />
              <circle
                className={[
                  'tq-limb__rod-tip',
                  cueTwist ? 'is-cue' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                cx={0}
                cy={rodHalf}
                r={cueTwist ? 3 : 2.6}
              />
              {!secured ? (
                <circle
                  className={[
                    'tq-limb__rod-hub',
                    cueTwist ? 'is-cue' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  cx={0}
                  cy={0}
                  r={cueTwist ? 3.2 : 2.8}
                />
              ) : null}
            </g>

            {/* Time plate — only after device is secured; short readable label */}
            {secured ? (
              <g>
                <rect
                  className="tq-limb__time-plate"
                  x={wlX + 6.5}
                  y={cy - 4.2}
                  width={18}
                  height={8.4}
                  rx={1.4}
                />
                <text
                  className="tq-limb__time-slot"
                  x={wlX + 15.5}
                  y={cy + 1.4}
                  textAnchor="middle"
                >
                  {t('m05.time.slotLabel')}
                </text>
              </g>
            ) : null}
          </svg>
        ) : null}

        {showTarget && targetStyle ? (
          <span
            className={[
              'tq-limb__target',
              cueSecure || trainMode ? 'is-cue' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            style={targetStyle}
            aria-hidden
          />
        ) : null}

        {showScale && trainMode ? (
          <svg
            className="tq-limb__scale"
            viewBox="0 0 1 1"
            preserveAspectRatio="none"
            aria-hidden
          >
            <line
              x1={0.08}
              y1={TQ_BAND.woundCy}
              x2={0.08}
              y2={TQ_BAND.cy}
              className="tq-limb__scale-line"
            />
            <circle
              cx={0.08}
              cy={TQ_BAND.woundCy}
              r={0.018}
              className="tq-limb__scale-dot wound"
            />
            <circle
              cx={0.08}
              cy={TQ_BAND.cy}
              r={0.018}
              className="tq-limb__scale-dot ok"
            />
            <circle
              cx={0.08}
              cy={TQ_BAND.jointCy}
              r={0.016}
              className="tq-limb__scale-dot joint"
            />
            <g transform={`translate(0.015 ${TQ_BAND.woundCy})`}>
              <rect
                className="tq-limb__label-bg"
                x={0}
                y={-0.04}
                width={0.26}
                height={0.072}
                rx={0.014}
              />
              <text className="tq-limb__label" x={0.014} y={0.01}>
                {t('m05.place.scale.wound')}
              </text>
            </g>
            <g transform={`translate(0.015 ${TQ_BAND.cy})`}>
              <rect
                className="tq-limb__label-bg ok"
                x={0}
                y={-0.04}
                width={0.3}
                height={0.072}
                rx={0.014}
              />
              <text className="tq-limb__label ok" x={0.014} y={0.01}>
                {t('m05.place.scale.distance')}
              </text>
            </g>
            <g transform={`translate(0.015 ${TQ_BAND.jointCy})`}>
              <rect
                className="tq-limb__label-bg joint"
                x={0}
                y={-0.04}
                width={0.26}
                height={0.072}
                rx={0.014}
              />
              <text className="tq-limb__label joint" x={0.014} y={0.01}>
                {t('m05.place.scale.joint')}
              </text>
            </g>
          </svg>
        ) : null}

        {children}
      </div>
    </div>
  )
}
