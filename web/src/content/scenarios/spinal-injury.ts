import type { Scenario } from '../../engine/types'

/**
 * Module 12 — Підозра на травму хребта (informational).
 * Sources: МОЗ №441 (09.03.2022), Порядок при підозрі на пошкодження хребта, п. 3–6;
 * ERC/RCUK 2025 First Aid — Cervical spinal motion restriction.
 * Medical content: draft until expert review — docs/modules/12-spinal-injury-medical.md.
 */
export const spinalInjuryScenario: Scenario = {
  id: 'spinal-injury',
  version: '0.2.0-draft',
  contentVersion: '0.2.0-draft',
  scoringVersion: '0.2.0-draft',
  assetKitVersion: 'library@0.2.0+m11-recovery-v03',
  localeDefault: 'uk',
  kind: 'informational',
  titleKey: 'm12.title',
  subtitleKey: 'm12.subtitle',
  disclaimerKey: 'm12.disclaimer',
  modes: [],
  reviewStatus: 'draft',
  steps: [],
  info: {
    layout: 'stacked',
    acknowledgeKey: 'm12.acknowledge',
    acknowledgmentId: 'ack-spinal-injury',
    acknowledgmentLabelKey: 'm12.ackLabel',
    sections: [
      {
        titleKey: 'm12.sec.suspect.title',
        bodyKey: 'm12.sec.suspect.body',
        items: [
          { textKey: 'm12.sec.suspect.i1' },
          { textKey: 'm12.sec.suspect.i2' },
          { textKey: 'm12.sec.suspect.i3' },
          { textKey: 'm12.sec.suspect.i4' },
          { textKey: 'm12.sec.suspect.i5' },
          { textKey: 'm12.sec.suspect.i6' },
        ],
        noteKey: 'm12.sec.suspect.note',
        figure: {
          assetId: 'm16-construction-scene-reference',
          captionKey: 'm12.sec.suspect.figure',
          maxWidth: 340,
        },
      },
      {
        titleKey: 'm12.sec.signs.title',
        bodyKey: 'm12.sec.signs.body',
        items: [
          { textKey: 'm12.sec.signs.i1' },
          { textKey: 'm12.sec.signs.i2' },
          { textKey: 'm12.sec.signs.i3' },
          { textKey: 'm12.sec.signs.i4' },
          { textKey: 'm12.sec.signs.i5' },
          { textKey: 'm12.sec.signs.i6' },
        ],
        noteKey: 'm12.sec.signs.note',
      },
      {
        titleKey: 'm12.sec.steps.title',
        bodyKey: 'm12.sec.steps.body',
        ordered: true,
        items: [
          { textKey: 'm12.sec.steps.i1' },
          { textKey: 'm12.sec.steps.i2' },
          { textKey: 'm12.sec.steps.i3' },
          { textKey: 'm12.sec.steps.i4' },
          { textKey: 'm12.sec.steps.i5' },
          { textKey: 'm12.sec.steps.i6' },
          { textKey: 'm12.sec.steps.i7' },
          { textKey: 'm12.sec.steps.i8' },
        ],
        noteKey: 'm12.sec.steps.note',
        figure: {
          assetId: 'm11-supine-reference',
          captionKey: 'm12.sec.steps.figure',
          maxWidth: 340,
        },
      },
      {
        titleKey: 'm12.sec.dont.title',
        bodyKey: 'm12.sec.dont.body',
        items: [
          { leadKey: 'm12.sec.dont.move.lead', textKey: 'm12.sec.dont.move.text' },
          { leadKey: 'm12.sec.dont.stand.lead', textKey: 'm12.sec.dont.stand.text' },
          { leadKey: 'm12.sec.dont.head.lead', textKey: 'm12.sec.dont.head.text' },
          { leadKey: 'm12.sec.dont.reset.lead', textKey: 'm12.sec.dont.reset.text' },
          { leadKey: 'm12.sec.dont.walk.lead', textKey: 'm12.sec.dont.walk.text' },
          { leadKey: 'm12.sec.dont.collar.lead', textKey: 'm12.sec.dont.collar.text' },
          { leadKey: 'm12.sec.dont.leave.lead', textKey: 'm12.sec.dont.leave.text' },
        ],
      },
      {
        titleKey: 'm12.sec.priority.title',
        bodyKey: 'm12.sec.priority.body',
        items: [
          { textKey: 'm12.sec.priority.i1' },
          { textKey: 'm12.sec.priority.i2' },
          { textKey: 'm12.sec.priority.i3' },
          { textKey: 'm12.sec.priority.i4' },
        ],
        noteKey: 'm12.sec.priority.note',
      },
      {
        titleKey: 'm12.sec.memo.title',
        bodyKey: 'm12.sec.memo.body',
        tone: 'memo',
      },
    ],
  },
}
