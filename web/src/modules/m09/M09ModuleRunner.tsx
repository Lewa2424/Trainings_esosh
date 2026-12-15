/**
 * LOCAL ADAPTER entry for M09 (non-portable routing target).
 * Wired from ModuleRunner by scenario id until coordinator lands shared mechanic.
 * @see docs/qa/parallel-m08-m10/m09-shared-patch-request.md
 */

import { useState } from 'react'
import type { AttemptResult, Scenario } from '../../engine/types'
import type { ProgressStore } from '../../progress/localStore'
import { InformationalViewer } from '../../runtime/InformationalViewer'
import { M09PracticeRunner } from './M09PracticeRunner'
import './m09.css'

export interface M09ModuleRunnerProps {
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

export function M09ModuleRunner(props: M09ModuleRunnerProps) {
  const [phase, setPhase] = useState<'info' | 'practice'>('info')

  if (phase === 'info') {
    return (
      <div className="m09">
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

  return <M09PracticeRunner {...props} />
}
