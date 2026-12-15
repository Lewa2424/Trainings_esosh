/**
 * Public embedding API for ESOSH interactive trainers.
 * Demo catalog is NOT required to use these exports.
 */
export { createTrainer } from './createTrainer'
export type { CreateTrainerOptions, TrainerHandle } from './createTrainer'
export {
  toExternalAttemptPayload,
  type ExternalAttemptPayload,
} from './exportTypes'
export { ModuleRunner } from './ModuleRunner'
export type { ModuleRunnerProps } from './ModuleRunner'
export { InformationalViewer } from './InformationalViewer'
export { ScenarioRunner } from './ScenarioRunner'
export type { ScenarioRunnerProps } from './ScenarioRunner'
export { getScenario, listScenarioIds } from '../content/scenarios/registry'
export { setAssetBaseUrl, resolveAssetSrc } from '../assets/characterKit'
