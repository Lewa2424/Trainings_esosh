import type { Scenario } from '../../engine/types'

/**
 * Module 14 — Опіки (informational).
 * Sources: МОЗ №441 (09.03.2022), «Порядок … при термічних опіках», п. 3–5;
 * роз’яснення МОЗ «Перша допомога при термічних опіках».
 * Medical content: draft until expert review — docs/modules/14-burns-medical.md.
 */
export const burnsScenario: Scenario = {
  id: 'burns',
  version: '0.2.0-draft',
  contentVersion: '0.2.0-draft',
  scoringVersion: '0.2.0-draft',
  assetKitVersion: 'library@0.2.0+m12-16',
  localeDefault: 'uk',
  kind: 'informational',
  titleKey: 'm14.title',
  subtitleKey: 'm14.subtitle',
  disclaimerKey: 'm14.disclaimer',
  modes: [],
  reviewStatus: 'draft',
  steps: [],
  info: {
    layout: 'stacked',
    acknowledgeKey: 'm14.acknowledge',
    acknowledgmentId: 'ack-burns',
    acknowledgmentLabelKey: 'm14.ackLabel',
    sections: [
      {
        titleKey: 'm14.sec.kinds.title',
        bodyKey: 'm14.sec.kinds.body',
        items: [
          { textKey: 'm14.sec.kinds.i1' },
          { textKey: 'm14.sec.kinds.i2' },
          { textKey: 'm14.sec.kinds.i3' },
          { textKey: 'm14.sec.kinds.i4' },
        ],
        noteKey: 'm14.sec.kinds.note',
      },
      {
        titleKey: 'm14.sec.degrees.title',
        bodyKey: 'm14.sec.degrees.body',
        items: [
          { leadKey: 'm14.sec.degrees.i1.lead', textKey: 'm14.sec.degrees.i1.text' },
          { leadKey: 'm14.sec.degrees.i2.lead', textKey: 'm14.sec.degrees.i2.text' },
          { leadKey: 'm14.sec.degrees.i3.lead', textKey: 'm14.sec.degrees.i3.text' },
          { leadKey: 'm14.sec.degrees.i4.lead', textKey: 'm14.sec.degrees.i4.text' },
        ],
        noteKey: 'm14.sec.degrees.note',
        figure: {
          assetId: 'm14-skin-redness',
          captionKey: 'm14.sec.degrees.figure',
          maxWidth: 280,
        },
      },
      {
        titleKey: 'm14.sec.steps.title',
        bodyKey: 'm14.sec.steps.body',
        ordered: true,
        items: [
          { textKey: 'm14.sec.steps.i1' },
          { textKey: 'm14.sec.steps.i2' },
          { textKey: 'm14.sec.steps.i3' },
          { textKey: 'm14.sec.steps.i4' },
          { textKey: 'm14.sec.steps.i5' },
          { textKey: 'm14.sec.steps.i6' },
          { textKey: 'm14.sec.steps.i7' },
          { textKey: 'm14.sec.steps.i8' },
        ],
        noteKey: 'm14.sec.steps.note',
        figure: {
          assetId: 'm14-cooling-art-reference',
          captionKey: 'm14.sec.steps.figure',
          maxWidth: 320,
        },
      },
      {
        titleKey: 'm14.sec.dont.title',
        bodyKey: 'm14.sec.dont.body',
        items: [
          { leadKey: 'm14.sec.dont.ice.lead', textKey: 'm14.sec.dont.ice.text' },
          { leadKey: 'm14.sec.dont.home.lead', textKey: 'm14.sec.dont.home.text' },
          { leadKey: 'm14.sec.dont.pop.lead', textKey: 'm14.sec.dont.pop.text' },
          { leadKey: 'm14.sec.dont.peel.lead', textKey: 'm14.sec.dont.peel.text' },
          { leadKey: 'm14.sec.dont.tight.lead', textKey: 'm14.sec.dont.tight.text' },
          { leadKey: 'm14.sec.dont.hands.lead', textKey: 'm14.sec.dont.hands.text' },
        ],
        figure: {
          assetId: 'm14-dressing-art-reference',
          captionKey: 'm14.sec.dont.figure',
          maxWidth: 320,
        },
      },
      {
        titleKey: 'm14.sec.danger.title',
        bodyKey: 'm14.sec.danger.body',
        items: [
          { textKey: 'm14.sec.danger.i1' },
          { textKey: 'm14.sec.danger.i2' },
          { textKey: 'm14.sec.danger.i3' },
          { textKey: 'm14.sec.danger.i4' },
          { textKey: 'm14.sec.danger.i5' },
          { textKey: 'm14.sec.danger.i6' },
        ],
        noteKey: 'm14.sec.danger.note',
      },
      {
        titleKey: 'm14.sec.memo.title',
        bodyKey: 'm14.sec.memo.body',
        tone: 'memo',
      },
    ],
  },
}
