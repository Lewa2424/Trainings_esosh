import type { Scenario } from '../../engine/types'

/**
 * Module 09 — Штучні вдихи та цикл СЛР.
 * Practice UI lives in modules/m09 (local runner + compression adapter).
 * Medical status: draft. Steps listed for scoring labels / documentation —
 * interactive flow is orchestrated by M09ModuleRunner, not ScenarioRunner.
 */
export const rescueBreathsScenario: Scenario = {
  id: 'rescue-breaths-cpr-cycle',
  version: '0.2.0-draft',
  contentVersion: '0.2.0-draft',
  scoringVersion: '0.2.0-draft',
  assetKitVersion: 'library@0.2.0',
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
    previewAssetIds: ['airway-mask-hands', 'cpr-pocket-mask', 'chest-closeup'],
    showStepProgress: true,
    showRhythmMetrics: false,
  },
  /**
   * Documented practice phases (executed by M09PracticeRunner).
   * Placeholder image-select keeps ScenarioStep typing without binding
   * ScenarioRunner mechanics for the continuous cycle.
   */
  steps: [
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
          id: 'case',
          assetId: 'mask-case-reference',
          labelKey: 'm09.airway.opt.case',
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
      id: 'path',
      mechanic: 'choice-select',
      titleKey: 'm09.path.title',
      instructionKey: 'm09.path.instruction',
      criticalOnFail: false,
      options: [
        { id: 'cycle-30-2', labelKey: 'm09.path.opt.cycle' },
        { id: 'continuous', labelKey: 'm09.path.opt.continuous' },
      ],
      correctOptionId: 'cycle-30-2',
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
    version: '0.2.0-draft',
    awardId: 'badge-cpr-cycle',
    awardLabelKey: 'm09.result.award',
    passRequiresNoCritical: true,
    awardOnlyInExam: true,
  },
}
