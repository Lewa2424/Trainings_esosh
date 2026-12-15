import type { Scenario } from '../../engine/types'

/** Module 09 — Штучні вдихи та цикл СЛР. DRAFT. */
export const rescueBreathsScenario: Scenario = {
  id: 'rescue-breaths-cpr-cycle',
  version: '0.1.0-draft',
  contentVersion: '0.1.0-draft',
  scoringVersion: '0.1.0-draft',
  assetKitVersion: 'library@0.2.0',
  localeDefault: 'uk',
  kind: 'interactive',
  titleKey: 'm09.title',
  subtitleKey: 'm09.subtitle',
  disclaimerKey: 'm09.disclaimer',
  modes: ['train', 'exam'],
  reviewStatus: 'draft',
  ui: {
    previewAssetIds: [
      'airway-head-profile',
      'cpr-pocket-mask',
    ],
    showStepProgress: true,
    showRhythmMetrics: false,
  },
  steps: [
    {
      id: 'airway',
      mechanic: 'image-select',
      titleKey: 'm09.airway.title',
      instructionKey: 'm09.airway.instruction',
      hintKey: 'm09.airway.hint',
      criticalOnFail: true,
      options: [
        {
          id: 'open',
          assetId: 'airway-head-profile',
          labelKey: 'm09.airway.opt.open',
        },
        {
          id: 'closed',
          assetId: 'head-front-closed',
          labelKey: 'm09.airway.opt.closed',
        },
        {
          id: 'mask-case',
          assetId: 'mask-case-reference',
          labelKey: 'm09.airway.opt.case',
        },
      ],
      correctOptionId: 'open',
    },
    {
      id: 'barrier',
      mechanic: 'image-select',
      titleKey: 'm09.barrier.title',
      instructionKey: 'm09.barrier.instruction',
      hintKey: 'm09.barrier.hint',
      criticalOnFail: false,
      options: [
        {
          id: 'mask',
          assetId: 'cpr-pocket-mask',
          labelKey: 'm09.barrier.opt.mask',
        },
        {
          id: 'film',
          assetId: 'barrier-film-reference',
          labelKey: 'm09.barrier.opt.film',
        },
        {
          id: 'none',
          assetId: 'standing',
          labelKey: 'm09.barrier.opt.none',
        },
      ],
      correctOptionId: 'mask',
    },
    {
      id: 'seal',
      mechanic: 'image-select',
      titleKey: 'm09.seal.title',
      instructionKey: 'm09.seal.instruction',
      hintKey: 'm09.seal.hint',
      criticalOnFail: true,
      options: [
        {
          id: 'sealed',
          assetId: 'airway-mask-hands',
          labelKey: 'm09.seal.opt.sealed',
        },
        {
          id: 'hands-only',
          assetId: 'airway-head-hands',
          labelKey: 'm09.seal.opt.hands',
        },
        {
          id: 'away',
          assetId: 'standing',
          labelKey: 'm09.seal.opt.away',
        },
      ],
      correctOptionId: 'sealed',
    },
    {
      id: 'cycle',
      mechanic: 'choice-select',
      titleKey: 'm09.cycle.title',
      instructionKey: 'm09.cycle.instruction',
      hintKey: 'm09.cycle.hint',
      criticalOnFail: true,
      options: [
        { id: '30-2', labelKey: 'm09.cycle.opt.302' },
        { id: '5-1', labelKey: 'm09.cycle.opt.51' },
        { id: 'breaths-only', labelKey: 'm09.cycle.opt.breaths' },
      ],
      correctOptionId: '30-2',
    },
  ],
  scoring: {
    version: '0.1.0-draft',
    awardId: 'badge-cpr-cycle',
    passRequiresNoCritical: true,
  },
}
