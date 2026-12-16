import type { Scenario } from '../../engine/types'

/**
 * Module 13 — Переломи та іммобілізація. Medical status: draft.
 * Sources: МОЗ України № 441 (09.03.2022), Порядок при підозрі на перелом кісток кінцівок, п. 2–6;
 * 2024 AHA/American Red Cross Guidelines for First Aid, Fractures; splint placement —
 * American Red Cross «Responding to Emergencies». See docs/modules/13-fractures-medical.md.
 * Practice flow is owned by the local runner (modules/m13).
 */
export const fracturesScenario: Scenario = {
  id: 'fractures-immobilization',
  version: '0.2.0-draft',
  contentVersion: '0.2.0-draft',
  scoringVersion: '0.2.0-draft',
  assetKitVersion: 'library@0.2.0+m13-limbs-v01',
  localeDefault: 'uk',
  kind: 'combined',
  titleKey: 'm13.title',
  subtitleKey: 'm13.subtitle',
  disclaimerKey: 'm13.disclaimer',
  modes: ['train', 'exam'],
  reviewStatus: 'draft',
  info: {
    layout: 'stacked',
    acknowledgeKey: 'nav.continuePractice',
    acknowledgmentId: 'ack-fractures-read',
    acknowledgmentLabelKey: 'm13.ackLabel',
    sections: [
      {
        titleKey: 'm13.sec.kinds.title',
        bodyKey: 'm13.sec.kinds.body',
        items: [
          { leadKey: 'm13.sec.kinds.closed.lead', textKey: 'm13.sec.kinds.closed.text' },
          { leadKey: 'm13.sec.kinds.open.lead', textKey: 'm13.sec.kinds.open.text' },
        ],
        figure: {
          assetId: 'm13-forearm-closed',
          captionKey: 'm13.sec.kinds.caption',
          maxWidth: 360,
        },
      },
      {
        titleKey: 'm13.sec.signs.title',
        bodyKey: 'm13.sec.signs.body',
        items: [1, 2, 3, 4, 5].map((i) => ({ textKey: `m13.sec.signs.i${i}` })),
        noteKey: 'm13.sec.signs.note',
      },
      {
        titleKey: 'm13.sec.reduce.title',
        bodyKey: 'm13.sec.reduce.body',
        items: [1, 2, 3].map((i) => ({ textKey: `m13.sec.reduce.i${i}` })),
      },
      {
        titleKey: 'm13.sec.immob.title',
        bodyKey: 'm13.sec.immob.body',
        items: [1, 2, 3, 4, 5].map((i) => ({ textKey: `m13.sec.immob.i${i}` })),
        noteKey: 'm13.sec.immob.note',
      },
      {
        titleKey: 'm13.sec.circ.title',
        bodyKey: 'm13.sec.circ.body',
        items: [1, 2, 3].map((i) => ({ textKey: `m13.sec.circ.i${i}` })),
        noteKey: 'm13.sec.circ.note',
      },
      {
        titleKey: 'm13.sec.open.title',
        bodyKey: 'm13.sec.open.body',
        items: [1, 2, 3, 4].map((i) => ({ textKey: `m13.sec.open.i${i}` })),
        figure: {
          assetId: 'm13-shin-open',
          captionKey: 'm13.sec.open.caption',
          maxWidth: 360,
        },
      },
      {
        titleKey: 'm13.sec.call.title',
        bodyKey: 'm13.sec.call.body',
        ordered: true,
        items: [1, 2, 3, 4, 5, 6, 7].map((i) => ({ textKey: `m13.sec.call.i${i}` })),
        noteKey: 'm13.sec.call.note',
      },
      { titleKey: 'm13.sec.memo.title', bodyKey: 'm13.sec.memo.body', tone: 'memo' },
    ],
  },
  ui: {
    previewAssetIds: ['m13-forearm-closed', 'm13-shin-open'],
    showStepProgress: true,
    showRhythmMetrics: false,
  },
  steps: [],
  scoring: {
    version: '0.2.0-draft',
    awardId: 'badge-fractures',
    awardLabelKey: 'm13.result.award',
    passRequiresNoCritical: true,
    awardOnlyInExam: true,
  },
}
