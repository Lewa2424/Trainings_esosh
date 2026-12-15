/**
 * Shared compression-rhythm helpers (M08; reusable by M09/M10 after coordinator extract).
 * Browser measures tap timing / zone hits only — never depth, force, or recoil.
 */

export const RHYTHM_DEBOUNCE_MS = 90

export type RhythmTone = 'neutral' | 'good' | 'warn' | 'bad'

export interface RhythmPressEvent {
  at: number
  ok: boolean
  goodInterval: boolean
  intervalMs?: number
  x: number
  y: number
}

export interface RhythmSummary {
  presses: number
  accuracy: number
  rhythmRatio: number
  avgBpm: number
  goodIntervals: number
  totalIntervals: number
}

export interface RhythmPassConfig {
  targetBpm: [number, number]
  minAccuracy: number
  minRhythmRatio: number
  minPresses: number
}

/** Ignore bounce / duplicate pointer synthesis within debounce window. */
export function shouldAcceptRhythmPress(
  now: number,
  lastAcceptedAt: number | null,
  debounceMs: number = RHYTHM_DEBOUNCE_MS,
): boolean {
  if (lastAcceptedAt == null) return true
  return now - lastAcceptedAt >= debounceMs
}

export function evaluateInterval(
  deltaMs: number,
  goodIntervalMs: [number, number],
): boolean {
  return deltaMs >= goodIntervalMs[0] && deltaMs <= goodIntervalMs[1]
}

export function recentBpm(presses: RhythmPressEvent[], windowSize = 6): number | null {
  const recent = presses.slice(-windowSize)
  if (recent.length < 2) return null
  const first = recent[0].at
  const last = recent[recent.length - 1].at
  if (last <= first) return null
  return (60000 * (recent.length - 1)) / (last - first)
}

export function toneForTrainFeedback(
  ok: boolean,
  bpm: number | null,
  targetBpm: [number, number],
): RhythmTone {
  if (!ok) return 'bad'
  if (bpm == null) return 'neutral'
  if (bpm < targetBpm[0] || bpm > targetBpm[1]) return 'warn'
  return 'good'
}

export function summarizeRhythmPresses(presses: RhythmPressEvent[]): RhythmSummary {
  const count = presses.length
  const correct = presses.filter((p) => p.ok).length
  const accuracy = count ? correct / count : 0
  const intervals = presses.slice(1)
  const goodIntervals = intervals.filter((p) => p.goodInterval).length
  const totalIntervals = Math.max(0, count - 1)
  const rhythmRatio = totalIntervals > 0 ? goodIntervals / totalIntervals : 0
  const first = presses[0]?.at
  const last = presses[presses.length - 1]?.at
  const avgBpm =
    count > 1 && first != null && last != null && last > first
      ? ((count - 1) * 60000) / (last - first)
      : 0
  return {
    presses: count,
    accuracy,
    rhythmRatio,
    avgBpm,
    goodIntervals,
    totalIntervals,
  }
}

export function resolveMinPresses(
  targetPressCount: number | undefined,
  explicit?: number,
): number {
  if (explicit != null) return explicit
  if (targetPressCount != null) return Math.max(2, Math.floor(targetPressCount * 0.8))
  return 2
}

export function rhythmPassed(
  summary: RhythmSummary,
  config: RhythmPassConfig,
): boolean {
  return (
    summary.presses >= config.minPresses &&
    summary.accuracy >= config.minAccuracy &&
    summary.rhythmRatio >= config.minRhythmRatio &&
    summary.avgBpm >= config.targetBpm[0] &&
    summary.avgBpm <= config.targetBpm[1]
  )
}
