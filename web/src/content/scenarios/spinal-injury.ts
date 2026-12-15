import type { Scenario } from '../../engine/types'

/** Module 12 — Підозра на травму хребта. DRAFT. No mandatory collar for lay rescuer. */
export const spinalInjuryScenario: Scenario = {
  id: 'spinal-injury',
  version: '0.1.0-draft',
  contentVersion: '0.1.0-draft',
  scoringVersion: '0.1.0-draft',
  assetKitVersion: 'library@0.2.0',
  localeDefault: 'uk',
  kind: 'interactive',
  titleKey: 'm12.title',
  subtitleKey: 'm12.subtitle',
  disclaimerKey: 'm12.disclaimer',
  modes: ['train', 'exam'],
  reviewStatus: 'draft',
  ui: {
    previewAssetIds: [
      'supine-side',
      'm12-thermal-blanket',
    ],
    showStepProgress: true,
    showRhythmMetrics: false,
  },
  steps: [
    {
      id: 'suspect',
      mechanic: 'choice-select',
      titleKey: 'm12.suspect.title',
      instructionKey: 'm12.suspect.instruction',
      hintKey: 'm12.suspect.hint',
      criticalOnFail: true,
      options: [
        { id: 'mechanism', labelKey: 'm12.suspect.opt.mech' },
        { id: 'ignore', labelKey: 'm12.suspect.opt.ignore' },
        { id: 'move-fast', labelKey: 'm12.suspect.opt.move' },
      ],
      correctOptionId: 'mechanism',
    },
    {
      id: 'stabilize',
      mechanic: 'image-select',
      titleKey: 'm12.stab.title',
      instructionKey: 'm12.stab.instruction',
      hintKey: 'm12.stab.hint',
      criticalOnFail: true,
      options: [
        {
          id: 'still',
          assetId: 'supine-side',
          labelKey: 'm12.stab.opt.still',
        },
        {
          id: 'walk',
          assetId: 'standing',
          labelKey: 'm12.stab.opt.walk',
        },
        {
          id: 'sit',
          assetId: 'sitting',
          labelKey: 'm12.stab.opt.sit',
        },
      ],
      correctOptionId: 'still',
    },
    {
      id: 'comfort',
      mechanic: 'image-select',
      titleKey: 'm12.comfort.title',
      instructionKey: 'm12.comfort.instruction',
      hintKey: 'm12.comfort.hint',
      criticalOnFail: false,
      options: [
        {
          id: 'blanket',
          assetId: 'm12-thermal-blanket',
          labelKey: 'm12.comfort.opt.blanket',
        },
        {
          id: 'cone',
          assetId: 'm16-traffic-cone',
          labelKey: 'm12.comfort.opt.cone',
        },
        {
          id: 'plug',
          assetId: 'm15-power-plug',
          labelKey: 'm12.comfort.opt.plug',
        },
      ],
      correctOptionId: 'blanket',
    },
    {
      id: 'no-collar',
      mechanic: 'choice-select',
      titleKey: 'm12.collar.title',
      instructionKey: 'm12.collar.instruction',
      hintKey: 'm12.collar.hint',
      criticalOnFail: true,
      options: [
        { id: 'wait-pros', labelKey: 'm12.collar.opt.wait' },
        { id: 'diy-collar', labelKey: 'm12.collar.opt.diy' },
        { id: 'drag', labelKey: 'm12.collar.opt.drag' },
      ],
      correctOptionId: 'wait-pros',
    },
  ],
  scoring: {
    version: '0.1.0-draft',
    awardId: 'badge-spinal-injury',
    passRequiresNoCritical: true,
  },
}
