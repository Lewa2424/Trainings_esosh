import type { AttemptResult, Scenario } from '../engine/types'
import { AedTrainer } from '../modules/aed/AedTrainer'
import type { ProgressStore } from '../progress/localStore'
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
  // M10 local trainer (shared routing patch — see m10-shared-patch-request.md)
  if (scenario.id === 'aed') {
    return <AedTrainer {...props} />
  }
  if (scenario.kind === 'informational') {
    return <InformationalViewer {...props} />
  }
  if (scenario.kind === 'combined') {
    return <CombinedModuleRunner {...props} />
  }
  return <ScenarioRunner {...props} />
}
