import { useEffect } from 'react'
import type { AttemptResult, Scenario } from '../engine/types'
import { AedTrainer } from '../modules/aed/AedTrainer'
import { FinalExamRunner } from '../modules/final-exam/FinalExamRunner'
import type { ProgressStore } from '../progress/localStore'
import { M09ModuleRunner } from '../modules/m09/M09ModuleRunner'
import { M11ModuleRunner } from '../modules/m11/M11ModuleRunner'
import { M13ModuleRunner } from '../modules/m13/M13ModuleRunner'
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
  /** Open a course module from the final-exam review */
  onOpenModule?: (moduleId: string) => void
}

/**
 * Routes by scenario.kind, with id-special cases for module shells that own
 * multi-phase flows outside ScenarioRunner (M09 cycle, M10 AED).
 * Shared CompressionRhythm is used inside those shells — do not fork rhythm here.
 */
export function ModuleRunner(props: ModuleRunnerProps) {
  const { scenario } = props
  // Catalog scroll position must not carry into the module first screen.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [scenario.id])

  if (scenario.id === 'rescue-breaths-cpr-cycle') {
    return <M09ModuleRunner {...props} />
  }
  if (scenario.id === 'aed') {
    return <AedTrainer {...props} />
  }
  if (scenario.id === 'recovery-position') {
    return <M11ModuleRunner {...props} />
  }
  if (scenario.id === 'fractures-immobilization') {
    return <M13ModuleRunner {...props} />
  }
  if (scenario.id === 'comprehensive-exam') {
    return <FinalExamRunner {...props} />
  }
  if (scenario.kind === 'informational') {
    return <InformationalViewer {...props} />
  }
  if (scenario.kind === 'combined') {
    return <CombinedModuleRunner {...props} />
  }
  return <ScenarioRunner {...props} />
}
