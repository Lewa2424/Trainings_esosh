import type { Scenario } from '../../engine/types'

/**
 * Module 08 — Компресії грудної клітки (combined: compact intro + practice).
 *
 * Context: adult, unresponsive, no normal breathing, hard surface; help called.
 * Browser does NOT measure depth, force, or chest recoil — explained in intro,
 * never scored as fake cm/force metrics.
 *
 * Graphics (Character Kit only — no geometric human stubs):
 * - Briefing: single supine victim (`supine-side`); never show correct hand pose in exam idle.
 * - Hand position: text cards until three distinct full-body/hand placement photos exist.
 *   Kit `hands-a/b/c` are near-identical correct-pose crops — not usable as three options.
 * - Zone: `chest-closeup`. Rhythm: `hands-a` (chest + rescuer hands) + press pulse.
 * - Do not use M07 abdominal-thrust hand packs here.
 *
 * Sources (draft): MOZ №441 (09.03.2022); ERC 2025 Adult BLS — see module docs.
 */
export const cprCompressionsScenario: Scenario = {
  id: 'cpr-compressions',
  version: '0.2.1-draft',
  contentVersion: '0.2.1-draft',
  scoringVersion: '0.2.0-draft',
  assetKitVersion: 'library@0.2.0+m08-kit-graphics',
  localeDefault: 'uk',
  kind: 'combined',
  titleKey: 'cpr.title',
  subtitleKey: 'cpr.subtitle',
  disclaimerKey: 'cpr.disclaimer',
  modes: ['train', 'exam'],
  reviewStatus: 'draft',
  info: {
    // No hero on intro: practice stages own the illustrations.
    acknowledgeKey: 'nav.continuePractice',
    acknowledgmentId: 'ack-cpr-compressions-read',
    acknowledgmentLabelKey: 'cpr.ackLabel',
    sections: [
      { titleKey: 'cpr.sec.context.title', bodyKey: 'cpr.sec.context.body' },
      { titleKey: 'cpr.sec.hands.title', bodyKey: 'cpr.sec.hands.body' },
      { titleKey: 'cpr.sec.quality.title', bodyKey: 'cpr.sec.quality.body' },
      { titleKey: 'cpr.sec.limits.title', bodyKey: 'cpr.sec.limits.body' },
    ],
  },
  ui: {
    /** One Character Kit supine figure — not a two-image chest+schematic stack. */
    previewAssetIds: ['supine-side'],
    showRhythmMetrics: true,
    showStepProgress: true,
  },
  steps: [
    {
      id: 'hand-position',
      // Text cards: kit hands-a/b/c do not differ enough to teach three placements.
      mechanic: 'choice-select',
      titleKey: 'cpr.hands.title',
      instructionKey: 'cpr.hands.instruction',
      hintKey: 'cpr.hands.hint',
      criticalOnFail: false,
      options: [
        {
          id: 'correct',
          labelKey: 'cpr.hands.opt.correct',
        },
        {
          id: 'flat',
          labelKey: 'cpr.hands.opt.flat',
          wrongExplainKey: 'cpr.hands.why.flat',
        },
        {
          id: 'abdomen',
          labelKey: 'cpr.hands.opt.abdomen',
          wrongExplainKey: 'cpr.hands.why.abdomen',
        },
      ],
      correctOptionId: 'correct',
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
      successCalloutKey: 'cpr.zone.ok',
      successDetailKey: 'cpr.zone.detail',
      // Calibrated to chest-closeup lower-sternum band (not nipples/ribs/abdomen/xiphoid tip).
      // Draft pending visual QA re-measure on all viewports.
      regions: [
        {
          id: 'sternum-lower',
          shape: 'ellipse',
          cx: 0.5,
          cy: 0.56,
          rx: 0.09,
          ry: 0.14,
          labelKey: 'cpr.zone.region',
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
      /** Chest with rescuer hands (Character Kit) — not bare closeup, not M07 abd hands. */
      sceneAssetId: 'hands-a',
      requireRegionId: 'sternum-lower',
      regions: [
        {
          id: 'sternum-lower',
          shape: 'ellipse',
          cx: 0.5,
          cy: 0.52,
          rx: 0.14,
          ry: 0.16,
          labelKey: 'cpr.zone.region',
        },
      ],
      /** Safety ceiling only — exercise ends at targetPressCount when set */
      durationMs: 45000,
      targetPressCount: 30,
      targetBpm: [100, 120],
      goodIntervalMs: [500, 600],
      minAccuracy: 0.9,
      minRhythmRatio: 0.7,
      minPresses: 24,
    },
  ],
  scoring: {
    version: '0.2.0-draft',
    awardId: 'badge-cpr-rhythm',
    awardLabelKey: 'result.award.cpr',
    passRequiresNoCritical: true,
    awardOnlyInExam: true,
  },
}
