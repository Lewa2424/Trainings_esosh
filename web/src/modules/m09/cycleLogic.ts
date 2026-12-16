/**
 * Pure educational rules for M09 ventilation / 30:2 cycle.
 * Medical status: draft — thresholds are trainer parameters, not clinical norms.
 */

import type { BreathOutcome, CompressionSessionMetrics } from './types'

/** Target hold for one virtual breath (educational ≈ 1 s). */
export const BREATH_TARGET_MS = 1000
/** Minimum hold before conditional chest-rise animation. */
export const BREATH_MIN_RISE_MS = 700
/** Upper soft bound for educational «not excessive» hold cue. */
export const BREATH_MAX_GOOD_MS = 1400
/** MOZ №441: 10 s is the compression-pause budget, not the time allowed for two breaths. The timer measures the whole pause. */
export const VENTILATION_PAUSE_BUDGET_MS = 10_000
/** Compressions per adult 30:2 cycle (educational count). */
export const COMPRESSIONS_PER_CYCLE = 30
/** Breaths per cycle. */
export const BREATHS_PER_CYCLE = 2
/** Minimum sequential cycles in the exercise (not a stop-CPR recommendation). */
export const TARGET_CYCLES = 2
/** Continuous-compressions educational volume ≈ two cycles without breaths. */
export const CONTINUOUS_TARGET_PRESSES = COMPRESSIONS_PER_CYCLE * TARGET_CYCLES

/** Draft rhythm band aligned with M08 / MOZ adult CPR. */
export const TARGET_BPM: [number, number] = [100, 120]
export const GOOD_INTERVAL_MS: [number, number] = [500, 600]

export function classifyBreathHold(holdMs: number): BreathOutcome {
  if (holdMs < BREATH_MIN_RISE_MS) return 'too-short'
  if (holdMs > BREATH_MAX_GOOD_MS) return 'too-long'
  return 'effective'
}

export function breathProducesRise(holdMs: number): boolean {
  return holdMs >= BREATH_MIN_RISE_MS
}

export function breathAttemptOutcome(holdMs: number): {
  outcome: BreathOutcome
  rose: boolean
} {
  const rose = breathProducesRise(holdMs)
  if (!rose) return { outcome: 'ineffective', rose: false }
  return { outcome: classifyBreathHold(holdMs), rose: true }
}

export function emptyCompressionMetrics(): CompressionSessionMetrics {
  return {
    presses: 0,
    accuracy: 0,
    rhythmRatio: 0,
    avgBpm: 0,
    goodIntervals: 0,
    pauseCount: 0,
  }
}

export function summarizePressIntervals(
  presses: Array<{ ok: boolean; at: number; goodInterval?: boolean }>,
): CompressionSessionMetrics {
  const n = presses.length
  if (n === 0) return emptyCompressionMetrics()
  const okCount = presses.filter((p) => p.ok).length
  const intervalFlags = presses
    .slice(1)
    .map((p) => Boolean(p.goodInterval))
  const goodIntervals = intervalFlags.filter(Boolean).length
  const rhythmRatio =
    intervalFlags.length === 0 ? 0 : goodIntervals / intervalFlags.length
  let avgBpm = 0
  if (n > 1) {
    const span = presses[n - 1].at - presses[0].at
    avgBpm = span > 0 ? (60_000 * (n - 1)) / span : 0
  }
  return {
    presses: n,
    accuracy: okCount / n,
    rhythmRatio,
    avgBpm,
    goodIntervals,
    pauseCount: 0,
  }
}

export type RateBand = 'slow' | 'ok' | 'fast'

export function rateBand(bpm: number): RateBand {
  if (bpm < TARGET_BPM[0]) return 'slow'
  if (bpm > TARGET_BPM[1]) return 'fast'
  return 'ok'
}

export function avgRateInRange(metrics: CompressionSessionMetrics): boolean {
  return rateBand(metrics.avgBpm) === 'ok'
}

export function compressionPhasePassed(
  metrics: CompressionSessionMetrics,
  targetPresses: number,
  exam: boolean,
): boolean {
  if (metrics.presses < targetPresses) return false
  if (!avgRateInRange(metrics)) return false
  if (!exam) return metrics.accuracy >= 0.7
  return metrics.accuracy >= 0.85 && metrics.rhythmRatio >= 0.55
}

/**
 * After two ineffective ventilation attempts within a cycle,
 * resume compressions (do not keep trying breaths).
 */
export function shouldResumeCompressionsAfterFailedBreaths(
  ineffectiveAttempts: number,
): boolean {
  return ineffectiveAttempts >= BREATHS_PER_CYCLE
}

export function ventilationPauseExceeded(pauseMs: number): boolean {
  return pauseMs > VENTILATION_PAUSE_BUDGET_MS
}
