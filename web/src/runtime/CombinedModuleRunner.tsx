import { useState } from 'react'
import type { AttemptResult, Scenario } from '../engine/types'
import type { ProgressStore } from '../progress/localStore'
import { InformationalViewer } from './InformationalViewer'
import { ScenarioRunner } from './ScenarioRunner'

export interface CombinedModuleRunnerProps {
  scenario: Scenario
  moduleLabel?: string
  courseId?: string
  moduleId?: string
  progressStore?: ProgressStore
  onBack?: () => void
  onComplete?: (result: AttemptResult) => void
  onContinueCourse?: () => void
  hasNextModule?: boolean
}

export function CombinedModuleRunner({
  scenario,
  moduleLabel,
  courseId,
  moduleId,
  progressStore,
  onBack,
  onComplete,
  onContinueCourse,
  hasNextModule,
}: CombinedModuleRunnerProps) {
  const [phase, setPhase] = useState<'info' | 'practice'>('info')

  if (phase === 'info') {
    return (
      <InformationalViewer
        scenario={scenario}
        moduleLabel={moduleLabel}
        courseId={courseId}
        moduleId={moduleId}
        progressStore={progressStore}
        onBack={onBack}
        onContinue={() => setPhase('practice')}
      />
    )
  }

  return (
    <ScenarioRunner
      scenario={scenario}
      moduleLabel={moduleLabel}
      courseId={courseId}
      moduleId={moduleId}
      progressStore={progressStore}
      onBack={onBack}
      onComplete={onComplete}
      onContinueCourse={onContinueCourse}
      hasNextModule={hasNextModule}
    />
  )
}
