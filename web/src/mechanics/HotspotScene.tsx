import { useRef, type PointerEvent as ReactPointerEvent } from 'react'
import { resolveAssetSrc } from '../assets/characterKit'
import { clientPointToNormalized, pointInHotspot } from '../engine/geometry'
import type { SceneHotspot } from '../engine/types'

interface Props {
  sceneAssetId: string
  regions: SceneHotspot[]
  showHintRegion?: boolean
  marker?: { x: number; y: number } | null
  pulse?: { x: number; y: number; ok: boolean } | null
  onTap: (point: { x: number; y: number }, hitIds: string[]) => void
}

export function HotspotScene({
  sceneAssetId,
  regions,
  showHintRegion,
  marker,
  pulse,
  onTap,
}: Props) {
  const frameRef = useRef<HTMLDivElement>(null)

  function handlePointer(e: ReactPointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0) return
    const el = frameRef.current
    if (!el) return
    e.preventDefault()
    const p = clientPointToNormalized(e.clientX, e.clientY, el)
    const hitIds = regions
      .filter((r) => pointInHotspot(p.x, p.y, r))
      .map((r) => r.id)
    onTap(p, hitIds)
  }

  return (
    <div className="hotspot-scene">
      <div
        className={[
          'hotspot-scene__frame',
          pulse ? 'is-pressing' : '',
          pulse?.ok === false ? 'is-press-miss' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        ref={frameRef}
        onPointerDown={handlePointer}
        role="button"
        tabIndex={0}
        aria-label="Інтерактивна сцена. Натисніть на потрібну зону."
      >
        <img
          className="hotspot-scene__img"
          src={resolveAssetSrc(sceneAssetId)}
          alt=""
          draggable={false}
        />
        <svg
          className="hotspot-scene__overlay"
          viewBox="0 0 1 1"
          preserveAspectRatio="none"
          aria-hidden
        >
          {showHintRegion &&
            regions.map((r) =>
              r.shape === 'ellipse' ? (
                <ellipse
                  key={r.id}
                  cx={r.cx}
                  cy={r.cy}
                  rx={r.rx}
                  ry={r.ry}
                  className="hotspot-hint"
                />
              ) : (
                <rect
                  key={r.id}
                  x={r.x}
                  y={r.y}
                  width={r.w}
                  height={r.h}
                  className="hotspot-hint"
                />
              ),
            )}
          {marker && (
            <g transform={`translate(${marker.x} ${marker.y})`}>
              <circle r={0.03} className="hotspot-marker" />
              <path
                d="M -0.05 0 H 0.05 M 0 -0.05 V 0.05"
                className="hotspot-cross"
              />
            </g>
          )}
          {pulse && (
            <circle
              cx={pulse.x}
              cy={pulse.y}
              r={0.05}
              className={pulse.ok ? 'hotspot-pulse ok' : 'hotspot-pulse bad'}
            />
          )}
        </svg>
      </div>
    </div>
  )
}
