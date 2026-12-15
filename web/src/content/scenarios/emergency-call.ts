import type { Scenario } from '../../engine/types'

/**
 * Module 03 — Виклик екстреної допомоги.
 * DRAFT dialogue criteria — educational script, not a live dispatcher protocol.
 * Number / phrasing must be verified for Ukraine (103 / 112) before certification.
 */
export const emergencyCallScenario: Scenario = {
  id: 'emergency-call',
  version: '0.1.0-draft',
  contentVersion: '0.1.0-draft',
  scoringVersion: '0.1.0-draft',
  assetKitVersion: 'library@0.2.0',
  localeDefault: 'uk',
  kind: 'interactive',
  titleKey: 'm03.title',
  subtitleKey: 'm03.subtitle',
  disclaimerKey: 'm03.disclaimer',
  modes: ['train', 'exam'],
  reviewStatus: 'draft',
  ui: {
    previewAssetIds: [
      'ui.phone-frame',
    ],
    showStepProgress: true,
    showRhythmMetrics: false,
  },
  steps: [
    {
      id: 'pick-channel',
      mechanic: 'image-select',
      titleKey: 'm03.channel.title',
      instructionKey: 'm03.channel.instruction',
      hintKey: 'm03.channel.hint',
      criticalOnFail: true,
      options: [
        {
          id: 'phone',
          assetId: 'ui.phone-frame',
          labelKey: 'm03.channel.opt.phone',
        },
        {
          id: 'wander',
          assetId: 'standing',
          labelKey: 'm03.channel.opt.wander',
        },
        {
          id: 'kit',
          assetId: 'equipment.first-aid-kit',
          labelKey: 'm03.channel.opt.kit',
        },
      ],
      correctOptionId: 'phone',
    },
    {
      id: 'say-location',
      mechanic: 'choice-select',
      titleKey: 'm03.location.title',
      instructionKey: 'm03.location.instruction',
      hintKey: 'm03.location.hint',
      criticalOnFail: true,
      frameAssetId: 'ui.phone-frame',
      options: [
        { id: 'precise', labelKey: 'm03.location.opt.precise' },
        { id: 'vague', labelKey: 'm03.location.opt.vague' },
        { id: 'skip', labelKey: 'm03.location.opt.skip' },
      ],
      correctOptionId: 'precise',
    },
    {
      id: 'say-what',
      mechanic: 'choice-select',
      titleKey: 'm03.what.title',
      instructionKey: 'm03.what.instruction',
      hintKey: 'm03.what.hint',
      criticalOnFail: true,
      frameAssetId: 'ui.phone-frame',
      options: [
        { id: 'facts', labelKey: 'm03.what.opt.facts' },
        { id: 'panic', labelKey: 'm03.what.opt.panic' },
        { id: 'delay', labelKey: 'm03.what.opt.delay' },
      ],
      correctOptionId: 'facts',
    },
    {
      id: 'stay-on-line',
      mechanic: 'choice-select',
      titleKey: 'm03.stay.title',
      instructionKey: 'm03.stay.instruction',
      hintKey: 'm03.stay.hint',
      criticalOnFail: false,
      frameAssetId: 'ui.phone-frame',
      options: [
        { id: 'follow', labelKey: 'm03.stay.opt.follow' },
        { id: 'hangup', labelKey: 'm03.stay.opt.hangup' },
      ],
      correctOptionId: 'follow',
    },
  ],
  scoring: {
    version: '0.1.0-draft',
    awardId: 'badge-emergency-call',
    passRequiresNoCritical: true,
  },
}
