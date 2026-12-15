import type { Scenario } from '../../engine/types'

/**
 * Module 02 — Первинний огляд постраждалого (combined).
 *
 * Scenario context (educational): adult sudden collapse indoors; scene safe;
 * no massive bleeding; no spinal-injury mechanism; bystander available.
 *
 * Medical status: draft until expert review.
 * Sources / MOZ №441 vs ERC 2025: docs/modules/02-primary-survey-medical.md
 */
export const primarySurveyScenario: Scenario = {
  id: 'primary-survey',
  version: '0.3.1-draft',
  contentVersion: '0.3.1-draft',
  scoringVersion: '0.3.0-draft',
  assetKitVersion: 'library@0.2.0',
  localeDefault: 'uk',
  kind: 'combined',
  titleKey: 'm02.title',
  subtitleKey: 'm02.subtitle',
  disclaimerKey: 'm02.disclaimer',
  modes: ['train', 'exam'],
  reviewStatus: 'draft',
  info: {
    // Horizontal kit asset for reading layout; practice scenes stay separate
    heroAssetId: 'supine-side',
    acknowledgeKey: 'nav.continuePractice',
    acknowledgmentId: 'ack-primary-survey-read',
    acknowledgmentLabelKey: 'm02.ackLabel',
    sections: [
      { titleKey: 'm02.sec.scene.title', bodyKey: 'm02.sec.scene.body' },
      { titleKey: 'm02.sec.response.title', bodyKey: 'm02.sec.response.body' },
      { titleKey: 'm02.sec.help.title', bodyKey: 'm02.sec.help.body' },
      { titleKey: 'm02.sec.airway.title', bodyKey: 'm02.sec.airway.body' },
      { titleKey: 'm02.sec.breathing.title', bodyKey: 'm02.sec.breathing.body' },
      { titleKey: 'm02.sec.next.title', bodyKey: 'm02.sec.next.body' },
    ],
  },
  ui: {
    previewAssetIds: ['supine-side', 'airway-head-profile'],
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
      sceneAssetId: 'supine-top-candidate',
      allowRetryInTrain: true,
      successCalloutKey: 'm02.response.callout',
      successDetailKey: 'm02.response.noReply',
      // Shoulder joints at top-of-torso band (silhouette y≈0.15–0.18), not mid-chest
      regions: [
        {
          id: 'shoulder-l',
          shape: 'ellipse',
          cx: 0.355,
          cy: 0.16,
          rx: 0.065,
          ry: 0.038,
          labelKey: 'm02.response.zone',
        },
        {
          id: 'shoulder-r',
          shape: 'ellipse',
          cx: 0.645,
          cy: 0.16,
          rx: 0.065,
          ry: 0.038,
          labelKey: 'm02.response.zone',
        },
      ],
      correctRegionIds: ['shoulder-l', 'shoulder-r'],
    },
    {
      id: 'call-help',
      mechanic: 'choice-select',
      titleKey: 'm02.help.title',
      instructionKey: 'm02.help.instruction',
      hintKey: 'm02.help.hint',
      contextMessageKey: 'm02.help.context',
      criticalOnFail: true,
      options: [
        { id: 'assign-bystander', labelKey: 'm02.help.opt.assign' },
        {
          id: 'fetch-kit',
          labelKey: 'm02.help.opt.kit',
          wrongExplainKey: 'm02.help.why.kit',
        },
        {
          id: 'wait-awake',
          labelKey: 'm02.help.opt.wait',
          wrongExplainKey: 'm02.help.why.wait',
        },
      ],
      correctOptionId: 'assign-bystander',
    },
    {
      id: 'open-airway',
      mechanic: 'choice-select',
      titleKey: 'm02.airway.title',
      instructionKey: 'm02.airway.instruction',
      hintKey: 'm02.airway.hint',
      criticalOnFail: true,
      contextSceneAssetId: 'airway-head-profile',
      successRevealAssetId: 'airway-head-hands',
      successRevealKey: 'm02.airway.reveal',
      options: [
        { id: 'tilt-chin', labelKey: 'm02.airway.opt.tilt' },
        {
          id: 'chin-to-chest',
          labelKey: 'm02.airway.opt.chinDown',
          wrongExplainKey: 'm02.airway.why.chinDown',
        },
        {
          id: 'leave-head',
          labelKey: 'm02.airway.opt.leave',
          wrongExplainKey: 'm02.airway.why.leave',
        },
      ],
      correctOptionId: 'tilt-chin',
    },
    {
      id: 'assess-breathing',
      mechanic: 'breathing-observe',
      titleKey: 'm02.breathing.title',
      instructionKey: 'm02.breathing.instruction',
      hintKey: 'm02.breathing.hint',
      criticalOnFail: true,
      sceneAssetId: 'supine-top-candidate',
      durationMs: 10000,
      examPattern: 'absent',
      trainPatterns: ['normal', 'absent', 'abnormal'],
      checkButtonKey: 'm02.breath.check',
      demoBadgeKey: 'm02.breath.demo',
      explainKeys: {
        normal: 'm02.breath.explain.normal',
        absent: 'm02.breath.explain.absent',
        abnormal: 'm02.breath.explain.abnormal',
      },
      options: [
        { id: 'normal', labelKey: 'm02.breath.opt.normal' },
        { id: 'absent', labelKey: 'm02.breath.opt.absent' },
        { id: 'abnormal', labelKey: 'm02.breath.opt.abnormal' },
      ],
    },
    {
      id: 'next-action',
      mechanic: 'choice-select',
      titleKey: 'm02.next.title',
      instructionKey: 'm02.next.instruction.absent',
      hintKey: 'm02.next.hint.absent',
      criticalOnFail: true,
      options: [
        { id: 'start-cpr', labelKey: 'm02.next.opt.cpr' },
        {
          id: 'recovery',
          labelKey: 'm02.next.opt.recovery',
          wrongExplainKey: 'm02.next.why.recoveryNoBreath',
        },
        {
          id: 'wait-medics',
          labelKey: 'm02.next.opt.wait',
          wrongExplainKey: 'm02.next.why.wait',
        },
      ],
      correctOptionId: 'start-cpr',
      branchOn: {
        stepId: 'assess-breathing',
        metricKey: 'shown',
        fallback: 'absent',
        variants: {
          absent: {
            instructionKey: 'm02.next.instruction.absent',
            hintKey: 'm02.next.hint.absent',
            options: [
              { id: 'start-cpr', labelKey: 'm02.next.opt.cpr' },
              {
                id: 'recovery',
                labelKey: 'm02.next.opt.recovery',
                wrongExplainKey: 'm02.next.why.recoveryNoBreath',
              },
              {
                id: 'wait-medics',
                labelKey: 'm02.next.opt.wait',
                wrongExplainKey: 'm02.next.why.wait',
              },
            ],
            correctOptionId: 'start-cpr',
            criticalOnFail: true,
          },
          abnormal: {
            instructionKey: 'm02.next.instruction.abnormal',
            hintKey: 'm02.next.hint.abnormal',
            options: [
              { id: 'start-cpr', labelKey: 'm02.next.opt.cpr' },
              {
                id: 'recovery',
                labelKey: 'm02.next.opt.recovery',
                wrongExplainKey: 'm02.next.why.recoveryAbnormal',
              },
              {
                id: 'wait-medics',
                labelKey: 'm02.next.opt.wait',
                wrongExplainKey: 'm02.next.why.wait',
              },
            ],
            correctOptionId: 'start-cpr',
            criticalOnFail: true,
          },
          normal: {
            instructionKey: 'm02.next.instruction.normal',
            hintKey: 'm02.next.hint.normal',
            options: [
              { id: 'recovery', labelKey: 'm02.next.opt.recoveryNormal' },
              {
                id: 'start-cpr',
                labelKey: 'm02.next.opt.cprWrong',
                wrongExplainKey: 'm02.next.why.cprWhenBreathing',
              },
              {
                id: 'leave',
                labelKey: 'm02.next.opt.leave',
                wrongExplainKey: 'm02.next.why.leave',
              },
            ],
            correctOptionId: 'recovery',
            criticalOnFail: true,
          },
        },
      },
    },
  ],
  scoring: {
    version: '0.3.0-draft',
    awardId: 'badge-primary-survey',
    awardLabelKey: 'm02.award',
    passRequiresNoCritical: true,
    awardOnlyInExam: true,
  },
}
