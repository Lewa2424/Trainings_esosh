import type { Scenario } from '../../engine/types'

/**
 * Module 06 — Тампонування рани (combined).
 * Axillary / junctional deep wound — ordinary limb TQ not applicable.
 * Kit variant A (default): hemostatic available; gauze also acceptable.
 * Kit variant B (docs): omit hemostatic — gauze only. Switch via KIT_HAS_HEMOSTATIC.
 * Timers (MOZ №441): hemo 3 min → 3 s sim; gauze 10 min → 10 s sim (×60).
 * Medical status: draft — docs/modules/06-wound-packing-medical.md
 * Packing visuals: educational SVG cavity (photo assets are not axillary).
 */

/** Demo kit A includes hemostatic; set false to exercise kit B (gauze only). */
const KIT_HAS_HEMOSTATIC = true

const FILL_COUNT = 4

const PRESS_ZONE = {
  id: 'wound-press',
  shape: 'ellipse' as const,
  cx: 0.5,
  cy: 0.48,
  rx: 0.22,
  ry: 0.18,
  labelKey: 'm06.pressure.zone',
}

const PACK_TARGET = {
  id: 'cavity',
  shape: 'ellipse' as const,
  cx: 0.5,
  cy: 0.48,
  rx: 0.2,
  ry: 0.16,
  labelKey: 'm06.pack.zone',
}

const kitOptions = KIT_HAS_HEMOSTATIC
  ? [
      {
        id: 'hemostatic',
        assetId: 'hemostatic-pack',
        labelKey: 'm06.equip.hemo',
      },
      {
        id: 'gauze',
        assetId: 'gauze-roll',
        labelKey: 'm06.equip.gauze',
      },
      {
        id: 'pads',
        assetId: 'gauze-pads',
        labelKey: 'm06.equip.pads',
        wrongExplainKey: 'm06.material.why.pads',
      },
      {
        id: 'tq',
        assetId: 'tourniquet',
        labelKey: 'm06.equip.tq',
        wrongExplainKey: 'm06.material.why.tq',
      },
      {
        id: 'shears',
        assetId: 'trauma-shears',
        labelKey: 'm06.equip.shears',
        wrongExplainKey: 'm06.material.why.shears',
      },
      {
        id: 'gloves',
        assetId: 'gloves-pair',
        labelKey: 'm06.equip.gloves',
        wrongExplainKey: 'm06.material.why.gloves',
      },
    ]
  : [
      {
        id: 'gauze',
        assetId: 'gauze-roll',
        labelKey: 'm06.equip.gauze',
      },
      {
        id: 'pads',
        assetId: 'gauze-pads',
        labelKey: 'm06.equip.pads',
        wrongExplainKey: 'm06.material.why.pads',
      },
      {
        id: 'tq',
        assetId: 'tourniquet',
        labelKey: 'm06.equip.tq',
        wrongExplainKey: 'm06.material.why.tq',
      },
      {
        id: 'shears',
        assetId: 'trauma-shears',
        labelKey: 'm06.equip.shears',
        wrongExplainKey: 'm06.material.why.shears',
      },
      {
        id: 'gloves',
        assetId: 'gloves-pair',
        labelKey: 'm06.equip.gloves',
        wrongExplainKey: 'm06.material.why.gloves',
      },
    ]

const correctMaterialIds = KIT_HAS_HEMOSTATIC
  ? ['hemostatic', 'gauze']
  : ['gauze']

