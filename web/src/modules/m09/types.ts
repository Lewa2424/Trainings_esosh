/**
 * M09 local types — portable educational model.
 * Compression session events mirror the coordinator-proposed CompressionRhythm
 * contract (see docs/qa/parallel-m08-m10/m09-shared-patch-request.md).
 */

export type M09Path = 'cycle-30-2' | 'continuous'

export type BreathOutcome = 'effective' | 'ineffective' | 'too-short' | 'too-long'

/** Proposed shared CompressionSessionEvent shape (adapter implements locally). */
export type CompressionSessionEvent =
  | {
      type: 'press'
      ok: boolean
      at: number
      intervalMs?: number
      goodInterval?: boolean
    }
  | { type: 'pause'; at: number }
  | { type: 'reset' }
  | {
      type: 'complete'
      metrics: CompressionSessionMetrics
      passed: boolean
    }

export interface CompressionSessionMetrics {
  presses: number
  accuracy: number
  rhythmRatio: number
  avgBpm: number
  goodIntervals: number
  pauseCount: number
}

export interface BreathAttemptRecord {
  holdMs: number
  outcome: BreathOutcome
  rose: boolean
  at: number
}

export interface CyclePhaseMetrics {
  compressions: CompressionSessionMetrics
  breaths: BreathAttemptRecord[]
  ventilationPauseMs: number
  resumedAfterFailedBreaths: boolean
}

export interface M09AttemptMetrics {
  path: M09Path
  cyclesCompleted: number
  targetCycles: number
  cyclePhases: CyclePhaseMetrics[]
  continuous?: CompressionSessionMetrics
  prepAirwayOk: boolean
  prepSealOk: boolean
  breathPracticeOk: boolean
  longPauseCount: number
  measuredOnly: string[]
}

/** Live HUD mirrored into the practice sidebar. */
export interface M09Hud {
  phaseLabel: string
  cycleLabel?: string
  compressions?: string
  breaths?: string
  rate?: string
  /** Train-only tempo band label for the live rate. */
  rateBand?: 'slow' | 'ok' | 'fast'
  status?: string | null
  statusTone?: 'ok' | 'warn' | 'bad' | null
}
