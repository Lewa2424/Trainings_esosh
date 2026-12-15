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
 * Working-scene asset after the step is completed.
 * Frames are the best available from the M07–11 pack; gaps are in asset-backlog.
 */
export const M11_SCENE_AFTER: Record<
  Exclude<M11Phase, 'briefing' | 'result'>,
  string
> = {
  indicate: 'recovery-supine-reference',
  'near-arm': 'recovery-arm-position-a',
  'far-arm': 'recovery-arm-position-a',
  'far-leg': 'recovery-knee-bent',
  roll: 'recovery-side-position-a',
  stabilize: 'recovery-side-position-a',
  airway: 'recovery-side-position-a',
  observe: 'recovery-side-position-a',
  deterioration: 'recovery-supine-reference',
}

/** Natural sizes of recovery frames — scene frame uses exact aspect (no letterbox). */
export const M11_SCENE_NATURAL: Record<string, { w: number; h: number }> = {
  'recovery-supine-reference': { w: 249, h: 60 },
  'recovery-arm-position-a': { w: 1906, h: 577 },
  'recovery-arm-position-b': { w: 745, h: 206 },
  'recovery-knee-bent': { w: 1417, h: 497 },
  'recovery-side-position-a': { w: 243, h: 72 },
  'recovery-side-position-b': { w: 262, h: 68 },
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
