import type { AttemptResult, Scenario } from '../engine/types'
import type { ProgressStore } from '../progress/localStore'
import { M09ModuleRunner } from '../modules/m09/M09ModuleRunner'
import { CombinedModuleRunner } from './CombinedModuleRunner'
import { InformationalViewer } from './InformationalViewer'
import { ScenarioRunner } from './ScenarioRunner'

export interface ModuleRunnerProps {
  scenario: Scenario
  moduleLabel?: string
  courseId?: string
  moduleId?: string
  progressStore?: ProgressStore
  onBack?: () => void
  onComplete?: (result: AttemptResult) => void
  /** Open next course module after acknowledge / successful practice */
  onContinueCourse?: () => void
  hasNextModule?: boolean
}

/** Routes by scenario.kind so the course can mix reading and practice modules. */
export function ModuleRunner(props: ModuleRunnerProps) {
  const { scenario } = props
  /**
   * LOCAL ADAPTER (non-portable): M09 owns ventilation + 30:2 cycle UI until
   * coordinator lands shared CompressionRhythm / cpr-cycle mechanic.
   * @see docs/qa/parallel-m08-m10/m09-shared-patch-request.md
   */
  if (scenario.id === 'rescue-breaths-cpr-cycle') {
    return <M09ModuleRunner {...props} />
  }
  if (scenario.kind === 'informational') {
    return <InformationalViewer {...props} />
  }
  if (scenario.kind === 'combined') {
    return <CombinedModuleRunner {...props} />
  }
  return <ScenarioRunner {...props} />
}
