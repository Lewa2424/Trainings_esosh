import type { EllipseHotspot, RectHotspot, SceneHotspot } from './types'

/** Point in normalized image space (0..1). Same criteria on mobile and desktop. */
export function pointInEllipse(
  x: number,
  y: number,
  region: EllipseHotspot,
): boolean {
  const dx = (x - region.cx) / region.rx
  const dy = (y - region.cy) / region.ry
  return dx * dx + dy * dy <= 1
}

export function pointInRect(
  x: number,
  y: number,
  region: RectHotspot,
): boolean {
  return (
    x >= region.x &&
    x <= region.x + region.w &&
    y >= region.y &&
    y <= region.y + region.h
  )
}

export function pointInHotspot(
  x: number,
  y: number,
  region: SceneHotspot,
): boolean {
  return region.shape === 'ellipse'
    ? pointInEllipse(x, y, region)
    : pointInRect(x, y, region)
}

export function clientPointToNormalized(
  clientX: number,
  clientY: number,
  element: HTMLElement,
): { x: number; y: number } {
  const rect = element.getBoundingClientRect()
  const x = (clientX - rect.left) / rect.width
  const y = (clientY - rect.top) / rect.height
  return {
    x: Math.min(1, Math.max(0, x)),
    y: Math.min(1, Math.max(0, y)),
  }
}
