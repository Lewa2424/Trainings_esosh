import type { Scenario } from '../../engine/types'

/** Module 07 — Стороннє тіло. DRAFT sequence from scenario only, not from filenames. */
export const airwayObstructionScenario: Scenario = {
  id: 'airway-obstruction',
  version: '0.1.0-draft',
  contentVersion: '0.1.0-draft',
  scoringVersion: '0.1.0-draft',
  assetKitVersion: 'library@0.2.0',
  localeDefault: 'uk',
  kind: 'combined',
  info: {
    heroAssetId: 'standing',
    sections: [],
    acknowledgeKey: 'info.acknowledge',
  },
  titleKey: 'm07.title',
  subtitleKey: 'm07.subtitle',
  disclaimerKey: 'm07.disclaimer',
  modes: ['train', 'exam'],
  reviewStatus: 'draft',
  ui: {
    previewAssetIds: [
      'm07-choking-standing',
    ],
    showStepProgress: true,
    showRhythmMetrics: false,
  },
  steps: [
    {
      id: 'recognize',
      mechanic: 'image-select',
      titleKey: 'm07.recog.title',
      instructionKey: 'm07.recog.instruction',
      hintKey: 'm07.recog.hint',
      criticalOnFail: true,
      options: [
        {
          id: 'choking',
          assetId: 'm07-choking-standing',
          labelKey: 'm07.recog.opt.choking',
        },
        {
          id: 'neutral',
          assetId: 'neutral-standing-alt',
          labelKey: 'm07.recog.opt.neutral',
        },
        {
          id: 'sitting',
          assetId: 'sitting',
          labelKey: 'm07.recog.opt.sitting',
        },
      ],
      correctOptionId: 'choking',
    },
    {
      id: 'encourage-cough',
      mechanic: 'choice-select',
      titleKey: 'm07.cough.title',
      instructionKey: 'm07.cough.instruction',
      hintKey: 'm07.cough.hint',
      criticalOnFail: false,
      options: [
        { id: 'cough', labelKey: 'm07.cough.opt.cough' },
        { id: 'water', labelKey: 'm07.cough.opt.water' },
        { id: 'ignore', labelKey: 'm07.cough.opt.ignore' },
      ],
      correctOptionId: 'cough',
    },
    {
      id: 'back-blows',
      mechanic: 'image-select',
      titleKey: 'm07.blows.title',
      instructionKey: 'm07.blows.instruction',
      hintKey: 'm07.blows.hint',
      criticalOnFail: true,
      options: [
        {
          id: 'bent',
          assetId: 'choking-bent-forward',
          labelKey: 'm07.blows.opt.bent',
        },
        {
          id: 'rescuer',
          assetId: 'choking-rescuer-pose',
          labelKey: 'm07.blows.opt.rescuer',
        },
        {
          id: 'walk',
          assetId: 'standing',
          labelKey: 'm07.blows.opt.walk',
        },
      ],
      correctOptionId: 'bent',
    },
    {
      id: 'abdominal',
      mechanic: 'choice-select',
      titleKey: 'm07.abd.title',
      instructionKey: 'm07.abd.instruction',
      hintKey: 'm07.abd.hint',
      criticalOnFail: true,
      options: [
        { id: 'thrusts', labelKey: 'm07.abd.opt.thrusts' },
        { id: 'shake', labelKey: 'm07.abd.opt.shake' },
        { id: 'leave', labelKey: 'm07.abd.opt.leave' },
      ],
      correctOptionId: 'thrusts',
    },
  ],
  scoring: {
    version: '0.1.0-draft',
    awardId: 'badge-airway-obstruction',
    passRequiresNoCritical: true,
  },
}
