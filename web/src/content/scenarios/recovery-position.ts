import type { Scenario } from '../../engine/types'

/**
 * Module 11 — Стабільне бокове положення.
 * Practice UI: local M11ModuleRunner (modules/m11). Medical status: draft.
 * Pose sequence uses best-available recovery frames; missing intermediates are in asset-backlog.
 */
export const recoveryPositionScenario: Scenario = {
  id: 'recovery-position',
  version: '0.2.0-draft',
  contentVersion: '0.2.0-draft',
  scoringVersion: '0.2.0-draft',
  assetKitVersion: 'library@0.2.0+m11-recovery-v02',
  localeDefault: 'uk',
  kind: 'combined',
  titleKey: 'm11.title',
  subtitleKey: 'm11.subtitle',
  disclaimerKey: 'm11.disclaimer',
  modes: ['train', 'exam'],
  reviewStatus: 'draft',
  info: {
    heroAssetId: 'recovery-side-position-a',
    acknowledgeKey: 'nav.continuePractice',
    acknowledgmentId: 'ack-recovery-position-read',
    acknowledgmentLabelKey: 'm11.ackLabel',
    sections: [
      { titleKey: 'm11.sec.why.title', bodyKey: 'm11.sec.why.body' },
      { titleKey: 'm11.sec.when.title', bodyKey: 'm11.sec.when.body' },
      { titleKey: 'm11.sec.steps.title', bodyKey: 'm11.sec.steps.body' },
      { titleKey: 'm11.sec.watch.title', bodyKey: 'm11.sec.watch.body' },
      { titleKey: 'm11.sec.limits.title', bodyKey: 'm11.sec.limits.body' },
    ],
  },
  ui: {
    previewAssetIds: ['recovery-side-position-a', 'recovery-supine-reference'],
    showStepProgress: true,
    showRhythmMetrics: false,
  },
  /** Steps documented for scoring labels; interactive flow is owned by M11PracticeRunner. */
  steps: [
    {
      id: 'indicate',
      mechanic: 'choice-select',
      titleKey: 'm11.step.indicate',
      instructionKey: 'm11.indicate.instruction',
      criticalOnFail: false,
      options: [
        { id: 'recovery', labelKey: 'm11.indicate.opt.recovery' },
        {
          id: 'cpr',
          labelKey: 'm11.indicate.opt.cpr',
          wrongExplainKey: 'm11.indicate.why.cpr',
        },
        {
          id: 'leave',
          labelKey: 'm11.indicate.opt.leave',
          wrongExplainKey: 'm11.indicate.why.leave',
        },
        {
          id: 'sit',
          labelKey: 'm11.indicate.opt.sit',
          wrongExplainKey: 'm11.indicate.why.sit',
        },
      ],
      correctOptionId: 'recovery',
    },
    {
      id: 'near-arm',
      mechanic: 'image-select',
      titleKey: 'm11.step.near-arm',
      instructionKey: 'm11.nearArm.instruction',
      criticalOnFail: false,
      options: [
        {
          id: 'near-out',
          assetId: 'recovery-arm-position-a',
          labelKey: 'm11.nearArm.opt.out',
        },
        {
          id: 'near-chest',
          assetId: 'recovery-arm-position-b',
          labelKey: 'm11.nearArm.opt.chest',
        },
        {
          id: 'supine',
          assetId: 'recovery-supine-reference',
          labelKey: 'm11.nearArm.opt.supine',
        },
      ],
      correctOptionId: 'near-out',
    },
    {
      id: 'far-arm',
      mechanic: 'choice-select',
      titleKey: 'm11.step.far-arm',
      instructionKey: 'm11.farArm.instruction',
      criticalOnFail: true,
      options: [
        { id: 'cheek', labelKey: 'm11.farArm.opt.cheek' },
        {
          id: 'mouth',
          labelKey: 'm11.farArm.opt.mouth',
          wrongExplainKey: 'm11.farArm.why.mouth',
        },
      ],
      correctOptionId: 'cheek',
    },
    {
      id: 'far-leg',
      mechanic: 'image-select',
      titleKey: 'm11.step.far-leg',
      instructionKey: 'm11.farLeg.instruction',
      criticalOnFail: false,
      options: [
        {
          id: 'bent',
          assetId: 'recovery-knee-bent',
          labelKey: 'm11.farLeg.opt.bent',
        },
        {
          id: 'straight',
          assetId: 'recovery-arm-position-a',
          labelKey: 'm11.farLeg.opt.straight',
        },
      ],
      correctOptionId: 'bent',
    },
    {
      id: 'roll',
      mechanic: 'image-select',
      titleKey: 'm11.step.roll',
      instructionKey: 'm11.roll.instruction',
      criticalOnFail: false,
      options: [
        {
          id: 'side',
          assetId: 'recovery-side-position-a',
          labelKey: 'm11.roll.opt.side',
        },
        {
          id: 'supine',
          assetId: 'recovery-knee-bent',
          labelKey: 'm11.roll.opt.supine',
        },
      ],
      correctOptionId: 'side',
    },
    {
      id: 'stabilize',
      mechanic: 'image-select',
      titleKey: 'm11.step.stabilize',
      instructionKey: 'm11.stabilize.instruction',
      criticalOnFail: false,
      options: [
        {
          id: 'stable',
          assetId: 'recovery-side-position-a',
          labelKey: 'm11.stabilize.opt.stable',
        },
        {
          id: 'together',
          assetId: 'recovery-side-position-b',
          labelKey: 'm11.stabilize.opt.together',
        },
      ],
      correctOptionId: 'stable',
    },
    {
      id: 'airway',
      mechanic: 'image-select',
      titleKey: 'm11.step.airway',
      instructionKey: 'm11.airway.instruction',
      criticalOnFail: true,
      options: [
        {
          id: 'open',
          assetId: 'recovery-side-position-a',
          labelKey: 'm11.airway.opt.open',
        },
        {
          id: 'cover',
          assetId: 'recovery-hand-covering-mouth',
          labelKey: 'm11.airway.opt.cover',
        },
      ],
      correctOptionId: 'open',
    },
    {
      id: 'observe',
      mechanic: 'choice-select',
      titleKey: 'm11.step.observe',
      instructionKey: 'm11.observe.instruction',
      criticalOnFail: true,
      options: [
        { id: 'stay', labelKey: 'm11.observe.opt.stay' },
        {
          id: 'leave',
          labelKey: 'm11.observe.opt.leave',
          wrongExplainKey: 'm11.observe.why.leave',
        },
        {
          id: 'water',
          labelKey: 'm11.observe.opt.water',
          wrongExplainKey: 'm11.observe.why.water',
        },
      ],
      correctOptionId: 'stay',
    },
    {
      id: 'deterioration',
      mechanic: 'choice-select',
      titleKey: 'm11.step.deterioration',
      instructionKey: 'm11.deter.instruction',
      criticalOnFail: true,
      options: [
        { id: 'cpr', labelKey: 'm11.deter.opt.cpr' },
        {
          id: 'wait',
          labelKey: 'm11.deter.opt.wait',
          wrongExplainKey: 'm11.deter.why.wait',
        },
        {
          id: 'keep-side',
          labelKey: 'm11.deter.opt.keepSide',
          wrongExplainKey: 'm11.deter.why.keepSide',
        },
      ],
      correctOptionId: 'cpr',
    },
  ],
  scoring: {
    version: '0.2.0-draft',
    awardId: 'badge-recovery-position',
    awardLabelKey: 'm11.result.award',
    passRequiresNoCritical: true,
    awardOnlyInExam: true,
  },
}
