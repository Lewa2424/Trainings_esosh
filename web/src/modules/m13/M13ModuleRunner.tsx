/**
 * LOCAL ADAPTER entry for M13 (fractures and immobilization): short reading part,
 * then two practice cases. Wired from ModuleRunner by scenario id.
 */

import { useState } from 'react'
import type { AttemptResult, Scenario } from '../../engine/types'
import type { ProgressStore } from '../../progress/localStore'
import { InformationalViewer } from '../../runtime/InformationalViewer'
import { M13PracticeRunner } from './M13PracticeRunner'
import './m13.css'

export interface M13ModuleRunnerProps {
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

export function M13ModuleRunner(props: M13ModuleRunnerProps) {
  const [phase, setPhase] = useState<'info' | 'practice'>('info')

  if (phase === 'info') {
    return (
      <InformationalViewer
        scenario={props.scenario}
        moduleLabel={props.moduleLabel}
        courseId={props.courseId}
        moduleId={props.moduleId}
        progressStore={props.progressStore}
        onBack={props.onBack}
        onContinue={() => setPhase('practice')}
      />
    )
  }

  return <M13PracticeRunner {...props} />
}
