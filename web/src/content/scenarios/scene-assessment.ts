import type { Scenario } from '../../engine/types'

/**
 * Module 01 — Оцінка місця події.
 * DRAFT medical criteria — verify against МОЗ №441 before certification.
 * Hazard coordinates: draft pending visual QA.
 */
export const sceneAssessmentScenario: Scenario = {
  id: 'scene-assessment',
  version: '0.3.0-draft',
  contentVersion: '0.3.0-draft',
  scoringVersion: '0.3.0-draft',
  assetKitVersion: 'library@0.2.0',
  localeDefault: 'uk',
  titleKey: 'm01.title',
  subtitleKey: 'm01.subtitle',
  disclaimerKey: 'm01.disclaimer',
  modes: ['train', 'exam'],
  reviewStatus: 'draft',
  ui: {
    previewAssetIds: [
      'scene.road-accident',
      'gloves-pair',
      'equipment.first-aid-kit',
    ],
    showHazardMetrics: true,
    showStepProgress: true,
    showRhythmMetrics: false,
  },
  steps: [
    {
      id: 'find-hazards',
      mechanic: 'hazard-detect',
      titleKey: 'm01.hazards.title',
      instructionKey: 'm01.hazards.instruction',
      hintKey: 'm01.hazards.hint',
      criticalOnFail: true,
      sceneAssetId: 'scene.road-accident',
      coordinatesStatus: 'draft',
      minRequiredFound: 3,
      allowFalseMarksInTrain: true,
      requiredHazardIds: ['wreckage', 'debris', 'live-road'],
      distractorIds: ['cone-ok'],
      regions: [
        {
          id: 'wreckage',
          shape: 'rect',
          x: 0.2,
          y: 0.26,
          w: 0.55,
          h: 0.44,
          labelKey: 'm01.hazard.wreckage',
        },
        {
          id: 'debris',
          shape: 'ellipse',
          cx: 0.48,
          cy: 0.74,
          rx: 0.16,
          ry: 0.09,
          labelKey: 'm01.hazard.debris',
        },
        {
          id: 'live-road',
          shape: 'rect',
          x: 0.52,
          y: 0.08,
          w: 0.42,
          h: 0.24,
          labelKey: 'm01.hazard.liveRoad',
        },
        {
          id: 'cone-ok',
          shape: 'ellipse',
          cx: 0.14,
          cy: 0.78,
          rx: 0.07,
          ry: 0.1,
          labelKey: 'm01.hazard.cone',
        },
      ],
    },
    {
      id: 'choose-ppe',
      mechanic: 'image-select',
      titleKey: 'm01.ppe.title',
      instructionKey: 'm01.ppe.instruction',
      hintKey: 'm01.ppe.hint',
      criticalOnFail: false,
      contextSceneAssetId: 'scene.road-accident',
      options: [
        {
          id: 'gloves',
          assetId: 'gloves-pair',
          labelKey: 'm01.ppe.opt.gloves',
        },
        {
          id: 'kit-only',
          assetId: 'equipment.first-aid-kit',
          labelKey: 'm01.ppe.opt.kit',
        },
        {
          id: 'no-ppe',
          assetId: 'standing-side',
          labelKey: 'm01.ppe.opt.none',
        },
      ],
      correctOptionId: 'gloves',
    },
    {
      id: 'approach-decision',
      mechanic: 'choice-select',
      titleKey: 'm01.approach.title',
      instructionKey: 'm01.approach.instruction',
      hintKey: 'm01.approach.hint',
      criticalOnFail: true,
      contextSceneAssetId: 'scene.road-accident',
      options: [
        { id: 'rush', labelKey: 'm01.approach.yes' },
        { id: 'secure-first', labelKey: 'm01.approach.no' },
      ],
      correctOptionId: 'secure-first',
    },
  ],
  scoring: {
    version: '0.3.0-draft',
    awardId: 'badge-scene-assessment',
    awardLabelKey: 'm01.award',
    passRequiresNoCritical: true,
  },
}
