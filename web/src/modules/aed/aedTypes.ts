import type { SceneHotspot, TrainerMode } from '../../engine/types'

/** Local AED flow phases — not shared MechanicType. */
export type AedPhase =
  | 'briefing'
  | 'power'
  | 'chest-prep'
  | 'pads'
  | 'clear-before-analysis'
  | 'analysis'
  | 'decision'
  | 'shock'
  | 'cpr-resume'
  | 'result'

export type DeviceOutcome = 'shock-advised' | 'no-shock'

export type AedPadId = 'pad-right' | 'pad-left'

export interface AedPadDef {
  id: AedPadId
  assetId: string
  labelKey: string
  /** Correct target on patient (anatomical) */
  target: SceneHotspot
}

/**
 * Educational pad targets — patient L/R, not viewer L/R. Draft pending expert review.
 * Normalized to the `aed-bare-chest-top` image itself (274×341); `.aed-pads__frame`
 * uses that exact aspect ratio, so frame == image (no letterbox).
 * Landmarks in that image: sternum x≈0.50, clavicles y≈0.37, nipples (0.32|0.68, 0.53),
 * torso/arm boundary at y≈0.62 x≈0.23|0.77, navel (0.50, 0.79).
 */
export const AED_PADS: AedPadDef[] = [
  {
    id: 'pad-right',
    assetId: 'aed-pad-a',
    labelKey: 'm10.pad.right',
    target: {
      // Below the right clavicle, right of the sternum, above the nipple
      id: 'upper-right',
      shape: 'ellipse',
      cx: 0.37,
      cy: 0.44,
      rx: 0.095,
      ry: 0.065,
    },
  },
  {
    id: 'pad-left',
    assetId: 'aed-pad-b',
    labelKey: 'm10.pad.left',
    target: {
      // Patient left side below the armpit, lateral to and below the nipple
      id: 'lower-left',
      shape: 'ellipse',
      cx: 0.715,
      cy: 0.63,
      rx: 0.075,
      ry: 0.085,
    },
  },
]

/** Neighbor / distractor zones — wrong if used as sole pad target. */
export const AED_WRONG_ZONES: SceneHotspot[] = [
  {
    // Mirror of the correct right-pad zone on the patient's left upper chest
    id: 'upper-left',
    shape: 'ellipse',
    cx: 0.63,
    cy: 0.44,
    rx: 0.08,
    ry: 0.06,
  },
  {
    id: 'abdomen',
    shape: 'ellipse',
    cx: 0.5,
    cy: 0.77,
    rx: 0.13,
    ry: 0.075,
  },
  {
    id: 'neck',
    shape: 'ellipse',
    cx: 0.5,
    cy: 0.3,
    rx: 0.07,
    ry: 0.055,
  },
]

/** Centre of a pad target — where the placed electrode is drawn. */
export function padTargetCenter(pad: AedPadDef): { x: number; y: number } {
  const tg = pad.target
  return tg.shape === 'ellipse'
    ? { x: tg.cx, y: tg.cy }
    : { x: tg.x + tg.w / 2, y: tg.y + tg.h / 2 }
}

/** Short CPR resume fragment — trainer duration, not a clinical 2-minute cycle. */
export const AED_CPR_FRAGMENT = {
  sceneAssetId: 'chest-closeup',
  requireRegionId: 'sternum-lower',
  regions: [
    {
      id: 'sternum-lower',
      shape: 'ellipse' as const,
      cx: 0.5,
      cy: 0.58,
      rx: 0.12,
      ry: 0.18,
    },
  ],
  /** Short educational segment (~10 s / ~15 presses target) */
  durationMs: 10000,
  targetBpm: [100, 120] as [number, number],
  goodIntervalMs: [500, 600] as [number, number],
  minAccuracy: 0.75,
  minRhythmRatio: 0.55,
  minPresses: 8,
}

export interface AedStepMetric {
  stepId: string
  passed: boolean
  criticalError: boolean
  metrics: Record<string, number | string | boolean>
}

export interface AedSessionConfig {
  mode: TrainerMode
  deviceOutcome: DeviceOutcome
}
