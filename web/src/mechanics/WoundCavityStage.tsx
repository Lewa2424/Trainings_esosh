import type { CSSProperties, ReactNode, Ref } from 'react'
import { resolveAssetSrc } from '../assets/characterKit'
import { t } from '../content/i18n'

export type PackBleedOutcome = 'active' | 'stopped' | 'ongoing'
export type PackMaterialKind = 'gauze' | 'hemostatic'

interface Props {
  /** 0 = empty cavity … fillCount = packed */
  fillLevel: number
  fillCount?: number
  showBleed?: boolean
  bleedOpacity?: number
  /**
   * Distinct educational outcomes after packing:
   * - stopped: packing stays, no new blood
   * - ongoing: stain grows on packing + slight seep outside
   * - active: pre-pack bleeding in cavity
   */
  bleedOutcome?: PackBleedOutcome
  packingMaterial?: PackMaterialKind
  showTarget?: boolean
  targetStyle?: CSSProperties
  /** Optional low-res photo under the schematic (kept small) */
  baseSceneAssetId?: string
  captionKey?: string
  hideCaption?: boolean
  className?: string
  frameRef?: Ref<HTMLDivElement>
  children?: ReactNode
  onPointerDown?: React.PointerEventHandler<HTMLDivElement>
  ariaLabel?: string
}

/**
 * Educational axillary-region wound cavity with sequential packing layers.
 * Schematic on purpose — photo assets are not anatomically axillary.
 */
export function WoundCavityStage({
  fillLevel,
  fillCount = 4,
  showBleed = true,
  bleedOpacity,
  bleedOutcome,
  packingMaterial = 'gauze',
  showTarget,
  targetStyle,
  baseSceneAssetId,
  captionKey = 'm06.cavity.caption',
  hideCaption = false,
  className,
  frameRef,
  children,
  onPointerDown,
  ariaLabel,
}: Props) {
  const level = Math.max(0, Math.min(fillCount, fillLevel))
  const outcome: PackBleedOutcome =
    bleedOutcome ??
    (showBleed
      ? level >= fillCount
        ? 'stopped'
        : 'active'
      : 'stopped')
  const bleed =
    bleedOpacity ??
    (outcome === 'stopped'
      ? 0
      : outcome === 'ongoing'
        ? 0.55
        : Math.max(0.25, 0.85 - level * 0.18))
  const packed = level >= fillCount
  const materialClass =
    packingMaterial === 'hemostatic'
      ? 'wound-cavity__gauze--hemo'
      : 'wound-cavity__gauze--gauze'

  return (
    <div
      className={[
        'wound-cavity',
        `wound-cavity--${outcome}`,
        packingMaterial === 'hemostatic' ? 'wound-cavity--hemo' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div
        className="wound-cavity__frame"
        ref={frameRef}
        onPointerDown={onPointerDown}
        role={onPointerDown ? 'button' : undefined}
        tabIndex={onPointerDown ? 0 : undefined}
        aria-label={ariaLabel}
      >
        {baseSceneAssetId ? (
          <img
            className="wound-cavity__photo"
            src={resolveAssetSrc(baseSceneAssetId)}
            alt=""
            draggable={false}
          />
        ) : null}

        <svg
          className="wound-cavity__svg"
          viewBox="0 0 100 100"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden
        >
          <rect className="wound-cavity__skin" x="4" y="8" width="92" height="84" rx="10" />
          <ellipse className="wound-cavity__rim" cx="50" cy="48" rx="28" ry="22" />
          <ellipse className="wound-cavity__hole" cx="50" cy="48" rx="20" ry="15" />

          {outcome === 'active' && showBleed ? (
            <ellipse
              className="wound-cavity__bleed"
              cx="50"
              cy="52"
              rx="16"
              ry="11"
              style={{ opacity: bleed }}
            />
          ) : null}

          {level >= 1 ? (
            <path
              className={`wound-cavity__gauze ${materialClass}`}
              d="M34 48 C38 40, 62 40, 66 48 C62 44, 38 44, 34 48 Z"
            />
          ) : null}
          {level >= 2 ? (
            <path
              className={`wound-cavity__gauze ${materialClass}`}
              d="M32 50 C40 36, 60 36, 68 50 C60 42, 40 42, 32 50 Z"
            />
          ) : null}
          {level >= 3 ? (
            <path
              className={`wound-cavity__gauze ${materialClass}`}
              d="M30 52 C42 34, 58 34, 70 52 C58 40, 42 40, 30 52 Z"
            />
          ) : null}
          {level >= 4 ? (
            <>
              <ellipse
                className={`wound-cavity__gauze wound-cavity__gauze--full ${materialClass}`}
                cx="50"
                cy="48"
                rx="18"
                ry="13"
              />
              <path
                className="wound-cavity__gauze-edge"
                d="M33 44 Q50 38 67 44"
                fill="none"
              />
            </>
          ) : null}

          {/* Stopped: dry packing, no new blood */}
          {packed && outcome === 'stopped' ? (
            <ellipse
              className="wound-cavity__dry"
              cx="50"
              cy="48"
              rx="10"
              ry="7"
            />
          ) : null}

          {/* Ongoing: stain on packing + seep outside */}
          {packed && outcome === 'ongoing' ? (
            <>
              <ellipse
                className="wound-cavity__stain"
                cx="50"
                cy="49"
                rx="11"
                ry="8"
              />
              <ellipse
                className="wound-cavity__stain wound-cavity__stain--grow"
                cx="52"
                cy="51"
                rx="7"
                ry="5"
              />
              <path
                className="wound-cavity__seep"
                d="M58 58 Q62 66 60 74 Q58 78 56 76 Q58 70 54 62 Z"
              />
              <ellipse
                className="wound-cavity__seep-drop"
                cx="58"
                cy="78"
                rx="3"
                ry="2.2"
              />
            </>
          ) : null}
        </svg>

        {showTarget && targetStyle ? (
          <span className="wound-cavity__target" style={targetStyle} aria-hidden />
        ) : null}

        {children}
      </div>
      {hideCaption ? null : (
        <p className="wound-cavity__caption">{t(captionKey)}</p>
      )}
    </div>
  )
}
