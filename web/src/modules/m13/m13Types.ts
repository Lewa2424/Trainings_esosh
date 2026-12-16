import type { SceneHotspot } from '../../engine/types'

/** Two practice cases: A — closed forearm fracture, B — open lower-leg fracture. */
export type M13Case = 'a' | 'b'
export type M13Limb = 'arm' | 'leg'

export interface M13ChoiceOpt {
  id: string
  labelKey: string
  assetId?: string
  /** Individual explanation shown in «Навчання» and in the exam review */
  whyKey?: string
  critical?: boolean
}

/** Area of the limb image that the learner may tap or drop onto. */
export interface M13Zone {
  zone: SceneHotspot
  whyKey?: string
  critical?: boolean
}

/** Rect in normalized image space (0..1) where an equipment layer is drawn. */
export interface M13Box {
  x: number
  y: number
  w: number
  h: number
}

export interface M13TrayItem {
  id: string
  assetId: string
  labelKey: string
  /** Set for distractors: dropping it anywhere on the limb is an error */
  whyKey?: string
}

export interface M13PlaceTarget {
  id: string
  zone: SceneHotspot
  /** Where the placed layer is drawn (snapped, not at the raw drop point) */
  box: M13Box
}

interface M13StepBase {
  id: string
  case: M13Case
  instructionKey: string
  hintKey: string
  /** Patient state shown above the scene once this step is reached */
  stateKey?: string
}

export interface M13ChoiceStep extends M13StepBase {
  kind: 'choice' | 'cards'
  options: M13ChoiceOpt[]
  correctId: string
}

export interface M13TapStep extends M13StepBase {
  kind: 'tap'
  correct: SceneHotspot[]
  wrong: M13Zone[]
  okKey: string
}

export interface M13PlaceStep extends M13StepBase {
  kind: 'place'
  layer: 'splint' | 'dressing' | 'band'
  tray: M13TrayItem[]
  targets: M13PlaceTarget[]
  wrong: M13Zone[]
  /** Hint drawn on the limb in «Навчання» only */
  okKey: string
}

export type M13Step = M13ChoiceStep | M13TapStep | M13PlaceStep

export type M13Phase = 'briefing' | 'b-intro' | 'step' | 'result'

/** Limb frames: generated for M13, background removed (see assets README). */
export const M13_LIMB: Record<M13Limb, { assetId: string; w: number; h: number }> = {
  arm: { assetId: 'm13-forearm-closed', w: 1268, h: 376 },
  leg: { assetId: 'm13-shin-open', w: 1260, h: 363 },
}

export const M13_CASE_LIMB: Record<M13Case, M13Limb> = { a: 'arm', b: 'leg' }

/** Splint lies under the limb: elbow → palm for the forearm, lower thigh → heel for the leg. */
export const M13_SPLINT_BOX: Record<M13Limb, M13Box> = {
  arm: { x: 0.11, y: 0.19, w: 0.76, h: 0.74 },
  leg: { x: 0.14, y: 0.6, w: 0.77, h: 0.39 },
}

export const M13_DRESSING_BOX: M13Box = { x: 0.466, y: 0.44, w: 0.08, h: 0.36 }

const ARM_FRACTURE: SceneHotspot = {
  id: 'fracture',
  shape: 'ellipse',
  cx: 0.38,
  cy: 0.58,
  rx: 0.075,
  ry: 0.34,
}
const ARM_HAND: SceneHotspot = { id: 'hand', shape: 'rect', x: 0.78, y: 0.05, w: 0.22, h: 0.9 }
const ARM_UPPER: SceneHotspot = { id: 'upper', shape: 'rect', x: 0.02, y: 0.05, w: 0.2, h: 0.9 }

