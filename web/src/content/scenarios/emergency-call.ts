import type { Scenario } from '../../engine/types'

/**
 * Module 03 — Виклик екстреної допомоги (informational).
 * Numbers / phrasing: verify for Ukraine before certification — docs/dev-module-notes.md.
 * Visual: HTML phone + memo + static dispatcher dialogue (no real calls).
 */
export const emergencyCallScenario: Scenario = {
  id: 'emergency-call',
  version: '0.3.0-draft',
  contentVersion: '0.3.0-draft',
  scoringVersion: '0.3.0-draft',
  assetKitVersion: 'library@0.2.0',
  localeDefault: 'uk',
  kind: 'informational',
  titleKey: 'm03.title',
  subtitleKey: 'm03.subtitle',
  disclaimerKey: 'm03.disclaimer',
  modes: [],
  reviewStatus: 'draft',
  steps: [],
  info: {
    visual: 'emergency-call',
    acknowledgeKey: 'm03.acknowledge',
    acknowledgmentId: 'ack-emergency-call',
    acknowledgmentLabelKey: 'm03.ackLabel',
    sections: [
      { titleKey: 'm03.sec.when.title', bodyKey: 'm03.sec.when.body' },
      { titleKey: 'm03.sec.what.title', bodyKey: 'm03.sec.what.body' },
      { titleKey: 'm03.sec.stay.title', bodyKey: 'm03.sec.stay.body' },
    ],
  },
}
