import type { StepResult } from '../engine/types'

/** Train-only: can leave the current practice step for an earlier one. */
export function canTrainStepBack(input: {
  trainMode: boolean
  active: boolean
  completed?: boolean
  stepIndex: number
}): boolean {
  return (
    input.trainMode &&
    input.active &&
    !input.completed &&
    input.stepIndex > 0
  )
}

/** Keep only results that belong to steps before the step being redone. */
export function truncateStepResults(
  results: StepResult[],
  keepStepIds: ReadonlySet<string> | readonly string[],
): StepResult[] {
  const keep =
    keepStepIds instanceof Set ? keepStepIds : new Set(keepStepIds)
  return results.filter((r) => keep.has(r.stepId))
}

export function stepIdsBefore(
  stepIds: readonly string[],
  targetIndex: number,
): string[] {
  return stepIds.slice(0, Math.max(0, targetIndex))
}
