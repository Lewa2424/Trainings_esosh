import type { Scenario } from '../../engine/types'

/**
 * Module 02 — Первинний огляд постраждалого (combined).
 * Medical criteria: draft until expert review (МОЗ №441) — see docs/dev-module-notes.md.
 */
export const primarySurveyScenario: Scenario = {
  id: 'primary-survey',
  version: '0.2.0-draft',
  contentVersion: '0.2.0-draft',
  scoringVersion: '0.2.0-draft',
  assetKitVersion: 'library@0.2.0',
  localeDefault: 'uk',
  kind: 'combined',
  titleKey: 'm02.title',
  subtitleKey: 'm02.subtitle',
  disclaimerKey: 'm02.disclaimer',
  modes: ['train', 'exam'],
  reviewStatus: 'draft',
  info: {
    heroAssetId: 'supine-side',
    acknowledgeKey: 'nav.continuePractice',
    acknowledgmentId: 'ack-primary-survey-read',
    acknowledgmentLabelKey: 'm02.ackLabel',
    sections: [
      { titleKey: 'm02.sec.why.title', bodyKey: 'm02.sec.why.body' },
      { titleKey: 'm02.sec.abc.title', bodyKey: 'm02.sec.abc.body' },
      { titleKey: 'm02.sec.practice.title', bodyKey: 'm02.sec.practice.body' },
    ],
  },
  ui: {
    previewAssetIds: ['supine-side', 'chest-closeup'],
    showStepProgress: true,
    showRhythmMetrics: false,
  },
  steps: [
    {
      id: 'check-response',
      mechanic: 'hotspot',
      titleKey: 'm02.response.title',
      instructionKey: 'm02.response.instruction',
      hintKey: 'm02.response.hint',
      criticalOnFail: true,
      sceneAssetId: 'supine-side',
      allowRetryInTrain: true,
      regions: [
        {
          id: 'shoulders',
          shape: 'ellipse',
          cx: 0.42,
          cy: 0.38,
          rx: 0.14,
          ry: 0.12,
          labelKey: 'm02.response.zone',
        },
      ],
      correctRegionIds: ['shoulders'],
    },
    {
      id: 'open-airway',
      mechanic: 'image-select',
      titleKey: 'm02.airway.title',
      instructionKey: 'm02.airway.instruction',
      hintKey: 'm02.airway.hint',
      criticalOnFail: true,
      contextSceneAssetId: 'supine-side',
      options: [
        {
          id: 'tilt',
          assetId: 'airway-head-profile',
          labelKey: 'm02.airway.opt.tilt',
        },
        {
          id: 'closed',
          assetId: 'head-front-closed',
          labelKey: 'm02.airway.opt.closed',
        },
        {
          id: 'ignore',
          assetId: 'standing',
          labelKey: 'm02.airway.opt.ignore',
        },
      ],
      correctOptionId: 'tilt',
    },
    {
      id: 'check-breathing',
      mechanic: 'hotspot',
      titleKey: 'm02.breathing.title',
      instructionKey: 'm02.breathing.instruction',
      hintKey: 'm02.breathing.hint',
      criticalOnFail: true,
      sceneAssetId: 'chest-closeup',
      allowRetryInTrain: true,
      regions: [
        {
          id: 'chest-rise',
          shape: 'ellipse',
          cx: 0.5,
          cy: 0.55,
          rx: 0.18,
          ry: 0.22,
          labelKey: 'm02.breathing.zone',
        },
      ],
      correctRegionIds: ['chest-rise'],
    },
    {
      id: 'next-action',
      mechanic: 'image-select',
      titleKey: 'm02.next.title',
      instructionKey: 'm02.next.instruction',
      hintKey: 'm02.next.hint',
      criticalOnFail: true,
      options: [
        {
          id: 'call-help',
          assetId: 'ui.phone-frame',
          labelKey: 'm02.next.opt.call',
        },
        {
          id: 'walk-away',
          assetId: 'standing',
          labelKey: 'm02.next.opt.leave',
        },
        {
          id: 'kit-only',
          assetId: 'equipment.first-aid-kit',
          labelKey: 'm02.next.opt.kit',
        },
      ],
      correctOptionId: 'call-help',
    },
  ],
  scoring: {
    version: '0.2.0-draft',
    awardId: 'badge-primary-survey',
    awardLabelKey: 'm02.award',
    passRequiresNoCritical: true,
  },
}
