export type TrainerMode = 'train' | 'exam'

/** How the module teaches — not every module is a scored trainer */
export type ScenarioKind = 'informational' | 'interactive' | 'combined'

export type CompletionKind = 'acknowledged' | 'assessed'

export type SessionPhase =
  | 'idle'
  | 'briefing'
  | 'step'
  | 'feedback'
  | 'result'
  | 'info'

export type MechanicType =
  | 'image-select'
  | 'choice-select'
  | 'hotspot'
  | 'hazard-detect'
  | 'rhythm'
  | 'breathing-observe'
  | 'hold-pressure'
  | 'drag-place'
  | 'strap-tighten'
  | 'windlass-turn'
  | 'device-secure'
  | 'time-mark'
  | 'wound-pack'
  | 'series-tap'
  | 'thrust-gesture'

/** Observed breathing pattern in primary survey */
export type BreathingPattern = 'normal' | 'absent' | 'abnormal'

export interface EllipseHotspot {
  id: string
  shape: 'ellipse'
  /** Normalized 0..1 relative to scene image */
  cx: number
  cy: number
  rx: number
  ry: number
  labelKey?: string
}

export interface RectHotspot {
  id: string
  shape: 'rect'
  /** Normalized 0..1 relative to scene image */
  x: number
  y: number
  w: number
  h: number
  labelKey?: string
}

export type SceneHotspot = EllipseHotspot | RectHotspot

export interface ImageSelectOption {
  id: string
  assetId: string
  /** Optional i18n key for accessible / visible option label */
  labelKey?: string
  /** Train-mode / review explanation when this incorrect option is chosen */
  wrongExplainKey?: string
}

export interface StepBase {
  id: string
  mechanic: MechanicType
  titleKey: string
  instructionKey: string
  hintKey?: string
  criticalOnFail?: boolean
}

export interface ImageSelectStep extends StepBase {
  mechanic: 'image-select'
  options: ImageSelectOption[]
  /** Correctness comes only from scenario config */
  correctOptionId: string
  /** Optional: several acceptable picks (e.g. hemostatic or gauze) */
  correctOptionIds?: string[]
  /** Optional working scene shown behind / above the option strip */
  contextSceneAssetId?: string
}

export interface ChoiceOption {
  id: string
  labelKey: string
  /** Train-mode explanation when this incorrect option is chosen */
  wrongExplainKey?: string
}

/** Text / dialogue choices (e.g. emergency call script). Correctness from scenario only. */
export interface ChoiceSelectStep extends StepBase {
  mechanic: 'choice-select'
  options: ChoiceOption[]
  correctOptionId: string
  /** Optional chrome image (e.g. phone frame) */
  frameAssetId?: string
  /** Optional working scene behind choices */
  contextSceneAssetId?: string
  /** Banner above options (situation message) */
  contextMessageKey?: string
  /** Hide context banner in exam (avoids spoiling visual assessment) */
  examHideContextMessage?: boolean
  /**
   * Always-visible bridge text (train + exam), e.g. before an alternate outcome.
   * Must not spoil the correct answer.
   */
  introMessageKey?: string
  /**
   * Layered TQ limb context (wound base + proximal device).
   * Prefer this over a reference frame that covers the wound.
   */
  contextLimbPhase?: 'bare' | 'placed' | 'tight' | 'secured' | 'bleeding'
  /** Educational wound-cavity fill level 0..fillCount for packing continuity */
  contextPackFill?: number
  /** Show residual bleeding cue on packing cavity context */
  contextPackBleeding?: boolean
  /** Distinct packing outcome: stopped vs ongoing (schematic) */
  contextPackBleedOutcome?: 'stopped' | 'ongoing' | 'active'
  /** Packing material look from prior kit choice */
  contextPackMaterial?: 'gauze' | 'hemostatic'
  /** Educational choking casualty state for M07 continuity */
  contextChokingState?:
    | 'partial'
    | 'full'
    | 'bent'
    | 'recovered'
    | 'unconscious'
  /** Compact equipment tray (display only — not multi-select) */
  equipmentAssetIds?: string[]
  /** Preferred: labeled kit items (same size cards, UA captions) */
  equipmentItems?: { assetId: string; labelKey: string }[]
  equipmentLabelKey?: string
  /**
   * After a correct pick, briefly show this asset (e.g. airway head-tilt result)
   * before advancing — never use unsuitable substitute art as the option itself.
   */
  successRevealAssetId?: string
  successRevealKey?: string
  /**
   * Resolve instruction/options/correctness from a prior step metric
   * (e.g. next action depends on breathing classification).
   */
  branchOn?: {
    stepId: string
    metricKey: string
    fallback: string
    variants: Record<
      string,
      {
        instructionKey?: string
        hintKey?: string
        contextMessageKey?: string
        options: ChoiceOption[]
        correctOptionId: string
        criticalOnFail?: boolean
      }
    >
  }
}

