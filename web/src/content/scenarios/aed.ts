import type { Scenario } from '../../engine/types'

/**
 * Module 10 — Автоматичний зовнішній дефібрилятор (АЗД / AED).
 * Practice UI: local AedTrainer (modules/aed). Medical status: draft.
 * Pad-pair reference is device packaging hint — not an exam hotspot spoiler on the patient.
 */
export const aedScenario: Scenario = {
  id: 'aed',
  version: '0.2.0-draft',
  contentVersion: '0.2.0-draft',
  scoringVersion: '0.2.0-draft',
  assetKitVersion: 'library@0.2.0',
  localeDefault: 'uk',
  kind: 'combined',
  titleKey: 'm10.title',
  subtitleKey: 'm10.subtitle',
  disclaimerKey: 'm10.disclaimer',
  modes: ['train', 'exam'],
  reviewStatus: 'draft',
  info: {
    heroAssetId: 'aed-device-front',
    acknowledgeKey: 'nav.continuePractice',
    acknowledgmentId: 'ack-aed-read',
    acknowledgmentLabelKey: 'm10.ackLabel',
    sections: [
      { titleKey: 'm10.sec.when.title', bodyKey: 'm10.sec.when.body' },
      { titleKey: 'm10.sec.steps.title', bodyKey: 'm10.sec.steps.body' },
      { titleKey: 'm10.sec.pads.title', bodyKey: 'm10.sec.pads.body' },
      { titleKey: 'm10.sec.safety.title', bodyKey: 'm10.sec.safety.body' },
      { titleKey: 'm10.sec.auto.title', bodyKey: 'm10.sec.auto.body' },
      { titleKey: 'm10.sec.cpr.title', bodyKey: 'm10.sec.cpr.body' },
      { titleKey: 'm10.sec.limits.title', bodyKey: 'm10.sec.limits.body' },
    ],
  },
  ui: {
    previewAssetIds: ['aed-device-front', 'aed-bare-chest-top'],
    showStepProgress: true,
    showRhythmMetrics: false,
  },
  /** Steps documented for registry; interactive flow is owned by AedTrainer. */
  steps: [
    {
      id: 'power',
      mechanic: 'choice-select',
      titleKey: 'm10.power.title',
      instructionKey: 'm10.power.instruction',
      hintKey: 'm10.power.hint',
      criticalOnFail: true,
      options: [
        { id: 'power-on', labelKey: 'm10.device.powerAria' },
        { id: 'wait', labelKey: 'm10.chest.opt.leave' },
      ],
      correctOptionId: 'power-on',
    },
    {
      id: 'pads',
      mechanic: 'drag-place',
      titleKey: 'm10.pads.title',
      instructionKey: 'm10.pads.instruction',
      hintKey: 'm10.pads.hint',
      criticalOnFail: true,
      sceneAssetId: 'aed-bare-chest-top',
      successSceneAssetId: 'aed-bare-chest-top',
      itemAssetId: 'aed-pad-a',
      itemLabelKey: 'm10.pad.right',
      allowRetryInTrain: true,
      controlHintKey: 'm10.pads.control',
      trainCueKey: 'm10.pads.trainCue',
      wrongPlaceKey: 'm10.pads.wrong',
      target: {
        id: 'upper-right',
        shape: 'ellipse',
        cx: 0.37,
        cy: 0.44,
        rx: 0.095,
        ry: 0.065,
      },
    },
    {
      id: 'shock-safety',
      mechanic: 'choice-select',
      titleKey: 'm10.shock.title',
      instructionKey: 'm10.clear.instruction',
      hintKey: 'm10.clear.hint',
      criticalOnFail: true,
      options: [
        { id: 'clear', labelKey: 'm10.clear.opt.clear' },
        { id: 'hold', labelKey: 'm10.clear.opt.hold' },
      ],
      correctOptionId: 'clear',
    },
  ],
  scoring: {
    version: '0.2.0-draft',
    awardId: 'badge-aed',
    awardLabelKey: 'm10.award',
    passRequiresNoCritical: true,
    awardOnlyInExam: true,
  },
}
