import type { Scenario } from '../../engine/types'

/**
 * Module 16 — Комплексний ситуаційний іспит.
 * Composition of prior mechanics/scenes — NOT a linear replay of 01–15.
 * Case: warehouse incident branch (scene safety → survey decision → bleeding tool).
 */
export const comprehensiveExamScenario: Scenario = {
  id: 'comprehensive-exam',
  version: '0.1.0-draft',
  contentVersion: '0.1.0-draft',
  scoringVersion: '0.1.0-draft',
  assetKitVersion: 'library@0.2.0',
  localeDefault: 'uk',
  kind: 'interactive',
  titleKey: 'm16.title',
  subtitleKey: 'm16.subtitle',
  disclaimerKey: 'm16.disclaimer',
  modes: ['train', 'exam'],
  reviewStatus: 'draft',
  ui: {
    previewAssetIds: [
      'scene.warehouse',
      'm16-first-aid-bag',
    ],
    showStepProgress: true,
    showRhythmMetrics: false,
  },
  steps: [
    {
      id: 'case-scene',
      mechanic: 'hazard-detect',
      titleKey: 'm16.scene.title',
      instructionKey: 'm16.scene.instruction',
      hintKey: 'm16.scene.hint',
      criticalOnFail: true,
      sceneAssetId: 'scene.warehouse',
      coordinatesStatus: 'draft',
      minRequiredFound: 2,
      allowFalseMarksInTrain: true,
      requiredHazardIds: ['spill', 'shelf'],
      distractorIds: ['bag'],
      regions: [
        {
          id: 'spill',
          shape: 'ellipse',
          cx: 0.45,
          cy: 0.72,
          rx: 0.16,
          ry: 0.1,
        },
        {
          id: 'shelf',
          shape: 'rect',
          x: 0.55,
          y: 0.15,
          w: 0.35,
          h: 0.35,
        },
        {
          id: 'bag',
          shape: 'ellipse',
          cx: 0.18,
          cy: 0.7,
          rx: 0.08,
          ry: 0.1,
        },
      ],
    },
    {
      id: 'priority',
      mechanic: 'choice-select',
      titleKey: 'm16.prio.title',
      instructionKey: 'm16.prio.instruction',
      hintKey: 'm16.prio.hint',
      criticalOnFail: true,
      options: [
        { id: 'safe-then-help', labelKey: 'm16.prio.opt.safe' },
        { id: 'rush', labelKey: 'm16.prio.opt.rush' },
        { id: 'photo', labelKey: 'm16.prio.opt.photo' },
      ],
      correctOptionId: 'safe-then-help',
    },
    {
      id: 'bleeding-tool',
      mechanic: 'image-select',
      titleKey: 'm16.bleed.title',
      instructionKey: 'm16.bleed.instruction',
      hintKey: 'm16.bleed.hint',
      criticalOnFail: true,
      options: [
        {
          id: 'pressure',
          assetId: 'hand-holding-gauze',
          labelKey: 'm16.bleed.opt.press',
        },
        {
          id: 'cone',
          assetId: 'm16-traffic-cone',
          labelKey: 'm16.bleed.opt.cone',
        },
        {
          id: 'plug',
          assetId: 'm15-power-plug',
          labelKey: 'm16.bleed.opt.plug',
        },
      ],
      correctOptionId: 'pressure',
    },
    {
      id: 'kit',
      mechanic: 'image-select',
      titleKey: 'm16.kit.title',
      instructionKey: 'm16.kit.instruction',
      hintKey: 'm16.kit.hint',
      criticalOnFail: false,
      options: [
        {
          id: 'bag',
          assetId: 'm16-first-aid-bag',
          labelKey: 'm16.kit.opt.bag',
        },
        {
          id: 'marker',
          assetId: 'm16-selection-marker',
          labelKey: 'm16.kit.opt.marker',
        },
        {
          id: 'standing',
          assetId: 'standing',
          labelKey: 'm16.kit.opt.stand',
        },
      ],
      correctOptionId: 'bag',
    },
  ],
  scoring: {
    version: '0.1.0-draft',
    awardId: 'badge-first-aid-course',
    passRequiresNoCritical: true,
  },
}