const LEG_WOUND: SceneHotspot = {
  id: 'wound',
  shape: 'ellipse',
  cx: 0.505,
  cy: 0.6,
  rx: 0.05,
  ry: 0.3,
}
const LEG_FOOT: SceneHotspot = { id: 'foot', shape: 'rect', x: 0.84, y: 0.0, w: 0.16, h: 1 }
const LEG_KNEE: SceneHotspot = { id: 'knee', shape: 'rect', x: 0.25, y: 0.15, w: 0.12, h: 0.8 }

export const M13_STEPS: M13Step[] = [
  // ── Case A: closed forearm fracture ──
  {
    id: 'a-recognize',
    case: 'a',
    kind: 'choice',
    instructionKey: 'm13.a.recognize.instruction',
    hintKey: 'm13.a.recognize.hint',
    correctId: 'closed',
    options: [
      { id: 'open', labelKey: 'm13.a.recognize.opt.open', whyKey: 'm13.a.recognize.why.open' },
      { id: 'closed', labelKey: 'm13.a.recognize.opt.closed' },
      { id: 'bruise', labelKey: 'm13.a.recognize.opt.bruise', whyKey: 'm13.a.recognize.why.bruise' },
    ],
  },
  {
    id: 'a-action',
    case: 'a',
    kind: 'choice',
    instructionKey: 'm13.a.action.instruction',
    hintKey: 'm13.a.action.hint',
    correctId: 'support',
    options: [
      {
        id: 'straighten',
        labelKey: 'm13.action.opt.straighten',
        whyKey: 'm13.action.why.straighten',
        critical: true,
      },
      { id: 'move', labelKey: 'm13.a.action.opt.move', whyKey: 'm13.a.action.why.move' },
      { id: 'support', labelKey: 'm13.a.action.opt.support' },
      { id: 'ignore', labelKey: 'm13.a.action.opt.ignore', whyKey: 'm13.a.action.why.ignore' },
    ],
  },
  {
    id: 'a-pulse',
    case: 'a',
    kind: 'tap',
    instructionKey: 'm13.a.pulse.instruction',
    hintKey: 'm13.a.pulse.hint',
    okKey: 'm13.a.pulse.ok',
    correct: [{ id: 'radial', shape: 'rect', x: 0.69, y: 0.36, w: 0.09, h: 0.26 }],
    wrong: [
      {
        zone: { id: 'ulnar', shape: 'rect', x: 0.69, y: 0.62, w: 0.09, h: 0.26 },
        whyKey: 'm13.a.pulse.why.ulnar',
      },
      { zone: ARM_FRACTURE, whyKey: 'm13.a.pulse.why.fracture' },
      {
        zone: { id: 'elbow', shape: 'rect', x: 0.12, y: 0.1, w: 0.18, h: 0.85 },
        whyKey: 'm13.a.pulse.why.elbow',
      },
      {
        zone: { id: 'fingers', shape: 'rect', x: 0.8, y: 0.05, w: 0.2, h: 0.9 },
        whyKey: 'm13.a.pulse.why.fingers',
      },
    ],
  },
  {
    id: 'a-equipment',
    case: 'a',
    kind: 'cards',
    instructionKey: 'm13.a.equipment.instruction',
    hintKey: 'm13.a.equipment.hint',
    correctId: 'splint',
    options: [
      {
        id: 'elastic',
        assetId: 'elastic-bandage',
        labelKey: 'm13.equip.elastic',
        whyKey: 'm13.a.equipment.why.elastic',
      },
      { id: 'splint', assetId: 'm13-roll-splint', labelKey: 'm13.equip.splint' },
      {
        id: 'cold',
        assetId: 'm13-gel-pack',
        labelKey: 'm13.equip.cold',
        whyKey: 'm13.a.equipment.why.cold',
      },
      {
        id: 'shears',
        assetId: 'm13-trauma-shears',
        labelKey: 'm13.equip.shears',
        whyKey: 'm13.a.equipment.why.shears',
      },
    ],
  },
  {
    id: 'a-splint',
    case: 'a',
    kind: 'place',
    layer: 'splint',
    instructionKey: 'm13.a.splint.instruction',
    hintKey: 'm13.a.splint.hint',
    okKey: 'm13.a.splint.ok',
    tray: [{ id: 'splint', assetId: 'm13-roll-splint', labelKey: 'm13.equip.splint' }],
    targets: [
      {
        id: 'forearm',
        zone: { id: 'forearm', shape: 'rect', x: 0.26, y: 0.08, w: 0.5, h: 0.9 },
        box: M13_SPLINT_BOX.arm,
      },
    ],
    wrong: [
      { zone: ARM_HAND, whyKey: 'm13.a.splint.why.hand' },
      { zone: ARM_UPPER, whyKey: 'm13.a.splint.why.upper' },
    ],
  },
  {
    id: 'a-fix',
    case: 'a',
    kind: 'place',
    layer: 'band',
    instructionKey: 'm13.a.fix.instruction',
    hintKey: 'm13.a.fix.hint',
    okKey: 'm13.a.fix.ok',
    tray: [
      { id: 'band', assetId: 'm13-triangular-bandage', labelKey: 'm13.equip.band' },
    ],
    targets: [
      {
        id: 'above',
        zone: { id: 'above', shape: 'rect', x: 0.11, y: 0.05, w: 0.16, h: 0.92 },
        box: { x: 0.165, y: 0.19, w: 0.048, h: 0.74 },
      },
      {
        id: 'below',
        zone: { id: 'below', shape: 'rect', x: 0.47, y: 0.12, w: 0.24, h: 0.85 },
        box: { x: 0.575, y: 0.19, w: 0.048, h: 0.74 },
      },
    ],
    wrong: [
      { zone: ARM_FRACTURE, whyKey: 'm13.a.fix.why.fracture' },
      { zone: ARM_HAND, whyKey: 'm13.a.fix.why.hand' },
    ],
  },
  {
    id: 'a-recheck',
    case: 'a',
    kind: 'choice',
    instructionKey: 'm13.a.recheck.instruction',
    hintKey: 'm13.a.recheck.hint',
    stateKey: 'm13.a.recheck.state',
    correctId: 'loosen',
    options: [
      {
        id: 'tighten',
        labelKey: 'm13.a.recheck.opt.tighten',
        whyKey: 'm13.a.recheck.why.tighten',
        critical: true,
      },
      {
        id: 'wait',
        labelKey: 'm13.a.recheck.opt.wait',
        whyKey: 'm13.a.recheck.why.wait',
        critical: true,
      },
      { id: 'loosen', labelKey: 'm13.a.recheck.opt.loosen' },
      {
        id: 'remove',
        labelKey: 'm13.a.recheck.opt.remove',
        whyKey: 'm13.a.recheck.why.remove',
        critical: true,
      },
    ],
  },
  // ── Case B: open lower-leg fracture ──
  {
    id: 'b-recognize',
    case: 'b',
    kind: 'choice',
    instructionKey: 'm13.b.recognize.instruction',
    hintKey: 'm13.b.recognize.hint',
    correctId: 'open',
    options: [
      { id: 'closed', labelKey: 'm13.b.recognize.opt.closed', whyKey: 'm13.b.recognize.why.closed' },
      { id: 'wound', labelKey: 'm13.b.recognize.opt.wound', whyKey: 'm13.b.recognize.why.wound' },
      { id: 'open', labelKey: 'm13.b.recognize.opt.open' },
    ],
  },
  {
    id: 'b-action',
    case: 'b',
    kind: 'choice',
    instructionKey: 'm13.b.action.instruction',
    hintKey: 'm13.b.action.hint',
    correctId: 'bleeding',
    options: [
      {
        id: 'splint-first',
        labelKey: 'm13.b.action.opt.splintFirst',
        whyKey: 'm13.b.action.why.splintFirst',
        critical: true,
      },
      { id: 'bleeding', labelKey: 'm13.b.action.opt.bleeding' },
      {
        id: 'straighten',
        labelKey: 'm13.action.opt.straighten',
        whyKey: 'm13.action.why.straighten',
        critical: true,
      },
      { id: 'stand', labelKey: 'm13.b.action.opt.stand', whyKey: 'm13.b.action.why.stand' },
    ],
  },
  {
    id: 'b-bleeding',
    case: 'b',
    kind: 'choice',
    instructionKey: 'm13.b.bleeding.instruction',
    hintKey: 'm13.b.bleeding.hint',
    stateKey: 'm13.b.bleeding.state',
    correctId: 'cover',
    options: [
      {
        id: 'tourniquet',
        labelKey: 'm13.b.bleeding.opt.tourniquet',
        whyKey: 'm13.b.bleeding.why.tourniquet',
      },
      {
        id: 'reduce',
        labelKey: 'm13.b.bleeding.opt.reduce',
        whyKey: 'm13.b.bleeding.why.reduce',
        critical: true,
      },
      { id: 'press', labelKey: 'm13.b.bleeding.opt.press', whyKey: 'm13.b.bleeding.why.press' },
      { id: 'cover', labelKey: 'm13.b.bleeding.opt.cover' },
    ],
  },
  {
    id: 'b-dressing',
    case: 'b',
    kind: 'place',
    layer: 'dressing',
    instructionKey: 'm13.b.dressing.instruction',
    hintKey: 'm13.b.dressing.hint',
    okKey: 'm13.b.dressing.ok',
    tray: [
      {
        id: 'elastic',
        assetId: 'elastic-bandage',
        labelKey: 'm13.equip.elastic',
        whyKey: 'm13.b.dressing.why.elastic',
      },
      { id: 'dressing', assetId: 'm14-sterile-dressing', labelKey: 'm13.equip.dressing' },
    ],
    targets: [
      {
        id: 'wound',
        zone: { id: 'wound', shape: 'ellipse', cx: 0.505, cy: 0.6, rx: 0.06, ry: 0.34 },
        box: M13_DRESSING_BOX,
      },
    ],
    wrong: [
      { zone: LEG_KNEE, whyKey: 'm13.b.dressing.why.away' },
      { zone: LEG_FOOT, whyKey: 'm13.b.dressing.why.away' },
      {
        zone: { id: 'shin-above-wound', shape: 'rect', x: 0.37, y: 0.15, w: 0.07, h: 0.8 },
        whyKey: 'm13.b.dressing.why.away',
      },
      {
        zone: { id: 'shin-below-wound', shape: 'rect', x: 0.57, y: 0.2, w: 0.27, h: 0.75 },
        whyKey: 'm13.b.dressing.why.away',
      },
    ],
  },
  {
    id: 'b-pulse',
    case: 'b',
    kind: 'tap',
    instructionKey: 'm13.b.pulse.instruction',
    hintKey: 'm13.b.pulse.hint',
    okKey: 'm13.b.pulse.ok',
    correct: [
      { id: 'dorsum', shape: 'ellipse', cx: 0.89, cy: 0.38, rx: 0.045, ry: 0.2 },
      { id: 'ankle', shape: 'rect', x: 0.8, y: 0.55, w: 0.07, h: 0.38 },
    ],
    wrong: [
      {
        zone: { id: 'toes', shape: 'ellipse', cx: 0.965, cy: 0.17, rx: 0.04, ry: 0.22 },
        whyKey: 'm13.b.pulse.why.toes',
      },
      { zone: LEG_WOUND, whyKey: 'm13.b.pulse.why.wound' },
      { zone: LEG_KNEE, whyKey: 'm13.b.pulse.why.knee' },
    ],
  },
  {
    id: 'b-splint',
    case: 'b',
    kind: 'place',
    layer: 'splint',
    instructionKey: 'm13.b.splint.instruction',
    hintKey: 'm13.b.splint.hint',
    okKey: 'm13.b.splint.ok',
    tray: [{ id: 'splint', assetId: 'm13-roll-splint', labelKey: 'm13.equip.splint' }],
    targets: [
      {
        id: 'under',
        zone: { id: 'under', shape: 'rect', x: 0.18, y: 0.72, w: 0.66, h: 0.28 },
        box: M13_SPLINT_BOX.leg,
      },
    ],
    wrong: [
      { zone: LEG_WOUND, whyKey: 'm13.b.splint.why.wound', critical: false },
      {
        zone: { id: 'top', shape: 'rect', x: 0.18, y: 0.0, w: 0.66, h: 0.72 },
        whyKey: 'm13.b.splint.why.top',
      },
      { zone: LEG_FOOT, whyKey: 'm13.b.splint.why.foot' },
    ],
  },
  {
    id: 'b-fix',
    case: 'b',
    kind: 'place',
    layer: 'band',
    instructionKey: 'm13.b.fix.instruction',
    hintKey: 'm13.b.fix.hint',
    okKey: 'm13.b.fix.ok',
    tray: [
      { id: 'band', assetId: 'm13-triangular-bandage', labelKey: 'm13.equip.band' },
    ],
    targets: [
      {
        id: 'thigh',
        zone: { id: 'thigh', shape: 'rect', x: 0.1, y: 0.0, w: 0.15, h: 1 },
        box: { x: 0.17, y: 0.12, w: 0.042, h: 0.87 },
      },
      {
        id: 'upper-shin',
        zone: { id: 'upper-shin', shape: 'rect', x: 0.37, y: 0.15, w: 0.08, h: 0.85 },
        box: { x: 0.392, y: 0.36, w: 0.04, h: 0.63 },
      },
      {
        id: 'lower-shin',
        zone: { id: 'lower-shin', shape: 'rect', x: 0.58, y: 0.2, w: 0.2, h: 0.8 },
        box: { x: 0.69, y: 0.43, w: 0.04, h: 0.56 },
      },
    ],
    wrong: [
      { zone: LEG_WOUND, whyKey: 'm13.b.fix.why.wound' },
      { zone: LEG_FOOT, whyKey: 'm13.b.fix.why.foot' },
    ],
  },
  {
    id: 'b-aftercare',
    case: 'b',
    kind: 'choice',
    instructionKey: 'm13.b.aftercare.instruction',
    hintKey: 'm13.b.aftercare.hint',
    stateKey: 'm13.b.aftercare.state',
    correctId: 'observe',
    options: [
      { id: 'leave', labelKey: 'm13.b.aftercare.opt.leave', whyKey: 'm13.b.aftercare.why.leave' },
      {
        id: 'check',
        labelKey: 'm13.b.aftercare.opt.check',
        whyKey: 'm13.b.aftercare.why.check',
      },
      { id: 'observe', labelKey: 'm13.b.aftercare.opt.observe' },
      { id: 'walk', labelKey: 'm13.b.aftercare.opt.walk', whyKey: 'm13.b.aftercare.why.walk' },
    ],
  },
]

export function boxStyle(b: M13Box) {
  return {
    left: `${b.x * 100}%`,
    top: `${b.y * 100}%`,
    width: `${b.w * 100}%`,
    height: `${b.h * 100}%`,
  }
}

export function hotspotStyle(z: SceneHotspot) {
  return z.shape === 'ellipse'
    ? {
        left: `${(z.cx - z.rx) * 100}%`,
        top: `${(z.cy - z.ry) * 100}%`,
        width: `${z.rx * 200}%`,
        height: `${z.ry * 200}%`,
        borderRadius: '50%',
      }
    : {
        left: `${z.x * 100}%`,
        top: `${z.y * 100}%`,
        width: `${z.w * 100}%`,
        height: `${z.h * 100}%`,
      }
}
