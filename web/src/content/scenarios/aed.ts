import type { Scenario } from '../../engine/types'

/** Module 10 — AED. DRAFT. Pad pair reference is NOT exam answer key. */
export const aedScenario: Scenario = {
  id: 'aed',
  version: '0.1.0-draft',
  contentVersion: '0.1.0-draft',
  scoringVersion: '0.1.0-draft',
  assetKitVersion: 'library@0.2.0',
  localeDefault: 'uk',
  kind: 'interactive',
  titleKey: 'm10.title',
  subtitleKey: 'm10.subtitle',
  disclaimerKey: 'm10.disclaimer',
  modes: ['train', 'exam'],
  reviewStatus: 'draft',
  ui: {
    previewAssetIds: [
      'aed-device-front',
      'aed-bare-chest-top',
    ],
    showStepProgress: true,
    showRhythmMetrics: false,
  },
  steps: [
    {
      id: 'power',
      mechanic: 'image-select',
      titleKey: 'm10.power.title',
      instructionKey: 'm10.power.instruction',
      hintKey: 'm10.power.hint',
      criticalOnFail: true,
      options: [
        {
          id: 'open',
          assetId: 'aed-open-reference',
          labelKey: 'm10.power.opt.open',
        },
        {
          id: 'closed',
          assetId: 'aed-closed-reference',
          labelKey: 'm10.power.opt.closed',
        },
        {
          id: 'device',
          assetId: 'aed-device-front',
          labelKey: 'm10.power.opt.device',
        },
      ],
      correctOptionId: 'open',
    },
    {
      id: 'pads',
      mechanic: 'image-select',
      titleKey: 'm10.pads.title',
      instructionKey: 'm10.pads.instruction',
      hintKey: 'm10.pads.hint',
      criticalOnFail: true,
      options: [
        { id: 'pad-a', assetId: 'aed-pad-a', labelKey: 'm10.pads.opt.a' },
        { id: 'pad-b', assetId: 'aed-pad-b', labelKey: 'm10.pads.opt.b' },
        {
          id: 'pair-ref',
          assetId: 'aed-pad-pair-reference',
          labelKey: 'm10.pads.opt.pair',
        },
      ],
      // Educational: either independent pad is "equipment"; prefer pad-a as configured correct for attach step demo
      correctOptionId: 'pad-a',
    },
    {
      id: 'place-zone',
      mechanic: 'hotspot',
      titleKey: 'm10.place.title',
      instructionKey: 'm10.place.instruction',
      hintKey: 'm10.place.hint',
      criticalOnFail: true,
      sceneAssetId: 'aed-bare-chest-top',
      allowRetryInTrain: true,
      regions: [
        {
          id: 'upper-right',
          shape: 'ellipse',
          cx: 0.35,
          cy: 0.32,
          rx: 0.12,
          ry: 0.1,
        },
        {
          id: 'lower-left',
          shape: 'ellipse',
          cx: 0.62,
          cy: 0.58,
          rx: 0.12,
          ry: 0.1,
        },
      ],
      correctRegionIds: ['upper-right', 'lower-left'],
    },
    {
      id: 'shock-safety',
      mechanic: 'choice-select',
      titleKey: 'm10.shock.title',
      instructionKey: 'm10.shock.instruction',
      hintKey: 'm10.shock.hint',
      criticalOnFail: true,
      options: [
        { id: 'clear', labelKey: 'm10.shock.opt.clear' },
        { id: 'hold', labelKey: 'm10.shock.opt.hold' },
        { id: 'wet', labelKey: 'm10.shock.opt.wet' },
      ],
      correctOptionId: 'clear',
    },
  ],
  scoring: {
    version: '0.1.0-draft',
    awardId: 'badge-aed',
    passRequiresNoCritical: true,
  },
}
