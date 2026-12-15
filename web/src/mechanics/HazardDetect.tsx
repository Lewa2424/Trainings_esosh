import { pointInHotspot } from '../engine/geometry'
import type { HazardDetectStep, SceneHotspot } from '../engine/types'
import { LayeredScene } from './LayeredScene'

interface Props {
  step: HazardDetectStep
  trainMode: boolean
  foundIds: string[]
  onMark: (regionId: string | null, point: { x: number; y: number }) => void
  onConfirm: () => void
}

function hitRegion(
  point: { x: number; y: number },
  regions: SceneHotspot[],
): SceneHotspot | undefined {
  return regions.find((r) => pointInHotspot(point.x, point.y, r))
}

export function HazardDetect({
  step,
  trainMode,
  foundIds,
  onMark,
  onConfirm,
}: Props) {
  const requiredLeft = step.requiredHazardIds.filter((id) => !foundIds.includes(id))

  return (
    <div className="hazard-detect">
      <LayeredScene
        sceneAssetId={step.sceneAssetId}
        ariaLabel="Пошук небезпек на місці події"
        onTap={(point) => {
          const hit = hitRegion(point, step.regions)
          onMark(hit?.id ?? null, point)
        }}
      >
        <svg
          className="hazard-detect__marks"
          viewBox="0 0 1 1"
          preserveAspectRatio="none"
          aria-hidden
        >
          {trainMode &&
            step.regions
              .filter((r) => step.requiredHazardIds.includes(r.id))
              .map((r) =>
                r.shape === 'ellipse' ? (
                  <ellipse
                    key={`hint-${r.id}`}
                    cx={r.cx}
                    cy={r.cy}
                    rx={r.rx}
                    ry={r.ry}
                    className="hazard-detect__hint"
                  />
                ) : (
                  <rect
                    key={`hint-${r.id}`}
                    x={r.x}
                    y={r.y}
                    width={r.w}
                    height={r.h}
                    className="hazard-detect__hint"
                  />
                ),
              )}
          {step.regions
            .filter((r) => foundIds.includes(r.id))
            .map((r) => {
              const ok = step.requiredHazardIds.includes(r.id)
              if (r.shape === 'ellipse') {
                return (
                  <ellipse
                    key={`found-${r.id}`}
                    cx={r.cx}
                    cy={r.cy}
                    rx={r.rx}
                    ry={r.ry}
                    className={ok ? 'hazard-detect__found ok' : 'hazard-detect__found bad'}
                  />
                )
              }
              return (
                <rect
                  key={`found-${r.id}`}
                  x={r.x}
                  y={r.y}
                  width={r.w}
                  height={r.h}
                  className={ok ? 'hazard-detect__found ok' : 'hazard-detect__found bad'}
                />
              )
            })}
        </svg>
      </LayeredScene>

      <div className="hazard-detect__bar">
        <span>
          Знайдено {foundIds.filter((id) => step.requiredHazardIds.includes(id)).length} /{' '}
          {step.requiredHazardIds.length}
          {step.coordinatesStatus === 'draft' ? ' · координати draft' : ''}
        </span>
        {trainMode && requiredLeft.length > 0 ? (
          <span className="hazard-detect__left">Залишилось: {requiredLeft.length}</span>
        ) : null}
        <button type="button" className="btn btn--primary" onClick={onConfirm}>
          Підтвердити огляд
        </button>
      </div>
    </div>
  )
}
