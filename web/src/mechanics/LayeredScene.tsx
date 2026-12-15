import { useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { resolveAssetSrc } from '../assets/characterKit'
import { clientPointToNormalized } from '../engine/geometry'
import type { ScenarioOverlay } from '../engine/types'

interface Props {
  sceneAssetId: string
  overlays?: ScenarioOverlay[]
  ariaLabel?: string
  children?: ReactNode
  onTap?: (point: { x: number; y: number }) => void
}

/** Background scene + optional transparent layers. Tap coords are normalized 0..1. */
export function LayeredScene({
  sceneAssetId,
  overlays = [],
  ariaLabel = 'Інтерактивна сцена',
  children,
  onTap,
}: Props) {
  const frameRef = useRef<HTMLDivElement>(null)

  function handlePointer(e: ReactPointerEvent<HTMLDivElement>) {
    if (!onTap || !e.isPrimary || e.button !== 0) return
    const el = frameRef.current
    if (!el) return
    e.preventDefault()
    onTap(clientPointToNormalized(e.clientX, e.clientY, el))
  }

  return (
    <div className="layered-scene">
      <div
        className="layered-scene__frame"
        ref={frameRef}
        onPointerDown={handlePointer}
        role={onTap ? 'button' : undefined}
        tabIndex={onTap ? 0 : undefined}
        aria-label={ariaLabel}
      >
        <img
          className="layered-scene__bg"
          src={resolveAssetSrc(sceneAssetId)}
          alt=""
          draggable={false}
        />
        {overlays.map((layer) => (
          <img
            key={layer.assetId}
            className="layered-scene__overlay-img"
            src={resolveAssetSrc(layer.assetId)}
            alt=""
            draggable={false}
            style={{
              left: `${(layer.x ?? 0) * 100}%`,
              top: `${(layer.y ?? 0) * 100}%`,
              width: layer.w != null ? `${layer.w * 100}%` : undefined,
              height: layer.h != null ? `${layer.h * 100}%` : undefined,
            }}
          />
        ))}
        {children}
      </div>
    </div>
  )
}
