import type {
  AttemptResult,
  CompletionKind,
  TrainerMode,
} from '../engine/types'

/** Unified payload for external hosts (future ESOSH or other sites). */
export interface ExternalAttemptPayload {
  schemaVersion: '1.0.0'
  productId: string
  courseId?: string
  moduleId?: string
  scenarioId: string
  scenarioVersion: string
  scoringVersion: string
  mode: TrainerMode
  completionKind: CompletionKind
  passed: boolean
  criticalErrors: number
  awardId?: string
  steps: AttemptResult['steps']
  startedAt: string
  finishedAt: string
  durationMs: number
  locale: string
  demoOnly: true
}

export function toExternalAttemptPayload(
  result: AttemptResult,
  meta: {
    productId?: string
    courseId?: string
    moduleId?: string
    locale?: string
  } = {},
): ExternalAttemptPayload {
  return {
    schemaVersion: '1.0.0',
    productId: meta.productId ?? 'esosh-trainings',
    courseId: meta.courseId,
    moduleId: meta.moduleId,
    scenarioId: result.scenarioId,
    scenarioVersion: result.scenarioVersion,
    scoringVersion: result.scoringVersion,
    mode: result.mode,
    completionKind: result.completionKind,
    passed: result.passed,
    criticalErrors: result.criticalErrors,
    awardId: result.awardId,
    steps: result.steps,
    startedAt: new Date(result.startedAt).toISOString(),
    finishedAt: new Date(result.finishedAt).toISOString(),
    durationMs: Math.max(0, result.finishedAt - result.startedAt),
    locale: meta.locale ?? 'uk',
    demoOnly: true,
  }
}
