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

/** Educational pad targets — patient L/R, not viewer L/R. Draft pending visual QA. */
export const AED_PADS: AedPadDef[] = [
  {
    id: 'pad-right',
    assetId: 'aed-pad-a',
    labelKey: 'm10.pad.right',
    target: {
      id: 'upper-right',
      shape: 'ellipse',
      cx: 0.36,
      cy: 0.32,
      rx: 0.1,
      ry: 0.08,
    },
  },
  {
    id: 'pad-left',
    assetId: 'aed-pad-b',
    labelKey: 'm10.pad.left',
    target: {
      id: 'lower-left',
      shape: 'ellipse',
      // Patient left lateral — keep inside torso (object-fit contain letterbox)
      cx: 0.58,
      cy: 0.54,
      rx: 0.1,
      ry: 0.1,
    },
  },
]

/** Neighbor / distractor zones — wrong if used as sole pad target. */
export const AED_WRONG_ZONES: SceneHotspot[] = [
  {
    id: 'upper-left',
    shape: 'ellipse',
    cx: 0.58,
    cy: 0.3,
    rx: 0.09,
    ry: 0.07,
  },
  {
    id: 'abdomen',
    shape: 'ellipse',
    cx: 0.48,
    cy: 0.76,
    rx: 0.12,
    ry: 0.09,
  },
  {
    id: 'neck',
    shape: 'ellipse',
    cx: 0.48,
    cy: 0.14,
    rx: 0.07,
    ry: 0.05,
  },
]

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
