import type { Scenario } from '../../engine/types'

/** Module 13 — Переломи / іммобілізація. DRAFT; fixation art-reference only. */
export const fracturesScenario: Scenario = {
  id: 'fractures-immobilization',
  version: '0.1.0-draft',
  contentVersion: '0.1.0-draft',
  scoringVersion: '0.1.0-draft',
  assetKitVersion: 'library@0.2.0',
  localeDefault: 'uk',
  kind: 'interactive',
  titleKey: 'm13.title',
  subtitleKey: 'm13.subtitle',
  disclaimerKey: 'm13.disclaimer',
  modes: ['train', 'exam'],
  reviewStatus: 'draft',
  ui: {
    previewAssetIds: [
      'casualty-arm-injury',
      'm13-roll-splint',
    ],
    showStepProgress: true,
    showRhythmMetrics: false,
  },
  steps: [
    {
      id: 'recognize',
      mechanic: 'image-select',
      titleKey: 'm13.recog.title',
      instructionKey: 'm13.recog.instruction',
      hintKey: 'm13.recog.hint',
      criticalOnFail: true,
      options: [
        {
          id: 'arm',
          assetId: 'casualty-arm-injury',
          labelKey: 'm13.recog.opt.arm',
        },
        {
          id: 'bruise',
          assetId: 'm13-forearm-bruise',
          labelKey: 'm13.recog.opt.bruise',
        },
        {
          id: 'intact',
          assetId: 'forearm-palm-up',
          labelKey: 'm13.recog.opt.intact',
        },
      ],
      correctOptionId: 'arm',
    },
    {
      id: 'splint',
      mechanic: 'image-select',
      titleKey: 'm13.splint.title',
      instructionKey: 'm13.splint.instruction',
      hintKey: 'm13.splint.hint',
      criticalOnFail: true,
      options: [
        {
          id: 'roll',
          assetId: 'm13-roll-splint',
          labelKey: 'm13.splint.opt.roll',
        },
        {
          id: 'shears',
          assetId: 'm13-trauma-shears',
          labelKey: 'm13.splint.opt.shears',
        },
        {
          id: 'gel',
          assetId: 'm13-gel-pack',
          labelKey: 'm13.splint.opt.gel',
        },
      ],
      correctOptionId: 'roll',
    },
    {
      id: 'sling',
      mechanic: 'image-select',
      titleKey: 'm13.sling.title',
      instructionKey: 'm13.sling.instruction',
      hintKey: 'm13.sling.hint',
      criticalOnFail: false,
      options: [
        {
          id: 'tri',
          assetId: 'm13-triangular-bandage',
          labelKey: 'm13.sling.opt.tri',
        },
        {
          id: 'ref',
          assetId: 'm13-sling-art-reference',
          labelKey: 'm13.sling.opt.ref',
        },
        {
          id: 'walk',
          assetId: 'standing',
          labelKey: 'm13.sling.opt.walk',
        },
      ],
      correctOptionId: 'tri',
    },
    {
      id: 'principle',
      mechanic: 'choice-select',
      titleKey: 'm13.prin.title',
      instructionKey: 'm13.prin.instruction',
      hintKey: 'm13.prin.hint',
      criticalOnFail: true,
      options: [
        { id: 'immobilize', labelKey: 'm13.prin.opt.immo' },
        { id: 'force', labelKey: 'm13.prin.opt.force' },
        { id: 'ignore', labelKey: 'm13.prin.opt.ignore' },
      ],
      correctOptionId: 'immobilize',
    },
  ],
  scoring: {
    version: '0.1.0-draft',
    awardId: 'badge-fractures',
    passRequiresNoCritical: true,
  },
}
