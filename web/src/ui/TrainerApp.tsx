/**
 * Demo-shell compatibility wrapper.
 * Prefer ScenarioRunner / createTrainer for new modules and ESOSH embedding.
 */
import { cprCompressionsScenario } from '../content/scenarios/cpr-compressions'
import { ScenarioRunner } from '../runtime/ScenarioRunner'

interface TrainerAppProps {
  onBack?: () => void
}

export function TrainerApp({ onBack }: TrainerAppProps) {
  return (
    <ScenarioRunner
      scenario={cprCompressionsScenario}
      courseId="first-aid"
      moduleId="cpr-compressions"
      moduleLabel="08 · Компресії грудної клітки"
      onBack={onBack}
    />
  )
}
