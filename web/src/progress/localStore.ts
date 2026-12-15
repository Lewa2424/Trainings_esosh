import type { AttemptResult, ProgressRecord } from '../engine/types'

const KEY = 'esosh.progress.v1'

export interface ProgressStore {
  load(): ProgressRecord
  saveAttempt(result: AttemptResult): ProgressRecord
  /** Reserved for future server verification of exam results / awards */
  queueRemoteVerification?(result: AttemptResult): void
}

function empty(): ProgressRecord {
  return { attempts: [], awards: [] }
}

export function createLocalProgressStore(): ProgressStore {
  return {
    load() {
      try {
        const raw = localStorage.getItem(KEY)
        if (!raw) return empty()
        const parsed = JSON.parse(raw) as ProgressRecord
        return {
          attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
          awards: Array.isArray(parsed.awards) ? parsed.awards : [],
        }
      } catch {
        return empty()
      }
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
      localStorage.setItem(KEY, JSON.stringify(next))
      return next
    },
    queueRemoteVerification(_result) {
      // No-op in MVP. Interface reserved for ESOSH server verification later.
    },
  }
}
