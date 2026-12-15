import type { CSSProperties, ReactNode, Ref } from 'react'
import { resolveAssetSrc } from '../assets/characterKit'
import { t } from '../content/i18n'

interface Props {
  /** 0 = empty cavity … fillCount = packed */
  fillLevel: number
  fillCount?: number
  showBleed?: boolean
  bleedOpacity?: number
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
 * Educational axillary-region wound cavity with sequential gauze layers.
 * Schematic on purpose — photo assets are not anatomically axillary.
 */
export function WoundCavityStage({
  fillLevel,
  fillCount = 4,
  showBleed = true,
  bleedOpacity,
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
  const bleed =
    bleedOpacity ??
    (level >= fillCount ? 0.12 : Math.max(0.2, 0.85 - level * 0.18))

  return (
    <div className={['wound-cavity', className].filter(Boolean).join(' ')}>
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
          {/* Skin field */}
          <rect className="wound-cavity__skin" x="4" y="8" width="92" height="84" rx="10" />
          {/* Soft tissue around cavity */}
          <ellipse className="wound-cavity__rim" cx="50" cy="48" rx="28" ry="22" />
          {/* Open cavity */}
          <ellipse className="wound-cavity__hole" cx="50" cy="48" rx="20" ry="15" />

          {showBleed ? (
            <ellipse
              className="wound-cavity__bleed"
              cx="50"
              cy="52"
              rx="16"
              ry="11"
              style={{ opacity: bleed }}
            />
          ) : null}

          {/* Continuous gauze strip layers */}
          {level >= 1 ? (
            <path
              className="wound-cavity__gauze"
              d="M34 48 C38 40, 62 40, 66 48 C62 44, 38 44, 34 48 Z"
            />
          ) : null}
          {level >= 2 ? (
            <path
              className="wound-cavity__gauze"
              d="M32 50 C40 36, 60 36, 68 50 C60 42, 40 42, 32 50 Z"
            />
          ) : null}
          {level >= 3 ? (
            <path
              className="wound-cavity__gauze"
              d="M30 52 C42 34, 58 34, 70 52 C58 40, 42 40, 30 52 Z"
            />
          ) : null}
          {level >= 4 ? (
            <>
              <ellipse className="wound-cavity__gauze wound-cavity__gauze--full" cx="50" cy="48" rx="18" ry="13" />
              <path
                className="wound-cavity__gauze-edge"
                d="M33 44 Q50 38 67 44"
                fill="none"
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
