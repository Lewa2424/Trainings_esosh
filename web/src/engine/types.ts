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
  allowRetryInTrain?: boolean
  holdHintKey?: string
  releaseWarnKey?: string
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
  durationMs: number
  targetBpm: [number, number]
  goodIntervalMs: [number, number]
  minAccuracy: number
  minRhythmRatio: number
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

export interface InfoSection {
  titleKey: string
  bodyKey: string
}

/** Structured reading material for informational / combined modules */
export interface InformationalContent {
  /** Raster/SVG hero; omit when using a structured visual */
  heroAssetId?: string
  /**
   * Built-in informational illustration (HTML/CSS/SVG).
   * Used when a static asset would be an empty frame or unsuitable.
   */
  visual?: 'emergency-call'
  sections: InfoSection[]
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