export interface HotspotStep extends StepBase {
  mechanic: 'hotspot'
  sceneAssetId: string
  regions: SceneHotspot[]
  correctRegionIds: string[]
  allowRetryInTrain?: boolean
  /** Spoken / on-screen address after a correct shoulder tap */
  successCalloutKey?: string
  /** Outcome after the check (e.g. no response) */
  successDetailKey?: string
  /** Optional close-up shown after a correct tap (before continue) */
  successRevealAssetId?: string
}

/**
 * Hold pointer on the wound to simulate direct pressure.
 * holdMs is a trainer parameter only — not a clinical duration.
 */
export interface HoldPressureStep extends StepBase {
  mechanic: 'hold-pressure'
  sceneAssetId: string
  /** Shown while holding correctly (e.g. gloved hand on gauze) */
  pressingAssetId?: string
  regions: SceneHotspot[]
  correctRegionIds: string[]
  /** Technical hold duration for the exercise UI */
  holdMs: number
  /**
   * Resolve holdMs from a prior step option (e.g. packing material).
   * Simulation ms are trainer parameters; real labels are shown separately.
   */
  holdMsFromPrior?: {
    stepId: string
    metricKey: string
    map: Record<string, number>
    fallbackMs: number
  }
  /** Real-world duration labels keyed by prior option id */
  realDurationFromPrior?: {
    stepId: string
    metricKey: string
    map: Record<string, string>
    fallbackKey: string
  }
  /** Resolved real-duration i18n key (set by runner or static) */
  realDurationLabelKey?: string
  /** Notice that trainer time is accelerated (i18n key) */
  timeScaleNoticeKey?: string
  /**
   * Compact duration panel (real + sim). Prefer over separate notice blocks.
   * Keys resolve via realDurationFromPrior map to panel variant ids.
   */
  durationPanel?: {
    titleKey: string
    noteKey: string
    /** variant id → real / sim value keys */
    variants: Record<
      string,
      { realValueKey: string; simValueKey: string }
    >
    fallbackVariant: string
  }
  /** Resolved duration panel variant (set by runner) */
  durationPanelVariant?: string
  /**
   * When set, render educational wound cavity instead of scene photo.
   * 0..N fill level for packing continuity.
   */
  cavityFill?: number
  cavityFillCount?: number
  /** Packing material look inside cavity during pressure */
  cavityMaterial?: 'gauze' | 'hemostatic'
  /** Require «Далі» after success so the learner can inspect the result */
  awaitContinue?: boolean
  allowRetryInTrain?: boolean
  holdHintKey?: string
  releaseWarnKey?: string
  successResultKey?: string
}

