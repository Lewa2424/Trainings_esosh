import type { Scenario } from '../../engine/types'

/**
 * Module 05 — Накладання турнікета (interactive).
 * Asset gaps: docs/dev-module-notes.md
 */
export const tourniquetScenario: Scenario = {
  id: 'tourniquet',
  version: '0.2.0-draft',
  contentVersion: '0.2.0-draft',
  scoringVersion: '0.2.0-draft',
  assetKitVersion: 'library@0.2.0',
  localeDefault: 'uk',
  kind: 'interactive',
  titleKey: 'm05.title',
  subtitleKey: 'm05.subtitle',
  disclaimerKey: 'm05.disclaimer',
  modes: ['train', 'exam'],
  reviewStatus: 'draft',
  ui: {
    previewAssetIds: ['tourniquet-limb-wound', 'tourniquet'],
    showStepProgress: true,
    showRhythmMetrics: false,
  },
  steps: [
    {
      id: 'when-tq',
      mechanic: 'choice-select',
      titleKey: 'm05.when.title',
      instructionKey: 'm05.when.instruction',
      hintKey: 'm05.when.hint',
      criticalOnFail: true,
      contextSceneAssetId: 'casualty-leg-injury',
      options: [
        { id: 'life-threat', labelKey: 'm05.when.opt.life' },
        { id: 'scratch', labelKey: 'm05.when.opt.scratch' },
        { id: 'always', labelKey: 'm05.when.opt.always' },
      ],
      correctOptionId: 'life-threat',
    },
    {
      id: 'pick-device',
      mechanic: 'image-select',
      titleKey: 'm05.device.title',
      instructionKey: 'm05.device.instruction',
      hintKey: 'm05.device.hint',
      criticalOnFail: true,
      contextSceneAssetId: 'tourniquet-limb-wound',
      options: [
        { id: 'tq', assetId: 'tourniquet', labelKey: 'm05.device.opt.tq' },
        {
          id: 'gauze',
          assetId: 'gauze-roll',
          labelKey: 'm05.device.opt.gauze',
        },
        { id: 'marker', assetId: 'marker', labelKey: 'm05.device.opt.marker' },
      ],
      correctOptionId: 'tq',
    },
    {
      id: 'place-zone',
      mechanic: 'hotspot',
      titleKey: 'm05.place.title',
      instructionKey: 'm05.place.instruction',
      hintKey: 'm05.place.hint',
      criticalOnFail: true,
      sceneAssetId: 'tourniquet-limb-wound',
      allowRetryInTrain: true,
      regions: [
        {
          id: 'high-proximal',
          shape: 'rect',
          x: 0.28,
          y: 0.18,
          w: 0.44,
          h: 0.22,
          labelKey: 'm05.place.zone',
        },
      ],
      correctRegionIds: ['high-proximal'],
    },
    {
      id: 'tighten-mark',
      mechanic: 'image-select',
      titleKey: 'm05.finish.title',
      instructionKey: 'm05.finish.instruction',
      hintKey: 'm05.finish.hint',
      criticalOnFail: false,
      contextSceneAssetId: 'tourniquet-limb-wound',
      options: [
        {
          id: 'windlass',
          assetId: 'tourniquet-limb-windlass',
          labelKey: 'm05.finish.opt.windlass',
        },
        {
          id: 'loose',
          assetId: 'tourniquet-limb-band',
          labelKey: 'm05.finish.opt.loose',
        },
        {
          id: 'time',
          assetId: 'time-label',
          labelKey: 'm05.finish.opt.time',
        },
      ],
      correctOptionId: 'windlass',
    },
  ],
  scoring: {
    version: '0.2.0-draft',
    awardId: 'badge-tourniquet',
    awardLabelKey: 'm05.award',
    passRequiresNoCritical: true,
  },
}
