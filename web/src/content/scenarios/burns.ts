import type { Scenario } from '../../engine/types'

/** Module 14 — Опіки. DRAFT. Do not classify burn depth from frames. */
export const burnsScenario: Scenario = {
  id: 'burns',
  version: '0.1.0-draft',
  contentVersion: '0.1.0-draft',
  scoringVersion: '0.1.0-draft',
  assetKitVersion: 'library@0.2.0',
  localeDefault: 'uk',
  kind: 'interactive',
  titleKey: 'm14.title',
  subtitleKey: 'm14.subtitle',
  disclaimerKey: 'm14.disclaimer',
  modes: ['train', 'exam'],
  reviewStatus: 'draft',
  ui: {
    previewAssetIds: [
      'm14-sterile-dressing',
    ],
    showStepProgress: true,
    showRhythmMetrics: false,
  },
  steps: [
    {
      id: 'cool',
      mechanic: 'choice-select',
      titleKey: 'm14.cool.title',
      instructionKey: 'm14.cool.instruction',
      hintKey: 'm14.cool.hint',
      criticalOnFail: true,
      options: [
        { id: 'water', labelKey: 'm14.cool.opt.water' },
        { id: 'ice', labelKey: 'm14.cool.opt.ice' },
        { id: 'butter', labelKey: 'm14.cool.opt.butter' },
      ],
      correctOptionId: 'water',
    },
    {
      id: 'dressing',
      mechanic: 'image-select',
      titleKey: 'm14.dress.title',
      instructionKey: 'm14.dress.instruction',
      hintKey: 'm14.dress.hint',
      criticalOnFail: true,
      options: [
        {
          id: 'sterile',
          assetId: 'm14-sterile-dressing',
          labelKey: 'm14.dress.opt.sterile',
        },
        {
          id: 'blisters',
          assetId: 'm14-skin-blisters',
          labelKey: 'm14.dress.opt.blisters',
        },
        {
          id: 'redness',
          assetId: 'm14-skin-redness',
          labelKey: 'm14.dress.opt.red',
        },
      ],
      correctOptionId: 'sterile',
    },
    {
      id: 'no-pop',
      mechanic: 'choice-select',
      titleKey: 'm14.pop.title',
      instructionKey: 'm14.pop.instruction',
      hintKey: 'm14.pop.hint',
      criticalOnFail: true,
      options: [
        { id: 'leave', labelKey: 'm14.pop.opt.leave' },
        { id: 'pop', labelKey: 'm14.pop.opt.pop' },
        { id: 'peel', labelKey: 'm14.pop.opt.peel' },
      ],
      correctOptionId: 'leave',
    },
    {
      id: 'warmth',
      mechanic: 'image-select',
      titleKey: 'm14.warm.title',
      instructionKey: 'm14.warm.instruction',
      hintKey: 'm14.warm.hint',
      criticalOnFail: false,
      options: [
        {
          id: 'blanket',
          assetId: 'm14-blanket-character-reference',
          labelKey: 'm14.warm.opt.blanket',
        },
        {
          id: 'cool-ref',
          assetId: 'm14-cooling-art-reference',
          labelKey: 'm14.warm.opt.cool',
        },
        {
          id: 'walk',
          assetId: 'standing',
          labelKey: 'm14.warm.opt.walk',
        },
      ],
      correctOptionId: 'blanket',
    },
  ],
  scoring: {
    version: '0.1.0-draft',
    awardId: 'badge-burns',
    passRequiresNoCritical: true,
  },
}