/** Drag a dressing/bandage onto the wound target zone. */
export interface DragPlaceStep extends StepBase {
  mechanic: 'drag-place'
  sceneAssetId: string
  /** Scene after successful placement */
  successSceneAssetId: string
  itemAssetId: string
  itemLabelKey: string
  target: SceneHotspot
  allowRetryInTrain?: boolean
  wrongPlaceKey?: string
  /** How to interact (shown in exam without revealing the target) */
  controlHintKey?: string
  /** Short train cue under the item (drag / tap) */
  trainCueKey?: string
  /**
   * Train-only calibrated distance guide (educational model units, not raw pixels).
   * Marks are normalized 0..1 along the limb axis used in the scenario art.
   */
  trainScale?: {
    woundCy: number
    jointCy: number
    correctBandCy: number
    woundLabelKey: string
    jointLabelKey: string
    distanceLabelKey: string
  }
  /**
   * After correct placement keep a layered limb scene (wound visible, device proximal)
   * instead of swapping to a reference frame that may cover the wound.
   */
  successLimbPhase?: 'placed' | 'tight' | 'secured' | 'bleeding'
  /** Require «Далі» before advancing so the learner can inspect the result */
  awaitContinue?: boolean
}

/** Pull free strap end until snug (visual state change). */
export interface StrapTightenStep extends StepBase {
  mechanic: 'strap-tighten'
  sceneAssetId: string
  successSceneAssetId?: string
  allowRetryInTrain?: boolean
  pullHintKey?: string
  /** Normalized pull distance (0..1 of frame diagonal) to complete */
  pullThreshold?: number
  awaitContinue?: boolean
  /** Use layered proximal TQ on wound base */
  useLimbStage?: boolean
}

/**
 * Rotate windlass until virtual bleeding stops.
 * Completion is scene-state based — not a fixed clinical turn count.
 */
export interface WindlassTurnStep extends StepBase {
  mechanic: 'windlass-turn'
  sceneAssetId: string
  /** Optional frame after occlusion (same limb / angle) */
  successSceneAssetId?: string
  allowRetryInTrain?: boolean
  turningHintKey?: string
  doneHintKey?: string
  /** User rotation progress 0..1 required to stop bleeding */
  stopProgress?: number
  awaitContinue?: boolean
  useLimbStage?: boolean
}

/** Lock windlass in the clip / securement. */
export interface DeviceSecureStep extends StepBase {
  mechanic: 'device-secure'
  sceneAssetId: string
  successSceneAssetId?: string
  target: SceneHotspot
  allowRetryInTrain?: boolean
  controlHintKey?: string
  trainCueKey?: string
  wrongKey?: string
  awaitContinue?: boolean
  useLimbStage?: boolean
}

/**
 * Record application time shown on a training clock.
 * Correct value comes from scenario event time (not auto-filled in exam).
 */
export interface TimeMarkStep extends StepBase {
  mechanic: 'time-mark'
  sceneAssetId?: string
  allowRetryInTrain?: boolean
  clockHintKey?: string
  successMarkKey?: string
}

/**
 * Observe chest motion ≤10s, then classify breathing.
 * User evaluates the casualty — not a chest hotspot tap.
 */
export interface BreathingObserveStep extends StepBase {
  mechanic: 'breathing-observe'
  sceneAssetId: string
  /** Hard cap for the observation window */
  durationMs: number
  /** Pattern shown in exam (and default in train) */
  examPattern: BreathingPattern
  /** Train may switch demos among these */
  trainPatterns?: BreathingPattern[]
  options: ChoiceOption[]
  explainKeys?: Partial<Record<BreathingPattern, string>>
  demoBadgeKey?: string
  checkButtonKey?: string
}

/** Find all required hazards on a scene (multi-select). Distractors optional. */
export interface HazardDetectStep extends StepBase {
  mechanic: 'hazard-detect'
  sceneAssetId: string
  regions: SceneHotspot[]
  requiredHazardIds: string[]
  distractorIds?: string[]
  /** Draft coordinates pending visual QA / expert scene approval */
  coordinatesStatus: 'draft' | 'verified'
  minRequiredFound: number
  allowFalseMarksInTrain?: boolean
}

