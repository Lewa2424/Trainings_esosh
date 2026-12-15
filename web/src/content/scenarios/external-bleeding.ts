import type { Scenario } from '../../engine/types'

/**
 * Module 04 — Зупинка зовнішньої кровотечі (interactive).
 * Asset gaps: docs/dev-module-notes.md
 */
export const externalBleedingScenario: Scenario = {
  id: 'external-bleeding',
  version: '0.2.0-draft',
  contentVersion: '0.2.0-draft',
  scoringVersion: '0.2.0-draft',
  assetKitVersion: 'library@0.2.0',
  localeDefault: 'uk',
  kind: 'interactive',
  titleKey: 'm04.title',
  subtitleKey: 'm04.subtitle',
  disclaimerKey: 'm04.disclaimer',
  modes: ['train', 'exam'],
  reviewStatus: 'draft',
  ui: {
    previewAssetIds: ['casualty-arm-injury', 'wound-open'],
    showStepProgress: true,
    showRhythmMetrics: false,
  },
  steps: [
    {
      id: 'recognize-wound',
      mechanic: 'image-select',
      titleKey: 'm04.wound.title',
      instructionKey: 'm04.wound.instruction',
      hintKey: 'm04.wound.hint',
      criticalOnFail: true,
      contextSceneAssetId: 'casualty-arm-injury',
      options: [
        {
          id: 'bleeding',
          assetId: 'wound-open',
          labelKey: 'm04.wound.opt.bleeding',
        },
        {
          id: 'bruise',
          assetId: 'm13-forearm-bruise',
          labelKey: 'm04.wound.opt.bruise',
        },
        {
          id: 'intact',
          assetId: 'forearm-palm-up',
          labelKey: 'm04.wound.opt.intact',
        },
      ],
      correctOptionId: 'bleeding',
    },
    {
      id: 'pressure-zone',
      mechanic: 'hotspot',
      titleKey: 'm04.zone.title',
      instructionKey: 'm04.zone.instruction',
      hintKey: 'm04.zone.hint',
      criticalOnFail: true,
      sceneAssetId: 'casualty-arm-injury',
      allowRetryInTrain: true,
      regions: [
        {
          id: 'wound-site',
          shape: 'ellipse',
          cx: 0.48,
          cy: 0.55,
          rx: 0.12,
          ry: 0.1,
          labelKey: 'm04.zone.label',
        },
      ],
      correctRegionIds: ['wound-site'],
    },
    {
      id: 'direct-pressure',
      mechanic: 'image-select',
      titleKey: 'm04.pressure.title',
      instructionKey: 'm04.pressure.instruction',
      hintKey: 'm04.pressure.hint',
      criticalOnFail: true,
      contextSceneAssetId: 'casualty-arm-injury',
      options: [
        {
          id: 'press',
          assetId: 'pressure-hand',
          labelKey: 'm04.pressure.opt.press',
        },
        {
          id: 'gauze-only',
          assetId: 'gauze-pads',
          labelKey: 'm04.pressure.opt.gauze',
        },
        {
          id: 'walk',
          assetId: 'standing',
          labelKey: 'm04.pressure.opt.walk',
        },
      ],
      correctOptionId: 'press',
    },
    {
      id: 'apply-dressing',
      mechanic: 'image-select',
      titleKey: 'm04.dressing.title',
      instructionKey: 'm04.dressing.instruction',
      hintKey: 'm04.dressing.hint',
      criticalOnFail: false,
      contextSceneAssetId: 'casualty-arm-injury',
      options: [
        {
          id: 'covered',
          assetId: 'dressing-covered',
          labelKey: 'm04.dressing.opt.covered',
        },
        {
          id: 'shears',
          assetId: 'trauma-shears',
          labelKey: 'm04.dressing.opt.shears',
        },
        {
          id: 'marker',
          assetId: 'marker',
          labelKey: 'm04.dressing.opt.marker',
        },
      ],
      correctOptionId: 'covered',
    },
  ],
  scoring: {
    version: '0.2.0-draft',
    awardId: 'badge-external-bleeding',
    awardLabelKey: 'm04.award',
    passRequiresNoCritical: true,
  },
}
