import type { AttemptResult, ProgressRecord } from '../engine/types'

/** Isolates demo progress per training package (e.g. first-aid vs future courses). */
export function getTrainingId(): string {
  const fromEnv = import.meta.env.VITE_TRAINING_ID
  if (typeof fromEnv === 'string' && fromEnv.trim()) return fromEnv.trim()
  return 'first-aid'
}

export function progressStorageKey(trainingId: string = getTrainingId()): string {
  return `esosh.progress.v1.${trainingId}`
}

/** Legacy shared key (pre-isolation). Read-only fallback for first-aid only. */
const LEGACY_KEY = 'esosh.progress.v1'

export interface ProgressStore {
  load(): ProgressRecord
  saveAttempt(result: AttemptResult): ProgressRecord
  /** Reserved for future server verification of exam results / awards */
  queueRemoteVerification?(result: AttemptResult): void
}

function empty(): ProgressRecord {
  return { attempts: [], awards: [] }
}

function parseRecord(raw: string | null): ProgressRecord {
  if (!raw) return empty()
  try {
    const parsed = JSON.parse(raw) as ProgressRecord
    return {
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      awards: Array.isArray(parsed.awards) ? parsed.awards : [],
    }
  } catch {
    return empty()
  }
}

function attemptFingerprint(result: AttemptResult): string {
  return [
    result.scenarioId,
    result.mode,
    result.startedAt,
    result.finishedAt,
    result.passed ? '1' : '0',
    result.awardId ?? '',
  ].join('|')
}

export function createLocalProgressStore(): ProgressStore {
  const key = progressStorageKey()
  return {
    load() {
      const current = parseRecord(localStorage.getItem(key))
      if (current.attempts.length > 0 || current.awards.length > 0) return current
      // One-way soft read of pre-isolation data for the first-aid package only.
      if (getTrainingId() === 'first-aid') {
        return parseRecord(localStorage.getItem(LEGACY_KEY))
      }
      return empty()
    },
    saveAttempt(result) {
      const current = this.load()
      const awards =
        result.passed && result.awardId && !current.awards.includes(result.awardId)
          ? [...current.awards, result.awardId]
          : current.awards
      const next: ProgressRecord = {
        attempts: [...current.attempts, result],
        awards,
      }
      localStorage.setItem(key, JSON.stringify(next))
      return next
    },
    queueRemoteVerification(_result) {
      // No-op in MVP. Interface reserved for ESOSH server verification later.
    },
  }
}

/**
 * Idempotently merge attempts/awards into the shared store.
 * Does not remove other modules' data and does not clear any localStorage keys.
 */
export function mergeIntoLocalProgress(incoming: {
  attempts?: AttemptResult[]
  awards?: string[]
}): ProgressRecord {
  const store = createLocalProgressStore()
  const current = store.load()
  const incomingAttempts = Array.isArray(incoming.attempts) ? incoming.attempts : []
  const incomingAwards = Array.isArray(incoming.awards) ? incoming.awards : []
  const known = new Set(current.attempts.map(attemptFingerprint))
  const attempts = [
    ...current.attempts,
    ...incomingAttempts.filter((attempt) => !known.has(attemptFingerprint(attempt))),
  ]
  const awards = [...current.awards]
  for (const awardId of incomingAwards) {
    if (awardId && !awards.includes(awardId)) awards.push(awardId)
  }
  const next: ProgressRecord = { attempts, awards }
  if (
    next.attempts.length === current.attempts.length &&
    next.awards.length === current.awards.length
  ) {
    return current
  }
  localStorage.setItem(progressStorageKey(), JSON.stringify(next))
  return next
}