export interface RhythmStep extends StepBase {
  mechanic: 'rhythm'
  sceneAssetId: string
  requireRegionId: string
  regions: SceneHotspot[]
  /**
   * Max wall-clock for the drill (safety ceiling).
   * When `targetPressCount` is set, completion prefers reaching that count.
   */
  durationMs: number
  /** Prefer count-based drills (e.g. 30). Draft educational length — not a clinical norm. */
  targetPressCount?: number
  targetBpm: [number, number]
  goodIntervalMs: [number, number]
  minAccuracy: number
  minRhythmRatio: number
  /** Minimum accepted presses to pass (draft). Defaults to max(2, ~80% of target). */
  minPresses?: number
}

/**
 * Sequential wound-cavity packing (drag / tap-to-place strips).
 * Fill count is a simulator parameter — not a clinical norm.
 */
export interface WoundPackStep extends StepBase {
  mechanic: 'wound-pack'
  /** How many successful placements fill the cavity */
  fillCount: number
  itemAssetId: string
  itemLabelKey: string
  /**
   * Resolve packing item from prior kit choice (hemostatic vs gauze).
   */
  itemFromPrior?: {
    stepId: string
    metricKey: string
    map: Record<string, { assetId: string; labelKey: string; material: 'gauze' | 'hemostatic' }>
    fallback: { assetId: string; labelKey: string; material: 'gauze' | 'hemostatic' }
  }
  /** Visual packing material inside the cavity schematic */
  packingMaterial?: 'gauze' | 'hemostatic'
  target: SceneHotspot
  allowRetryInTrain?: boolean
  wrongPlaceKey?: string
  controlHintKey?: string
  trainCueKey?: string
  awaitContinue?: boolean
  successResultKey?: string
  /** Optional photo under the educational SVG cavity */
  baseSceneAssetId?: string
}

/**
 * Sequential taps in an anatomical zone (e.g. back blows between scapulae).
 * Count is a trainer parameter — not a clinical force measure.
 */
export interface SeriesTapStep extends StepBase {
  mechanic: 'series-tap'
  /** Built-in educational schematic */
  schematic: 'back-blows'
  /** Character / anatomical photo under the interactive layer */
  sceneAssetId?: string
  /** Optional rescuer-hand overlay shown on each successful tap */
  handAssetId?: string
  regions: SceneHotspot[]
  correctRegionIds: string[]
  maxCount: number
  /** Optional early clearance after N correct taps */
  clearAfterCount?: number
  /** State after finishing the series without early clear */
  endState: 'cleared' | 'obstructed'
  allowRetryInTrain?: boolean
  awaitContinue?: boolean
  counterLabelKey?: string
  wrongPlaceKey?: string
  successResultKey?: string
  clearedResultKey?: string
  obstructedResultKey?: string
}

/**
 * Inward-and-upward gesture series for abdominal thrusts.
 */
export interface ThrustGestureStep extends StepBase {
  mechanic: 'thrust-gesture'
  schematic: 'abdominal'
  /** Working pose photo (rescuer + casualty) */
  sceneAssetId?: string
  /** Shown when airway clears — visual state change, not text alone */
  clearedSceneAssetId?: string
  maxCount: number
  clearAfterCount?: number
  endState: 'cleared' | 'obstructed'
  allowRetryInTrain?: boolean
  awaitContinue?: boolean
  counterLabelKey?: string
  trainCueKey?: string
  controlHintKey?: string
  successResultKey?: string
  clearedResultKey?: string
  obstructedResultKey?: string
}

export type ScenarioStep =
  | ImageSelectStep
  | ChoiceSelectStep
  | HotspotStep
  | HazardDetectStep
  | RhythmStep
  | BreathingObserveStep
  | HoldPressureStep
  | DragPlaceStep
  | StrapTightenStep
  | WindlassTurnStep
  | DeviceSecureStep
  | TimeMarkStep
  | WoundPackStep
  | SeriesTapStep
  | ThrustGestureStep

