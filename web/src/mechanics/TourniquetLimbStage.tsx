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

interface Props {
  phase: TqLimbPhase
  /** 0..1 windlass rotation progress / pull progress */
  progress?: number
  windlassAngleDeg?: number
  showBleed?: boolean
  bleedOpacity?: number
  trainMode?: boolean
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
 * Wound base + programmatic TQ layers proximal to the wound.
 * Never uses frames that place the device on the wound.
 */
export function TourniquetLimbStage({
  phase,
  progress = 0,
  windlassAngleDeg = 0,
  showBleed,
  bleedOpacity,
  trainMode,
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
  const bleedOn =
    showBleed ??
    (phase === 'bleeding' ||
      phase === 'bare' ||
      phase === 'placed' ||
      phase === 'tight' ||
      phase === 'turning')
  const bleed =
    bleedOpacity ??
    (phase === 'secured'
      ? 0.06
      : phase === 'bleeding'
        ? 0.9
        : phase === 'turning'
          ? Math.max(0.12, 0.95 - progress * 0.9)
          : phase === 'tight'
            ? 0.7
            : phase === 'placed'
              ? 0.85
              : 0.95)

  const strapPull = phase === 'placed' ? 0 : phase === 'tight' || phase === 'turning' || phase === 'secured' || phase === 'bleeding' ? 1 : progress
  const freeLen = 0.22 - strapPull * 0.14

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

        {bleedOn ? (
          <div
            className="tq-limb__bleed"
            style={{ opacity: bleed }}
            aria-hidden
          />
        ) : null}

        {showDevice ? (
          <svg
            className="tq-limb__device"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden
          >
            {/* main strap across limb */}
            <rect
              className="tq-limb__strap"
              x={TQ_BAND.x0 * 100}
              y={(TQ_BAND.cy - TQ_BAND.h / 2) * 100}
              width={(TQ_BAND.x1 - TQ_BAND.x0) * 100}
              height={TQ_BAND.h * 100}
              rx={1.2}
            />
            {/* buckle */}
            <rect
              className="tq-limb__buckle"
              x={TQ_BAND.x0 * 100 - 1.5}
              y={(TQ_BAND.cy - TQ_BAND.h / 2 - 0.01) * 100}
              width={4.5}
              height={(TQ_BAND.h + 0.02) * 100}
              rx={0.6}
            />
            {/* free end near buckle — length shortens when pulled */}
            <path
              className="tq-limb__free-end"
              d={`M ${TQ_BAND.x0 * 100} ${TQ_BAND.cy * 100}
                  L ${(TQ_BAND.x0 - freeLen) * 100} ${(TQ_BAND.cy + 0.02 + strapPull * 0.03) * 100}
                  L ${(TQ_BAND.x0 - freeLen) * 100} ${(TQ_BAND.cy + TQ_BAND.h / 2 + 0.01 + strapPull * 0.03) * 100}
                  L ${TQ_BAND.x0 * 100} ${(TQ_BAND.cy + TQ_BAND.h / 2) * 100}
                  Z`}
            />
            {/* windlass clip */}
            <rect
              className="tq-limb__clip"
              x={52}
              y={(TQ_BAND.cy - TQ_BAND.h / 2 - 0.015) * 100}
              width={5}
              height={(TQ_BAND.h + 0.03) * 100}
              rx={0.8}
            />
            {/* windlass rod */}
            <g
              transform={`translate(54.5 ${(TQ_BAND.cy * 100).toFixed(2)}) rotate(${
                phase === 'placed' || phase === 'tight' ? -8 : windlassAngleDeg
              })`}
            >
              <rect
                className="tq-limb__rod"
                x={-1.1}
                y={phase === 'secured' || phase === 'bleeding' ? -4 : -9}
                width={2.2}
                height={phase === 'secured' || phase === 'bleeding' ? 8 : 18}
                rx={0.5}
              />
              <circle className="tq-limb__rod-tip" cx={0} cy={-9} r={1.4} />
            </g>
            {(phase === 'secured' || phase === 'bleeding') && (
              <text
                className="tq-limb__time-slot"
                x={62}
                y={(TQ_BAND.cy + 0.005) * 100}
              >
                {t('m05.parts.time')}
              </text>
            )}
          </svg>
        ) : null}

        {showTarget && targetStyle ? (
          <span className="tq-limb__target" style={targetStyle} aria-hidden />
        ) : null}

        {showScale && trainMode ? (
          <svg
            className="tq-limb__scale"
            viewBox="0 0 1 1"
            preserveAspectRatio="none"
            aria-hidden
          >
            <line
              x1={0.1}
              y1={TQ_BAND.woundCy}
              x2={0.1}
              y2={TQ_BAND.cy}
              className="tq-limb__scale-line"
            />
            <circle cx={0.1} cy={TQ_BAND.woundCy} r={0.014} className="tq-limb__scale-dot wound" />
            <circle cx={0.1} cy={TQ_BAND.cy} r={0.014} className="tq-limb__scale-dot ok" />
            <circle cx={0.1} cy={TQ_BAND.jointCy} r={0.012} className="tq-limb__scale-dot joint" />
            <g transform={`translate(0.13 ${TQ_BAND.woundCy})`}>
              <rect className="tq-limb__label-bg" x={0} y={-0.028} width={0.2} height={0.05} rx={0.01} />
              <text className="tq-limb__label" x={0.01} y={0.006}>
                {t('m05.place.scale.wound')}
              </text>
            </g>
            <g transform={`translate(0.13 ${TQ_BAND.cy})`}>
              <rect className="tq-limb__label-bg ok" x={0} y={-0.028} width={0.28} height={0.05} rx={0.01} />
              <text className="tq-limb__label ok" x={0.01} y={0.006}>
                {t('m05.place.scale.distance')}
              </text>
            </g>
            <g transform={`translate(0.13 ${TQ_BAND.jointCy})`}>
              <rect className="tq-limb__label-bg joint" x={0} y={-0.028} width={0.22} height={0.05} rx={0.01} />
              <text className="tq-limb__label joint" x={0.01} y={0.006}>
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
