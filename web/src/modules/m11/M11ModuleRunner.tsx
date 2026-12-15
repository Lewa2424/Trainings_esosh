/**
 * LOCAL ADAPTER entry for M11 (recovery position).
 * Wired from ModuleRunner by scenario id.
 */

import { useState } from 'react'
import type { AttemptResult, Scenario } from '../../engine/types'
import type { ProgressStore } from '../../progress/localStore'
import { InformationalViewer } from '../../runtime/InformationalViewer'
import { M11PracticeRunner } from './M11PracticeRunner'
import './m11.css'

export interface M11ModuleRunnerProps {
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

export function M11ModuleRunner(props: M11ModuleRunnerProps) {
  const [phase, setPhase] = useState<'info' | 'practice'>('info')

  if (phase === 'info') {
    return (
      <div className="m11">
        <InformationalViewer
          scenario={props.scenario}
          moduleLabel={props.moduleLabel}
          courseId={props.courseId}
          moduleId={props.moduleId}
          progressStore={props.progressStore}
          onBack={props.onBack}
          onContinue={() => setPhase('practice')}
        />
      </div>
    )
  }

  return <M11PracticeRunner {...props} />
}
