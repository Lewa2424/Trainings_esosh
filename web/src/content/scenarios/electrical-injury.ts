import type { ChoiceSelectStep, Scenario } from '../../engine/types'

const workshop = 'm16-electrical-scene-reference'
const line = 'm15-fallen-line'
const lightning = 'm15-after-lightning'

// Scene state and training feedback belong to the decision, not to the image.
function decision(
  id: string,
  scene: string,
  correctOptionId: string,
  options: string[],
  criticalOnFail = false,
): ChoiceSelectStep {
  const key = `m15.${id}`
  return {
    id,
    mechanic: 'choice-select',
    titleKey: `${key}.title`,
    contextSceneAssetId: scene,
    contextMessageKey: `${key}.state`,
    instructionKey: `${key}.task`,
    hintKey: `${key}.hint`,
    successRevealKey: `${key}.ok`,
    successRevealAssetId: scene,
    criticalOnFail,
    correctOptionId,
    options: options.map((option) => ({
      id: option,
      labelKey: `${key}.${option}`,
      wrongExplainKey: option === correctOptionId ? undefined : `${key}.why.${option}`,
    })),
  }
}

/** МОЗ №441, п. 3; Держпраці, пп. 7–9. See docs/modules/15-electrical-injury.md. */
export const electricalInjuryScenario: Scenario = {
  id: 'electrical-injury',
  version: '0.2.0-draft',
  contentVersion: '0.2.0-draft',
  scoringVersion: '0.2.0-draft',
  assetKitVersion: 'library@0.2.0+m15-scenes-v01',
  localeDefault: 'uk',
  kind: 'combined',
  info: {
    layout: 'stacked',
    acknowledgeKey: 'nav.continuePractice',
    acknowledgmentId: 'ack-electrical-injury-read',
    acknowledgmentLabelKey: 'm15.ackLabel',
    sections: [
      {
        titleKey: 'm15.risk.title',
        bodyKey: 'm15.risk.body',
        items: [{ textKey: 'm15.risk.direct' }, { textKey: 'm15.risk.arc' }],
        noteKey: 'm15.risk.gloves',
        figure: { assetId: 'm15-damaged-cable', captionKey: 'm15.risk.caption', maxWidth: 230 },
      },
      {
        titleKey: 'm15.site.title',
        bodyKey: 'm15.site.body',
        noteKey: 'm15.site.call',
        figure: { assetId: workshop, captionKey: 'm15.site.caption', maxWidth: 229 },
      },
      {
        titleKey: 'm15.line.title',
        bodyKey: 'm15.line.body',
        items: [{ textKey: 'm15.line.distance' }, { textKey: 'm15.line.warn' }],
        noteKey: 'm15.line.exit',
        figure: { assetId: 'm15-step-voltage-info', captionKey: 'm15.line.caption', maxWidth: 340 },
      },
      {
        titleKey: 'm15.storm.title',
        bodyKey: 'm15.storm.body',
        figure: { assetId: lightning, captionKey: 'm15.storm.caption', maxWidth: 340 },
      },
      {
        titleKey: 'm15.care.title',
        bodyKey: 'm15.care.body',
        items: [
          { textKey: 'm15.care.assess' },
          { textKey: 'm15.care.cpr' },
          { textKey: 'm15.care.trauma' },
          { textKey: 'm15.care.follow' },
        ],
        noteKey: 'm15.care.medical',
      },
      { titleKey: 'm15.memo.title', bodyKey: 'm15.memo.body', tone: 'memo' },
    ],
  },
  titleKey: 'm15.title',
  subtitleKey: 'm15.subtitle',
  disclaimerKey: 'm15.disclaimer',
  modes: ['train', 'exam'],
  reviewStatus: 'draft',
  ui: {
    previewAssetIds: [workshop],
    showStepProgress: true,
    showRhythmMetrics: false,
  },
  steps: [
    decision('a-scene', workshop, 'stay', ['grab', 'stay', 'press', 'gloves'], true),
    decision('a-call', workshop, 'services', ['wait', 'switch', 'services']),
    // Only a successful call step unlocks the specialist's confirmation in a-check.
    decision('a-check', 'supine-side', 'assess', ['assess', 'burns', 'talk']),
    decision('a-cpr', 'supine-side', 'cpr', ['side', 'wait', 'cpr'], true),

    decision('b-risk', line, 'minimum', ['exact', 'minimum', 'contact']),
    decision('b-action', line, 'warn', ['run', 'pull', 'shoes', 'warn'], true),

    decision('c-scene', lightning, 'weather', ['weather', 'once', 'wires']),
    decision('c-touch', lightning, 'safe', ['charge', 'safe', 'ground']),
    decision('c-care', lightning, 'assess', ['burns', 'home', 'assess']),
  ],
  scoring: {
    version: '0.2.0-draft',
    awardId: 'badge-electrical-injury',
    awardLabelKey: 'm15.award',
    awardOnlyInExam: true,
    passRequiresNoCritical: true,
  },
}
