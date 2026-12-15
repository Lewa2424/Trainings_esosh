import { createRoot, type Root } from 'react-dom/client'
import { StrictMode } from 'react'
import { setAssetBaseUrl } from '../assets/characterKit'
import { getScenario } from '../content/scenarios/registry'
import type { AttemptResult, TrainerMode } from '../engine/types'
import type { ProgressStore } from '../progress/localStore'
import {
  toExternalAttemptPayload,
  type ExternalAttemptPayload,
} from './exportTypes'
import { ScenarioRunner } from './ScenarioRunner'

export interface CreateTrainerOptions {
  /** DOM node owned by the host page */
  container: HTMLElement
  scenarioId: string
  mode?: TrainerMode
  courseId?: string
  moduleId?: string
  moduleLabel?: string
  previewAssetIds?: string[]
  /** e.g. '' or 'https://cdn.example.com' — never a Windows absolute path */
  assetBaseUrl?: string
  progressStore?: ProgressStore
  onComplete?: (result: AttemptResult, external: ExternalAttemptPayload) => void
}

export interface TrainerHandle {
  /** Soft restart of the current scenario UI */
  restart: () => void
  /** Unmount React tree and release listeners/timers */
  dispose: () => void
  getLastResult: () => AttemptResult | null
  getScenarioId: () => string
}

/**
 * Programmatic entry for embedding a trainer without the demo catalog shell.
 * Domain-agnostic: uses relative `/assets/...` paths (+ optional assetBaseUrl).
 */
export function createTrainer(options: CreateTrainerOptions): TrainerHandle {
  const scenario = getScenario(options.scenarioId)
  if (!scenario) {
    throw new Error(`Unknown scenarioId: ${options.scenarioId}`)
  }
  if (options.assetBaseUrl != null) {
    setAssetBaseUrl(options.assetBaseUrl)
  }

  let lastResult: AttemptResult | null = null
  let root: Root | null = createRoot(options.container)
  let mountKey = 0

  const render = () => {
    if (!root) return
    mountKey += 1
    root.render(
      <StrictMode>
        <ScenarioRunner
          key={mountKey}
          scenario={scenario}
          initialMode={options.mode ?? 'train'}
          courseId={options.courseId}
          moduleId={options.moduleId}
          moduleLabel={options.moduleLabel}
          previewAssetIds={options.previewAssetIds}
          progressStore={options.progressStore}
          onComplete={(result) => {
            lastResult = result
            const external = toExternalAttemptPayload(result, {
              courseId: options.courseId,
              moduleId: options.moduleId,
              locale: scenario.localeDefault,
            })
            options.onComplete?.(result, external)
          }}
        />
      </StrictMode>,
    )
  }

  render()

  return {
    restart: () => render(),
    dispose: () => {
      root?.unmount()
      root = null
      lastResult = null
      options.container.replaceChildren()
    },
    getLastResult: () => lastResult,
    getScenarioId: () => options.scenarioId,
  }
}

export type { ExternalAttemptPayload, AttemptResult }
