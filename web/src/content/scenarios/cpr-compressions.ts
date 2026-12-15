import type { Scenario } from '../../engine/types'

/**
 * Provisional medical criteria — draft until expert review.
 * Correct hand option is scenario config only (not inferred from artwork).
 * hands-b chosen as provisional placeholder; B/C are visually close per kit README.
 */
export const cprCompressionsScenario: Scenario = {
  id: 'cpr-compressions',
  version: '0.1.0',
  contentVersion: '0.1.0',
  scoringVersion: '0.1.0',
  assetKitVersion: '0.1.0',
  localeDefault: 'uk',
  kind: 'interactive',
  titleKey: 'cpr.title',
  subtitleKey: 'cpr.subtitle',
  disclaimerKey: 'cpr.disclaimer',
  modes: ['train', 'exam'],
  reviewStatus: 'draft',
  ui: {
    previewAssetIds: ['chest-closeup', 'hands-b'],
    showRhythmMetrics: true,
    showStepProgress: true,
  },
  steps: [
    {
      id: 'hand-position',
      mechanic: 'image-select',
      titleKey: 'cpr.hands.title',
      instructionKey: 'cpr.hands.instruction',
      hintKey: 'cpr.hands.hint',
      criticalOnFail: false,
      options: [
        { id: 'a', assetId: 'hands-a' },
        { id: 'b', assetId: 'hands-b' },
        { id: 'c', assetId: 'hands-c' },
      ],
      correctOptionId: 'b',
    },
    {
      id: 'compression-zone',
      mechanic: 'hotspot',
      titleKey: 'cpr.zone.title',
      instructionKey: 'cpr.zone.instruction',
      hintKey: 'cpr.zone.hint',
      criticalOnFail: true,
      sceneAssetId: 'chest-closeup',
      allowRetryInTrain: true,
      regions: [
        {
          id: 'sternum-lower',
          shape: 'ellipse',
          cx: 0.5,
          cy: 0.58,
          rx: 0.1,
          ry: 0.16,
        },
      ],
      correctRegionIds: ['sternum-lower'],
    },
    {
      id: 'rhythm',
      mechanic: 'rhythm',
      titleKey: 'cpr.rhythm.title',
      instructionKey: 'cpr.rhythm.instruction',
      hintKey: 'cpr.rhythm.hint',
      criticalOnFail: false,
      sceneAssetId: 'chest-closeup',
      requireRegionId: 'sternum-lower',
      regions: [
        {
          id: 'sternum-lower',
          shape: 'ellipse',
          cx: 0.5,
          cy: 0.58,
          rx: 0.12,
          ry: 0.18,
        },
      ],
      durationMs: 15000,
      targetBpm: [100, 120],
      goodIntervalMs: [500, 600],
      minAccuracy: 0.9,
      minRhythmRatio: 0.7,
    },
  ],
  scoring: {
    version: '0.1.0',
    awardId: 'badge-cpr-rhythm',
    awardLabelKey: 'result.award.cpr',
    passRequiresNoCritical: true,
  },
}
