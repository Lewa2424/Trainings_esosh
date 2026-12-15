import type { Scenario } from '../../engine/types'
import { aedScenario } from './aed'
import { airwayObstructionScenario } from './airway-obstruction'
import { burnsScenario } from './burns'
import { comprehensiveExamScenario } from './comprehensive-exam'
import { cprCompressionsScenario } from './cpr-compressions'
import { electricalInjuryScenario } from './electrical-injury'
import { emergencyCallScenario } from './emergency-call'
import { externalBleedingScenario } from './external-bleeding'
import { fracturesScenario } from './fractures'
import { primarySurveyScenario } from './primary-survey'
import { recoveryPositionScenario } from './recovery-position'
import { rescueBreathsScenario } from './rescue-breaths'
import { sceneAssessmentScenario } from './scene-assessment'
import { spinalInjuryScenario } from './spinal-injury'
import { tourniquetScenario } from './tourniquet'
import { woundPackingScenario } from './wound-packing'

const byId: Record<string, Scenario> = {
  [sceneAssessmentScenario.id]: sceneAssessmentScenario,
  [primarySurveyScenario.id]: primarySurveyScenario,
  [emergencyCallScenario.id]: emergencyCallScenario,
  [externalBleedingScenario.id]: externalBleedingScenario,
  [tourniquetScenario.id]: tourniquetScenario,
  [woundPackingScenario.id]: woundPackingScenario,
  [airwayObstructionScenario.id]: airwayObstructionScenario,
  [cprCompressionsScenario.id]: cprCompressionsScenario,
  [rescueBreathsScenario.id]: rescueBreathsScenario,
  [aedScenario.id]: aedScenario,
  [recoveryPositionScenario.id]: recoveryPositionScenario,
  [spinalInjuryScenario.id]: spinalInjuryScenario,
  [fracturesScenario.id]: fracturesScenario,
  [burnsScenario.id]: burnsScenario,
  [electricalInjuryScenario.id]: electricalInjuryScenario,
  [comprehensiveExamScenario.id]: comprehensiveExamScenario,
}

export function getScenario(id: string): Scenario | undefined {
  return byId[id]
}

export function listScenarioIds(): string[] {
  return Object.keys(byId)
}
