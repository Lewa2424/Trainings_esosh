import type {
  AssessmentEvent,
  AttemptResult,
  Scenario,
  StepResult,
  TrainerMode,
} from './types'

export function buildAttemptResult(input: {
  scenario: Scenario
  mode: TrainerMode
  stepResults: StepResult[]
  startedAt: number
  finishedAt: number
}): AttemptResult {
  const scoring = input.scenario.scoring
  if (!scoring) {
    throw new Error(
      `Scenario ${input.scenario.id} has no scoring config for assessed attempts`,
    )
  }
  const criticalErrors = input.stepResults.filter((s) => s.criticalError).length
  const allPassed = input.stepResults.every((s) => s.passed)
  const passed =
    allPassed && (!scoring.passRequiresNoCritical || criticalErrors === 0)
  const grantAward =
    passed &&
    (!scoring.awardOnlyInExam || input.mode === 'exam')

  return {
    scenarioId: input.scenario.id,
    scenarioVersion: input.scenario.version,
    scoringVersion: input.scenario.scoringVersion,
    mode: input.mode,
    completionKind: 'assessed',
    passed,
    criticalErrors,
    steps: input.stepResults,
    awardId: grantAward ? scoring.awardId : undefined,
    startedAt: input.startedAt,
    finishedAt: input.finishedAt,
  }
}

export function buildAcknowledgmentResult(input: {
  scenario: Scenario
  startedAt: number
  finishedAt: number
}): AttemptResult {
  const info = input.scenario.info
  return {
    scenarioId: input.scenario.id,
    scenarioVersion: input.scenario.version,
    scoringVersion: input.scenario.scoringVersion,
    mode: 'train',
    completionKind: 'acknowledged',
    passed: true,
    criticalErrors: 0,
    steps: [
      {
        stepId: 'acknowledge',
        passed: true,
        criticalError: false,
        metrics: { acknowledged: true },
      },
    ],
    awardId: info?.acknowledgmentId,
    startedAt: input.startedAt,
    finishedAt: input.finishedAt,
  }
}

export function summarizeRhythm(events: AssessmentEvent[]): {
  presses: number
  accuracy: number
  rhythmRatio: number
  avgBpm: number
} {
  const taps = events.filter((e) => e.type === 'rhythm-tap')
  const presses = taps.length
  const correct = taps.filter((e) => e.ok).length
  const accuracy = presses ? correct / presses : 0
  const goodIntervals = taps.filter((e) => e.meta?.goodInterval === true).length
  const rhythmRatio = presses > 1 ? goodIntervals / (presses - 1) : 0
  const first = taps[0]?.at
  const last = taps[taps.length - 1]?.at
  const avgBpm =
    presses > 1 && first != null && last != null && last > first
      ? ((presses - 1) * 60000) / (last - first)
      : presses * 4
  return { presses, accuracy, rhythmRatio, avgBpm }
}