export interface ScenarioOverlay {
  assetId: string
  /** Normalized placement of overlay on scene */
  x?: number
  y?: number
  w?: number
  h?: number
}

export interface ScenarioScoring {
  version: string
  awardId: string
  /** i18n key for demo award label (not CPR-specific) */
  awardLabelKey?: string
  passRequiresNoCritical: boolean
  /** If true, train practice never grants the catalog award */
  awardOnlyInExam?: boolean
}

/** Per-scenario chrome — never inherit CPR defaults silently */
export interface ScenarioUi {
  /** Idle / briefing preview images (required for interactive modules) */
  previewAssetIds: string[]
  /** Show compression rate / tap count / rhythm meter / countdown */
  showRhythmMetrics?: boolean
  /** Show hazard-found counter in the side panel */
  showHazardMetrics?: boolean
  /** Show generic step progress N/M */
  showStepProgress?: boolean
}

export interface InfoSectionItem {
  /** Optional bold lead (e.g. the prohibited action) before the text */
  leadKey?: string
  textKey: string
}

export interface InfoSection {
  titleKey: string
  bodyKey: string
  /** Optional list rendered after the body paragraph */
  items?: InfoSectionItem[]
  /** Render `items` as a numbered sequence */
  ordered?: boolean
  /** Optional paragraph after the list */
  noteKey?: string
  /** Optional illustration placed beside the section text */
  figure?: {
    assetId: string
    captionKey?: string
    /** Display width cap (CSS px) — keeps low-resolution frames from being upscaled */
    maxWidth: number
  }
  /** `memo` — highlighted summary card */
  tone?: 'memo'
}

/** Structured reading material for informational / combined modules */
export interface InformationalContent {
  /** Raster/SVG hero; omit when using a structured visual */
  heroAssetId?: string
  /**
   * Built-in informational illustration (HTML/CSS/SVG).
   * Used when a static asset would be an empty frame or unsuitable.
   */
  visual?:
    | 'emergency-call'
    | 'tourniquet-parts'
    | 'wound-packing-materials'
    | 'airway-obstruction'
  sections: InfoSection[]
  /** `stacked` — single reading column (for text-led modules with in-section figures) */
  layout?: 'stacked'
  /** i18n key for the acknowledge CTA */
  acknowledgeKey?: string
  /** Demo progress id for «ознайомився» (not an exam badge) */
  acknowledgmentId?: string
  acknowledgmentLabelKey?: string
}

export interface Scenario {
  id: string
  version: string
  contentVersion: string
  scoringVersion: string
  assetKitVersion: string
  localeDefault: 'uk'
  titleKey: string
  subtitleKey: string
  disclaimerKey: string
  /** Determines shell: reading vs trainer vs reading+practice */
  kind: ScenarioKind
  modes: TrainerMode[]
  reviewStatus: 'draft' | 'medical-reviewed'
  /** Required for informational and combined */
  info?: InformationalContent
  /** Empty for pure informational modules */
  steps: ScenarioStep[]
  /** Required when steps are assessed */
  scoring?: ScenarioScoring
  /** Required for interactive / combined practice UI */
  ui?: ScenarioUi
}

export interface AssessmentEvent {
  stepId: string
  type: string
  ok: boolean
  critical?: boolean
  meta?: Record<string, number | string | boolean>
  at: number
}

export interface StepResult {
  stepId: string
  passed: boolean
  criticalError: boolean
  metrics: Record<string, number | string | boolean>
}

export interface AttemptResult {
  scenarioId: string
  scenarioVersion: string
  scoringVersion: string
  mode: TrainerMode
  /** acknowledged = reading done; assessed = trainer attempt */
  completionKind: CompletionKind
  passed: boolean
  criticalErrors: number
  steps: StepResult[]
  awardId?: string
  startedAt: number
  finishedAt: number
}

export interface ProgressRecord {
  attempts: AttemptResult[]
  awards: string[]
}
