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
  const cy = TQ_BAND.cy * 100
  const wlX = TQ_BAND.wlCx * 100
  /** Front of the band only — inset from the photo edges so it reads as wrapped, not a bar. */
  const strapL = 18
  const strapR = 82
  const strapT = bandY + 0.15
  const strapB = bandY + bandH - 0.15

  /** Free end stays just left of the buckle, still inside the pull hit zone. */
  const freeLen = (0.07 - strapPull * 0.035) * 100
  const freeX = Math.max(2, strapL - freeLen)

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
            className="tq-limb__device tq-limb__device--cat"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden
          >
            <defs>
              <linearGradient id="tqStrapGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6a6a6a" />
                <stop offset="18%" stopColor="#3a3a3a" />
                <stop offset="55%" stopColor="#242424" />
                <stop offset="100%" stopColor="#141414" />
              </linearGradient>
              <linearGradient id="tqBuckleGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#4a4a4a" />
                <stop offset="50%" stopColor="#2a2a2a" />
                <stop offset="100%" stopColor="#151515" />
              </linearGradient>
              <linearGradient id="tqRodGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#2b2b2b" />
                <stop offset="40%" stopColor="#555" />
                <stop offset="100%" stopColor="#1a1a1a" />
              </linearGradient>
              <filter id="tqSoftShadow" x="-20%" y="-40%" width="140%" height="180%">
                <feDropShadow
                  dx="0"
                  dy="0.55"
                  stdDeviation="0.55"
                  floodColor="#000"
                  floodOpacity="0.45"
                />
              </filter>
            </defs>

            {/* Wrapped front of the band: straight across the thigh, ends turning around the limb. */}
            <g filter="url(#tqSoftShadow)">
              <path
                className="tq-limb__strap"
                fill="url(#tqStrapGrad)"
                d={`M ${strapL + 2.4} ${strapT}
                    Q ${wlX} ${strapT - 0.35} ${strapR - 2.4} ${strapT}
                    Q ${strapR + 1.6} ${cy} ${strapR - 2.4} ${strapB}
                    Q ${wlX} ${strapB + 0.35} ${strapL + 2.4} ${strapB}
                    Q ${strapL - 1.6} ${cy} ${strapL + 2.4} ${strapT}
                    Z`}
              />
              {Array.from({ length: 7 }, (_, i) => {
                const x = strapL + 6 + i * ((strapR - strapL - 12) / 6)
                return (
                  <line
                    key={i}
                    className="tq-limb__strap-rib"
                    x1={x}
                    y1={strapT + 0.7}
                    x2={x}
                    y2={strapB - 0.7}
                  />
                )
              })}
            </g>

            {/* Friction buckle sits on the near edge of the limb, not in the margin. */}
            <g filter="url(#tqSoftShadow)">
              <rect
                className="tq-limb__buckle"
                x={strapL - 1.2}
                y={strapT - 0.7}
                width={6.4}
                height={strapB - strapT + 1.4}
                rx={0.7}
                fill="url(#tqBuckleGrad)"
              />
              <rect
                className="tq-limb__buckle-slot"
                x={strapL + 0.2}
                y={strapT + 0.9}
                width={2.4}
                height={strapB - strapT - 1.8}
                rx={0.35}
              />
              <rect
                className="tq-limb__buckle-bar"
                x={strapL + 2.6}
                y={strapT + 0.7}
                width={1}
                height={strapB - strapT - 1.4}
                rx={0.25}
              />
            </g>

            {/* Free strap end near buckle */}
            <path
              className={[
                'tq-limb__free-end',
                cuePull ? 'is-cue' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              d={`M ${strapL + 0.4} ${cy - bandH * 0.22}
                  L ${freeX + 0.4} ${cy - 0.15 + strapPull * 1.4}
                  Q ${freeX - 0.2} ${cy + 1 + strapPull * 1.5} ${freeX + 0.5} ${cy + bandH * 0.36 + strapPull * 1.5}
                  L ${strapL + 0.4} ${cy + bandH * 0.26}
                  Z`}
              fill="url(#tqStrapGrad)"
            />
            {cuePull ? (
              <>
                <circle
                  className="tq-limb__cue-halo"
                  cx={freeX + 0.6}
                  cy={cy + 1.2 + strapPull * 1.8}
                  r={3.6}
                />
                <circle
                  className="tq-limb__free-tip is-cue"
                  cx={freeX + 0.6}
                  cy={cy + 1.2 + strapPull * 1.8}
                  r={1.35}
                />
              </>
            ) : null}

            {/* Windlass bridge + clip cradle */}
            <g filter="url(#tqSoftShadow)">
              <rect
                className="tq-limb__bridge"
                x={wlX - 5.4}
                y={bandY - 1.5}
                width={10.8}
                height={bandH + 3}
                rx={1.1}
                fill="url(#tqBuckleGrad)"
              />
              <path
                className={[
                  'tq-limb__clip',
                  cueSecure ? 'is-cue' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                d={`M ${wlX - 4.4} ${bandY - 0.2}
                    L ${wlX - 4.4} ${bandY + bandH + 0.6}
                    L ${wlX - 1.5} ${bandY + bandH + 0.6}
                    L ${wlX - 1.5} ${cy + 1.5}
                    Q ${wlX} ${cy + 2.6} ${wlX + 1.5} ${cy + 1.5}
                    L ${wlX + 1.5} ${bandY + bandH + 0.6}
                    L ${wlX + 4.4} ${bandY + bandH + 0.6}
                    L ${wlX + 4.4} ${bandY - 0.2}
                    L ${wlX + 2.4} ${bandY - 0.2}
                    L ${wlX + 2.4} ${cy - 0.2}
                    Q ${wlX} ${cy + 0.9} ${wlX - 2.4} ${cy - 0.2}
                    L ${wlX - 2.4} ${bandY - 0.2}
                    Z`}
              />
            </g>

            {/* Windlass rod with grip ridges */}
            <g
              transform={`translate(${wlX} ${cy}) rotate(${rodAngle})`}
              filter="url(#tqSoftShadow)"
            >
              {cueTwist ? (
                <>
                  <circle className="tq-limb__cue-halo" cx={0} cy={-rodHalf} r={4.4} />
                  <circle className="tq-limb__cue-halo" cx={0} cy={rodHalf} r={4.4} />
                  <circle className="tq-limb__cue-halo" cx={0} cy={0} r={4.8} />
                </>
              ) : null}
              <rect
                className={[
                  'tq-limb__rod',
                  cueTwist ? 'is-cue' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                x={-2}
                y={-rodHalf}
                width={4}
                height={rodHalf * 2}
                rx={1.2}
                fill="url(#tqRodGrad)"
              />
              {Array.from({ length: 5 }, (_, i) => {
                const y = -rodHalf + 2.2 + i * ((rodHalf * 2 - 4.4) / 4)
                return (
                  <line
                    key={i}
                    className="tq-limb__rod-ridge"
                    x1={-1.55}
                    y1={y}
                    x2={1.55}
                    y2={y}
                  />
                )
              })}
              <circle
                className={[
                  'tq-limb__rod-tip',
                  'tq-limb__rod-tip--accent',
                  cueTwist ? 'is-cue' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                cx={0}
                cy={-rodHalf}
                r={cueTwist ? 2.7 : 2.2}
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
                r={cueTwist ? 2.5 : 2}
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
                  r={cueTwist ? 2.6 : 2.1}
                />
              ) : null}
            </g>

            {secured ? (
              <g filter="url(#tqSoftShadow)">
                <rect
                  className="tq-limb__time-plate"
                  x={wlX + 5.8}
                  y={cy - 3.8}
                  width={17}
                  height={7.6}
                  rx={1.1}
                />
                <text
                  className="tq-limb__time-slot"
                  x={wlX + 14.3}
                  y={cy + 1.1}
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
