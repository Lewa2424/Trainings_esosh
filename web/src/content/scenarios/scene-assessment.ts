import type { Scenario } from '../../engine/types'

/**
 * Module 01 — Оцінка місця події (informational).
 * Reading material only — no scored interaction.
 * Mechanic `hazard-detect` remains in the library for later trainers / exam (e.g. M16).
 * Medical content: draft until expert review (МОЗ №441).
 */
export const sceneAssessmentScenario: Scenario = {
  id: 'scene-assessment',
  version: '0.4.0-draft',
  contentVersion: '0.4.0-draft',
  scoringVersion: '0.4.0-draft',
  assetKitVersion: 'library@0.2.0',
  localeDefault: 'uk',
  kind: 'informational',
  titleKey: 'm01.title',
  subtitleKey: 'm01.subtitle',
  disclaimerKey: 'm01.disclaimer',
  modes: [],
  reviewStatus: 'draft',
  steps: [],
  info: {
    heroAssetId: 'scene.road-accident',
    acknowledgeKey: 'm01.acknowledge',
    acknowledgmentId: 'ack-scene-assessment',
    acknowledgmentLabelKey: 'm01.ackLabel',
    sections: [
      {
        titleKey: 'm01.sec.why.title',
        bodyKey: 'm01.sec.why.body',
      },
      {
        titleKey: 'm01.sec.hazards.title',
        bodyKey: 'm01.sec.hazards.body',
      },
      {
        titleKey: 'm01.sec.rescuer.title',
        bodyKey: 'm01.sec.rescuer.body',
      },
      {
        titleKey: 'm01.sec.approach.title',
        bodyKey: 'm01.sec.approach.body',
      },
    ],
  },
}
