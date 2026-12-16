/** Local M11 practice phases — recovery position sequence. */
export type M11Phase =
  | 'briefing'
  | 'indicate'
  | 'near-arm'
  | 'far-arm'
  | 'far-leg'
  | 'roll'
  | 'stabilize'
  | 'airway'
  | 'observe'
  | 'deterioration'
  | 'result'

export type M11ChoiceKind = 'text' | 'image'

export interface M11ChoiceOpt {
  id: string
  labelKey: string
  assetId?: string
  wrongExplainKey?: string
  /** Critical medical error in exam if chosen */
  critical?: boolean
}

/**
 * Working-scene asset after the step is completed (M11 v03 sequence set).
 * Each frame keeps the limb positions achieved by all previous steps.
 */
export const M11_SCENE_AFTER: Record<
  Exclude<M11Phase, 'briefing' | 'result'>,
  string
> = {
  indicate: 'm11-supine-reference',
  'near-arm': 'm11-arm-position-a',
  'far-arm': 'm11-far-hand-cheek',
  'far-leg': 'm11-knee-bent',
  roll: 'm11-turned',
  stabilize: 'm11-stabilized',
  airway: 'm11-airway-open',
  observe: 'm11-airway-open',
  deterioration: 'm11-airway-open',
}

/**
 * Natural sizes of M11 frames. All frames share one camera framing and the same
 * crop band, so equal display width gives the person an equal scale.
 */
const M11_FRAME = { w: 1344, h: 533 }
export const M11_SCENE_NATURAL: Record<string, { w: number; h: number }> = {
  'm11-supine-reference': { w: 1672, h: 663 },
  'm11-arm-position-a': M11_FRAME,
  'm11-arm-position-b': M11_FRAME,
  'm11-far-hand-cheek': M11_FRAME,
  'm11-knee-bent': M11_FRAME,
  'm11-turned': M11_FRAME,
  'm11-prone-wrong': M11_FRAME,
  'm11-stabilized': M11_FRAME,
  'm11-leg-unstable': M11_FRAME,
  'm11-airway-open': M11_FRAME,
  'm11-chin-down': M11_FRAME,
  'm11-hand-covering-mouth': M11_FRAME,
}

export const M11_PHASE_ORDER: Exclude<M11Phase, 'briefing' | 'result'>[] = [
  'indicate',
  'near-arm',
  'far-arm',
  'far-leg',
  'roll',
  'stabilize',
  'airway',
  'observe',
  'deterioration',
]
