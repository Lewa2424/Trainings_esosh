import type { Scenario } from '../../engine/types'

/**
 * Module 06 — Тампонування рани.
 * DRAFT — educational packing awareness using reference frames (not alpha wound layers).
 */
export const woundPackingScenario: Scenario = {
  id: 'wound-packing',
  version: '0.1.0-draft',
  contentVersion: '0.1.0-draft',
  scoringVersion: '0.1.0-draft',
  assetKitVersion: 'library@0.2.0',
  localeDefault: 'uk',
  kind: 'interactive',
  titleKey: 'm06.title',
  subtitleKey: 'm06.subtitle',
  disclaimerKey: 'm06.disclaimer',
  modes: ['train', 'exam'],
  reviewStatus: 'draft',
  ui: {
    previewAssetIds: [
      'gauze-roll',
      'packing-filled',
    ],
    showStepProgress: true,
    showRhythmMetrics: false,
  },
  steps: [
    {
      id: 'indicate-packing',
      mechanic: 'choice-select',
      titleKey: 'm06.indicate.title',
      instructionKey: 'm06.indicate.instruction',
      hintKey: 'm06.indicate.hint',
      criticalOnFail: true,
      options: [
        { id: 'junctional', labelKey: 'm06.indicate.opt.junctional' },
        { id: 'nosebleed', labelKey: 'm06.indicate.opt.nose' },
        { id: 'never', labelKey: 'm06.indicate.opt.never' },
      ],
      correctOptionId: 'junctional',
    },
    {
      id: 'material',
      mechanic: 'image-select',
      titleKey: 'm06.material.title',
      instructionKey: 'm06.material.instruction',
      hintKey: 'm06.material.hint',
      criticalOnFail: true,
      options: [
        {
          id: 'gauze',
          assetId: 'gauze-roll',
          labelKey: 'm06.material.opt.gauze',
        },
        {
          id: 'shears',
          assetId: 'trauma-shears',
          labelKey: 'm06.material.opt.shears',
        },
        {
          id: 'tq',
          assetId: 'tourniquet',
          labelKey: 'm06.material.opt.tq',
        },
      ],
      correctOptionId: 'gauze',
    },
    {
      id: 'pack-fill',
      mechanic: 'image-select',
      titleKey: 'm06.fill.title',
      instructionKey: 'm06.fill.instruction',
      hintKey: 'm06.fill.hint',
      criticalOnFail: true,
      options: [
        {
          id: 'filled',
          assetId: 'packing-filled',
          labelKey: 'm06.fill.opt.filled',
        },
        {
          id: 'empty',
          assetId: 'packing-cavity',
          labelKey: 'm06.fill.opt.empty',
        },
        {
          id: 'hand-only',
          assetId: 'packing-hand',
          labelKey: 'm06.fill.opt.hand',
        },
      ],
      correctOptionId: 'filled',
    },
    {
      id: 'cover-pressure',
      mechanic: 'image-select',
      titleKey: 'm06.cover.title',
      instructionKey: 'm06.cover.instruction',
      hintKey: 'm06.cover.hint',
      criticalOnFail: false,
      options: [
        {
          id: 'covered',
          assetId: 'packing-covered',
          labelKey: 'm06.cover.opt.covered',
        },
        {
          id: 'walk',
          assetId: 'standing',
          labelKey: 'm06.cover.opt.walk',
        },
        {
          id: 'marker',
          assetId: 'marker',
          labelKey: 'm06.cover.opt.marker',
        },
      ],
      correctOptionId: 'covered',
    },
  ],
  scoring: {
    version: '0.1.0-draft',
    awardId: 'badge-wound-packing',
    passRequiresNoCritical: true,
  },
}