export const woundPackingScenario: Scenario = {
  id: 'wound-packing',
  version: '0.3.1-draft',
  contentVersion: '0.3.1-draft',
  scoringVersion: '0.3.1-draft',
  assetKitVersion: 'library@0.2.0',
  localeDefault: 'uk',
  kind: 'combined',
  titleKey: 'm06.title',
  subtitleKey: 'm06.subtitle',
  disclaimerKey: 'm06.disclaimer',
  modes: ['train', 'exam'],
  reviewStatus: 'draft',
  info: {
    visual: 'wound-packing-materials',
    acknowledgeKey: 'nav.continuePractice',
    acknowledgmentId: 'ack-wound-packing-read',
    acknowledgmentLabelKey: 'm06.ackLabel',
    sections: [
      { titleKey: 'm06.sec.what.title', bodyKey: 'm06.sec.what.body' },
      { titleKey: 'm06.sec.when.title', bodyKey: 'm06.sec.when.body' },
      { titleKey: 'm06.sec.diff.title', bodyKey: 'm06.sec.diff.body' },
      { titleKey: 'm06.sec.materials.title', bodyKey: 'm06.sec.materials.body' },
      { titleKey: 'm06.sec.pressure.title', bodyKey: 'm06.sec.pressure.body' },
      { titleKey: 'm06.sec.assess.title', bodyKey: 'm06.sec.assess.body' },
      { titleKey: 'm06.sec.limits.title', bodyKey: 'm06.sec.limits.body' },
    ],
  },
  ui: {
    previewAssetIds: ['gauze-roll', 'hemostatic-pack', 'gloves-pair'],
    showStepProgress: true,
    showRhythmMetrics: false,
  },
  steps: [
    {
      id: 'need-packing',
      mechanic: 'choice-select',
      titleKey: 'm06.need.title',
      instructionKey: 'm06.need.instruction',
      hintKey: 'm06.need.hint',
      criticalOnFail: true,
      contextPackFill: 0,
      contextPackBleeding: true,
      contextPackBleedOutcome: 'active',
      contextMessageKey: 'm06.need.context',
      options: [
        { id: 'pack-pressure', labelKey: 'm06.need.opt.pack' },
        {
          id: 'light-dressing',
          labelKey: 'm06.need.opt.light',
          wrongExplainKey: 'm06.need.why.light',
        },
        {
          id: 'wait-medics',
          labelKey: 'm06.need.opt.wait',
          wrongExplainKey: 'm06.need.why.wait',
        },
      ],
      correctOptionId: 'pack-pressure',
    },
    {
      id: 'pick-material',
      mechanic: 'image-select',
      titleKey: 'm06.material.title',
      instructionKey: KIT_HAS_HEMOSTATIC
        ? 'm06.material.instruction.hemo'
        : 'm06.material.instruction.gauze',
      hintKey: KIT_HAS_HEMOSTATIC
        ? 'm06.material.hint.hemo'
        : 'm06.material.hint.gauze',
      criticalOnFail: true,
      options: kitOptions,
      correctOptionId: correctMaterialIds[0],
      correctOptionIds: correctMaterialIds,
    },
    {
      id: 'prep-help',
      mechanic: 'choice-select',
      titleKey: 'm06.prep.title',
      instructionKey: 'm06.prep.instruction',
      hintKey: 'm06.prep.hint',
      contextMessageKey: 'm06.prep.context',
      contextPackFill: 0,
      contextPackBleeding: true,
      contextPackBleedOutcome: 'active',
      equipmentLabelKey: 'm06.prep.kit',
      equipmentItems: [
        { assetId: 'gloves-pair', labelKey: 'm06.equip.gloves' },
        ...(KIT_HAS_HEMOSTATIC
          ? [{ assetId: 'hemostatic-pack', labelKey: 'm06.equip.hemo' }]
          : []),
        { assetId: 'gauze-roll', labelKey: 'm06.equip.gauze' },
        { assetId: 'gauze-pads', labelKey: 'm06.equip.pads' },
      ],
      criticalOnFail: false,
      options: [
        { id: 'gloves-help', labelKey: 'm06.prep.opt.ready' },
        {
          id: 'delay',
          labelKey: 'm06.prep.opt.delay',
          wrongExplainKey: 'm06.prep.why.delay',
        },
      ],
      correctOptionId: 'gloves-help',
    },
    {
      id: 'initial-pressure',
      mechanic: 'hold-pressure',
      titleKey: 'm06.pressure0.title',
      instructionKey: 'm06.pressure0.instruction',
      hintKey: 'm06.pressure0.hint',
      criticalOnFail: true,
      sceneAssetId: 'packing-cavity',
      pressingAssetId: 'gloved-hand-palm-down',
      cavityFill: 0,
      cavityFillCount: FILL_COUNT,
      holdMs: 3000,
      awaitContinue: true,
      allowRetryInTrain: true,
      holdHintKey: 'm06.pressure.holding',
      releaseWarnKey: 'm06.pressure.released',
      successResultKey: 'm06.pressure0.result',
      regions: [PRESS_ZONE],
      correctRegionIds: ['wound-press'],
    },
    {
      id: 'pack-wound',
      mechanic: 'wound-pack',
      titleKey: 'm06.pack.title',
      instructionKey: 'm06.pack.instruction',
      hintKey: 'm06.pack.hint',
      criticalOnFail: true,
      fillCount: FILL_COUNT,
      itemAssetId: 'gauze-roll',
      itemLabelKey: 'm06.pack.item',
      itemFromPrior: {
        stepId: 'pick-material',
        metricKey: 'optionId',
        map: {
          hemostatic: {
            assetId: 'hemostatic-pack',
            labelKey: 'm06.equip.hemo',
            material: 'hemostatic',
          },
          gauze: {
            assetId: 'gauze-roll',
            labelKey: 'm06.equip.gauze',
            material: 'gauze',
          },
        },
        fallback: KIT_HAS_HEMOSTATIC
          ? {
              assetId: 'hemostatic-pack',
              labelKey: 'm06.equip.hemo',
              material: 'hemostatic',
            }
          : {
              assetId: 'gauze-roll',
              labelKey: 'm06.equip.gauze',
              material: 'gauze',
            },
      },
      target: PACK_TARGET,
      allowRetryInTrain: true,
      awaitContinue: true,
      wrongPlaceKey: 'm06.pack.wrong',
      controlHintKey: 'm06.pack.control',
      trainCueKey: 'm06.pack.trainCue',
      successResultKey: 'm06.pack.result',
    },
    {
      id: 'post-pack-pressure',
      mechanic: 'hold-pressure',
      titleKey: 'm06.pressure1.title',
      instructionKey: 'm06.pressure1.instruction',
      hintKey: 'm06.pressure1.hint',
      criticalOnFail: true,
      sceneAssetId: 'packing-cavity',
      pressingAssetId: 'gloved-hand-palm-down',
      cavityFill: FILL_COUNT,
      cavityFillCount: FILL_COUNT,
      /** Fallback sim ms if material metric missing */
      holdMs: 3000,
      holdMsFromPrior: {
        stepId: 'pick-material',
        metricKey: 'optionId',
        map: {
          hemostatic: 3000,
          gauze: 10000,
        },
        fallbackMs: KIT_HAS_HEMOSTATIC ? 3000 : 10000,
      },
      realDurationFromPrior: {
        stepId: 'pick-material',
        metricKey: 'optionId',
        map: {
          hemostatic: 'hemostatic',
          gauze: 'gauze',
        },
        fallbackKey: KIT_HAS_HEMOSTATIC ? 'hemostatic' : 'gauze',
      },
      durationPanel: {
        titleKey: 'm06.pressure1.durationTitle',
        noteKey: 'm06.pressure1.durationNote',
        fallbackVariant: KIT_HAS_HEMOSTATIC ? 'hemostatic' : 'gauze',
        variants: {
          hemostatic: {
            realValueKey: 'm06.pressure1.val.3min',
            simValueKey: 'm06.pressure1.val.3s',
          },
          gauze: {
            realValueKey: 'm06.pressure1.val.10min',
            simValueKey: 'm06.pressure1.val.10s',
          },
        },
      },
      awaitContinue: true,
      allowRetryInTrain: true,
      holdHintKey: 'm06.pressure.holding',
      releaseWarnKey: 'm06.pressure.released',
      successResultKey: 'm06.pressure1.result',
      regions: [PRESS_ZONE],
      correctRegionIds: ['wound-press'],
    },
    {
      id: 'assess-stopped',
      mechanic: 'choice-select',
      titleKey: 'm06.assess.title',
      instructionKey: 'm06.assessA.instruction',
      /** Train-only non-spoiling cue; exam shows no bleed spoilers */
      hintKey: 'm06.assess.hint.observe',
      examHideContextMessage: true,
      contextPackFill: FILL_COUNT,
      contextPackBleeding: false,
      contextPackBleedOutcome: 'stopped',
      criticalOnFail: true,
      options: [
        { id: 'stopped', labelKey: 'm06.assess.opt.stopped' },
        {
          id: 'continues',
          labelKey: 'm06.assess.opt.continues',
          wrongExplainKey: 'm06.assessA.why.continues',
        },
      ],
      correctOptionId: 'stopped',
    },
    {
      id: 'next-stopped',
      mechanic: 'choice-select',
      titleKey: 'm06.nextA.title',
      instructionKey: 'm06.nextA.instruction',
      hintKey: 'm06.nextA.hint',
      contextMessageKey: 'm06.nextA.context',
      contextPackFill: FILL_COUNT,
      contextPackBleeding: false,
      contextPackBleedOutcome: 'stopped',
      criticalOnFail: true,
      options: [
        { id: 'monitor', labelKey: 'm06.nextA.opt.monitor' },
        {
          id: 'remove',
          labelKey: 'm06.nextA.opt.remove',
          wrongExplainKey: 'm06.nextA.why.remove',
        },
        {
          id: 'leave',
          labelKey: 'm06.nextA.opt.leave',
          wrongExplainKey: 'm06.nextA.why.leave',
        },
      ],
      correctOptionId: 'monitor',
    },
    {
      id: 'assess-continues',
      mechanic: 'choice-select',
      titleKey: 'm06.assess.title',
      instructionKey: 'm06.assessB.instruction',
      hintKey: 'm06.assess.hint.observe',
      introMessageKey: 'm06.assess.bridge',
      examHideContextMessage: true,
      contextPackFill: FILL_COUNT,
      contextPackBleeding: true,
      contextPackBleedOutcome: 'ongoing',
      criticalOnFail: true,
      options: [
        { id: 'continues', labelKey: 'm06.assess.opt.continues' },
        {
          id: 'stopped',
          labelKey: 'm06.assess.opt.stopped',
          wrongExplainKey: 'm06.assessB.why.stopped',
        },
      ],
      correctOptionId: 'continues',
    },
    {
      id: 'next-continues',
      mechanic: 'choice-select',
      titleKey: 'm06.nextB.title',
      instructionKey: 'm06.nextB.instruction',
      hintKey: 'm06.nextB.hint',
      contextMessageKey: 'm06.nextB.context',
      contextPackFill: FILL_COUNT,
      contextPackBleeding: true,
      contextPackBleedOutcome: 'ongoing',
      criticalOnFail: true,
      options: [
        { id: 'repack-or-pressure', labelKey: 'm06.nextB.opt.repack' },
        {
          id: 'stop-pressure',
          labelKey: 'm06.nextB.opt.stop',
          wrongExplainKey: 'm06.nextB.why.stop',
        },
        {
          id: 'abandon',
          labelKey: 'm06.nextB.opt.abandon',
          wrongExplainKey: 'm06.nextB.why.abandon',
        },
      ],
      correctOptionId: 'repack-or-pressure',
    },
  ],
  scoring: {
    version: '0.3.1-draft',
    awardId: 'badge-wound-packing',
    awardLabelKey: 'm06.award',
    passRequiresNoCritical: true,
    awardOnlyInExam: true,
  },
}
