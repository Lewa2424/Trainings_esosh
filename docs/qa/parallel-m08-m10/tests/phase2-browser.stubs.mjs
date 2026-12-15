/**
 * Phase 2 browser stubs — intentionally NOT executed in Phase 1.
 * After coordinator merge: implement with real pointer events against port 5183.
 * Do NOT call engine functions to fake user success.
 */

export const PHASE2_STUBS = [
  // M08
  { id: 'P2-M08-hands-distinct', module: 'M08', title: 'Three distinct hand cards; exam no checkmarks' },
  { id: 'P2-M08-zone-center', module: 'M08', title: 'Hotspot center lower sternum OK' },
  { id: 'P2-M08-zone-negative', module: 'M08', title: 'Nipple/abdomen/xiphoid miss' },
  { id: 'P2-M08-rhythm-110', module: 'M08', title: 'Rhythm in 100–120 pass' },
  { id: 'P2-M08-rhythm-slow', module: 'M08', title: 'Slow fail' },
  { id: 'P2-M08-rhythm-fast', module: 'M08', title: 'Fast fail' },
  { id: 'P2-M08-double-event', module: 'M08', title: 'touch+click not double-counted' },
  { id: 'P2-M08-blur-reset', module: 'M08', title: 'blur / reset behavior' },
  { id: 'P2-M08-exam-no-rate-spoiler', module: 'M08', title: 'Exam hides rate judgement tip' },
  { id: 'P2-M08-exam-pass-award', module: 'M08', title: 'Exam pass → award' },
  { id: 'P2-M08-exam-fail-no-award', module: 'M08', title: 'Exam fail → no award' },
  { id: 'P2-M08-viewports', module: 'M08', title: '1920/1366/768/390 visual open' },
  // M09
  { id: 'P2-M09-two-cycles', module: 'M09', title: 'Two full 30:2 cycles without Далі between phases' },
  { id: 'P2-M09-breath-rise', module: 'M09', title: 'Effective vs ineffective virtual breath' },
  { id: 'P2-M09-two-fail-resume', module: 'M09', title: 'Two ineffective → resume compressions' },
  { id: 'P2-M09-long-pause', module: 'M09', title: 'Too-long pause flagged' },
  { id: 'P2-M09-alt-continuous', module: 'M09', title: 'Continuous compressions branch not auto-error' },
  { id: 'P2-M09-reuses-m08', module: 'M09', title: 'Uses shared compression contract (no 2nd engine)' },
  // M10
  { id: 'P2-M10-power', module: 'M10', title: 'Power on changes device state + UA command' },
  { id: 'P2-M10-dual-pads-drag', module: 'M10', title: 'Two pads drag/tap-to-place persist' },
  { id: 'P2-M10-lr-anatomy', module: 'M10', title: 'Patient L/R anterolateral correct' },
  { id: 'P2-M10-contact-block', module: 'M10', title: 'Contact during analyze/shock blocked' },
  { id: 'P2-M10-branch-A-B', module: 'M10', title: 'Shock advised vs not → correct actions' },
  { id: 'P2-M10-resume-cpr', module: 'M10', title: 'Immediate CPR resume; pads stay' },
  { id: 'P2-M10-inactive-shock', module: 'M10', title: 'Inactive shock button ignored' },
  // Regression
  { id: 'P2-R-M04-drag', module: 'R', title: 'M04 dressing drag-place still works' },
  { id: 'P2-R-M05-drag', module: 'R', title: 'M05 TQ drag-place still works' },
  { id: 'P2-R-M07-thrust', module: 'R', title: 'M07 continuous thrust pump + exam no spoil' },
]

export function runPhase2Stubs() {
  return PHASE2_STUBS.map((s) => ({
    id: s.id,
    status: 'NOT RUN',
    note: `Phase 2 stub · ${s.module}: ${s.title}`,
  }))
}
