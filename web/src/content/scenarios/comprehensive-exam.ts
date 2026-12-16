import type { Scenario } from '../../engine/types'

/**
 * Module 16 — theoretical final exam.
 * The question bank and the 30-question draw live outside this scenario.
 * Passing is 24/30 in the exam runner; the shared step scorer is not used.
 */
export const comprehensiveExamScenario: Scenario = {
  id: 'comprehensive-exam',
  version: '0.2.0-draft',
  contentVersion: '0.2.0-draft',
  scoringVersion: '0.2.0-draft',
  assetKitVersion: 'library@0.2.0',
  localeDefault: 'uk',
  kind: 'interactive',
  titleKey: 'm16.title',
  subtitleKey: 'm16.subtitle',
  disclaimerKey: 'm16.disclaimer',
  modes: ['exam'],
  reviewStatus: 'draft',
  steps: [],
  scoring: {
    version: '0.2.0-draft',
    awardId: 'badge-first-aid-course',
    awardLabelKey: 'm16.award',
    passRequiresNoCritical: true,
    awardOnlyInExam: true,
  },
  ui: {
    previewAssetIds: [],
    showStepProgress: true,
    showRhythmMetrics: false,
  },
}
