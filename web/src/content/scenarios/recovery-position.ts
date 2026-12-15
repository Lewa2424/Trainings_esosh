import type { Scenario } from '../../engine/types'

/** Module 11 — Стабільне бокове положення. DRAFT pose swaps; frames ≠ algorithm. */
export const recoveryPositionScenario: Scenario = {
  id: 'recovery-position',
  version: '0.1.0-draft',
  contentVersion: '0.1.0-draft',
  scoringVersion: '0.1.0-draft',
  assetKitVersion: 'library@0.2.0',
  localeDefault: 'uk',
  kind: 'interactive',
  titleKey: 'm11.title',
  subtitleKey: 'm11.subtitle',
  disclaimerKey: 'm11.disclaimer',
  modes: ['train', 'exam'],
  reviewStatus: 'draft',
  ui: {
    previewAssetIds: [
      'recovery-side-position-b',
    ],
    showStepProgress: true,
    showRhythmMetrics: false,
  },
  steps: [
    {
      id: 'when',
      mechanic: 'choice-select',
      titleKey: 'm11.when.title',
      instructionKey: 'm11.when.instruction',
      hintKey: 'm11.when.hint',
      criticalOnFail: true,
      options: [
        { id: 'breathing', labelKey: 'm11.when.opt.breathing' },
        { id: 'no-breath', labelKey: 'm11.when.opt.nobreathe' },
        { id: 'always-cpr', labelKey: 'm11.when.opt.cpr' },
      ],
      correctOptionId: 'breathing',
    },
    {
      id: 'arm',
      mechanic: 'image-select',
      titleKey: 'm11.arm.title',
      instructionKey: 'm11.arm.instruction',
      hintKey: 'm11.arm.hint',
      criticalOnFail: false,
      options: [
        {
          id: 'arm-a',
          assetId: 'recovery-arm-position-a',
          labelKey: 'm11.arm.opt.a',
        },
        {
          id: 'arm-b',
          assetId: 'recovery-arm-position-b',
          labelKey: 'm11.arm.opt.b',
        },
        {
          id: 'supine',
          assetId: 'recovery-supine-reference',
          labelKey: 'm11.arm.opt.supine',
        },
      ],
      correctOptionId: 'arm-a',
    },
    {
      id: 'knee',
      mechanic: 'image-select',
      titleKey: 'm11.knee.title',
      instructionKey: 'm11.knee.instruction',
      hintKey: 'm11.knee.hint',
      criticalOnFail: false,
      options: [
        {
          id: 'bent',
          assetId: 'recovery-knee-bent',
          labelKey: 'm11.knee.opt.bent',
        },
        {
          id: 'side-a',
          assetId: 'recovery-side-position-a',
          labelKey: 'm11.knee.opt.side',
        },
        {
          id: 'walk',
          assetId: 'standing',
          labelKey: 'm11.knee.opt.walk',
        },
      ],
      correctOptionId: 'bent',
    },
    {
      id: 'final',
      mechanic: 'image-select',
      titleKey: 'm11.final.title',
      instructionKey: 'm11.final.instruction',
      hintKey: 'm11.final.hint',
      criticalOnFail: true,
      options: [
        {
          id: 'side',
          assetId: 'recovery-side-position-b',
          labelKey: 'm11.final.opt.side',
        },
        {
          id: 'lateral',
          assetId: 'lateral',
          labelKey: 'm11.final.opt.lateral',
        },
        {
          id: 'supine',
          assetId: 'supine-side',
          labelKey: 'm11.final.opt.supine',
        },
      ],
      correctOptionId: 'side',
    },
  ],
  scoring: {
    version: '0.1.0-draft',
    awardId: 'badge-recovery-position',
    passRequiresNoCritical: true,
  },
}
