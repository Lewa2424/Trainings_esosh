import type { Scenario } from '../../engine/types'

/**
 * Module 09 — Штучні вдихи та цикл СЛР.
 * Practice UI lives in modules/m09 (local runner + compression adapter).
 * Medical status: draft. Steps listed for scoring labels / documentation —
 * interactive flow is orchestrated by M09ModuleRunner, not ScenarioRunner.
 *
 * Practice order (M09PracticeRunner):
 * 1) path (30:2 | continuous) → 2) airway+seal only for 30:2 →
 * 3) breath-practice train-only → 4) cycle intro → 5) cycle (30 then 2)×2
 * Continuous skips airway/mask/breath prep (not an error).
 */
export const rescueBreathsScenario: Scenario = {
  id: 'rescue-breaths-cpr-cycle',
  version: '0.3.0-draft',
  contentVersion: '0.3.0-draft',
  scoringVersion: '0.3.0-draft',
  assetKitVersion: 'library@0.2.0+m09-flow-v03',
  localeDefault: 'uk',
  kind: 'combined',
  titleKey: 'm09.title',
  subtitleKey: 'm09.subtitle',
  disclaimerKey: 'm09.disclaimer',
  modes: ['train', 'exam'],
  reviewStatus: 'draft',
  info: {
    heroAssetId: 'airway-mask-hands',
    acknowledgeKey: 'nav.continuePractice',
    acknowledgmentId: 'ack-rescue-breaths-read',
    acknowledgmentLabelKey: 'm09.ackLabel',
    sections: [
      { titleKey: 'm09.sec.situation.title', bodyKey: 'm09.sec.situation.body' },
      { titleKey: 'm09.sec.airway.title', bodyKey: 'm09.sec.airway.body' },
      { titleKey: 'm09.sec.breaths.title', bodyKey: 'm09.sec.breaths.body' },
      { titleKey: 'm09.sec.cycle.title', bodyKey: 'm09.sec.cycle.body' },
      { titleKey: 'm09.sec.continuous.title', bodyKey: 'm09.sec.continuous.body' },
      { titleKey: 'm09.sec.limits.title', bodyKey: 'm09.sec.limits.body' },
    ],
  },
  ui: {
    previewAssetIds: ['airway-mask-hands'],
    showStepProgress: true,
    showRhythmMetrics: false,
  },
  steps: [
    {
      id: 'path',
      mechanic: 'choice-select',
      titleKey: 'm09.path.title',
      instructionKey: 'm09.path.instruction',
      criticalOnFail: false,
      options: [
        { id: 'cycle-30-2', labelKey: 'm09.path.opt.cycle' },
        { id: 'continuous', labelKey: 'm09.path.opt.continuous' },
      ],
      // Both branches are valid; runner marks path as passed for either choice.
      correctOptionId: 'cycle-30-2',
    },
    {
      id: 'airway',
      mechanic: 'image-select',
      titleKey: 'm09.airway.title',
      instructionKey: 'm09.airway.instruction',
      criticalOnFail: true,
      options: [
        { id: 'tilt', assetId: 'airway-head-hands', labelKey: 'm09.airway.opt.tilt' },
        {
          id: 'neutral',
          assetId: 'airway-head-profile',
          labelKey: 'm09.airway.opt.neutral',
        },
        {
          id: 'face-forward',
          assetId: 'head-front-closed',
          labelKey: 'm09.airway.opt.faceForward',
        },
      ],
      correctOptionId: 'tilt',
    },
    {
      id: 'seal',
      mechanic: 'image-select',
      titleKey: 'm09.seal.title',
      instructionKey: 'm09.seal.instruction',
      criticalOnFail: true,
      options: [
        {
          id: 'sealed',
          assetId: 'airway-mask-hands',
          labelKey: 'm09.seal.opt.sealed',
        },
        {
          id: 'hands-only',
          assetId: 'airway-head-hands',
          labelKey: 'm09.seal.opt.hands',
        },
        {
          id: 'mask-only',
          assetId: 'cpr-pocket-mask',
          labelKey: 'm09.seal.opt.maskOnly',
        },
      ],
      correctOptionId: 'sealed',
    },
    {
      id: 'breath-practice',
      mechanic: 'choice-select',
      titleKey: 'm09.vent.practiceTitle',
      instructionKey: 'm09.vent.practiceInstruction',
      criticalOnFail: false,
      options: [{ id: 'done', labelKey: 'm09.vent.practiceTitle' }],
      correctOptionId: 'done',
    },
    {
      id: 'cpr-cycle',
      mechanic: 'choice-select',
      titleKey: 'm09.cycle.title',
      instructionKey: 'm09.cycle.instruction.compress',
      criticalOnFail: true,
      options: [{ id: 'done', labelKey: 'm09.cycle.title' }],
      correctOptionId: 'done',
    },
  ],
  scoring: {
    version: '0.3.0-draft',
    awardId: 'badge-cpr-cycle',
    awardLabelKey: 'm09.result.award',
    passRequiresNoCritical: true,
    awardOnlyInExam: true,
  },
}
