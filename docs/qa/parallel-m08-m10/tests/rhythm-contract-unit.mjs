/**
 * Phase 1 — pure unit expectations for rhythm scoring contract.
 * Mirrors web/src/engine/scoring.ts summarizeRhythm (copy for isolation).
 * If product formula changes, update BOTH and document in Phase 2 matrix.
 */

function summarizeRhythm(events) {
  const taps = events.filter((e) => e.type === 'rhythm-tap')
  const presses = taps.length
  const correct = taps.filter((e) => e.ok).length
  const accuracy = presses ? correct / presses : 0
  const goodIntervals = taps.filter((e) => e.meta?.goodInterval === true).length
  const rhythmRatio = presses > 1 ? goodIntervals / (presses - 1) : 0
  const first = taps[0]?.at
  const last = taps[taps.length - 1]?.at
  const avgBpm =
    presses > 1 && first != null && last != null && last > first
      ? ((presses - 1) * 60000) / (last - first)
      : presses * 4
  return { presses, accuracy, rhythmRatio, avgBpm }
}

function approx(a, b, eps = 1e-6) {
  return Math.abs(a - b) <= eps
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg)
}

export function runRhythmContractUnit() {
  const results = []

  // Empty
  {
    const s = summarizeRhythm([])
    assert(s.presses === 0 && s.accuracy === 0 && s.rhythmRatio === 0, 'empty')
    assert(s.avgBpm === 0, 'empty bpm')
    results.push({ id: 'RHY-empty', status: 'PASS' })
  }

  // Single press — documented edge (avgBpm = presses*4)
  {
    const s = summarizeRhythm([{ type: 'rhythm-tap', ok: true, at: 1000, meta: {} }])
    assert(s.presses === 1 && s.accuracy === 1 && s.rhythmRatio === 0, 'single metrics')
    assert(s.avgBpm === 4, 'single bpm fallback presses*4')
    results.push({ id: 'RHY-single-fallback', status: 'PASS' })
  }

  // Perfect 110 bpm (interval 545.45… ≈ within 500–600)
  {
    const start = 0
    const interval = 60000 / 110
    const events = []
    for (let i = 0; i < 11; i++) {
      events.push({
        type: 'rhythm-tap',
        ok: true,
        at: start + i * interval,
        meta: { goodInterval: i > 0 },
      })
    }
    const s = summarizeRhythm(events)
    assert(s.presses === 11, 'presses')
    assert(approx(s.accuracy, 1), 'acc')
    assert(approx(s.rhythmRatio, 1), 'ratio')
    assert(Math.round(s.avgBpm) === 110, `avgBpm got ${s.avgBpm}`)
    results.push({ id: 'RHY-110-bpm', status: 'PASS' })
  }

  // Pass rule draft thresholds (mirrors ScenarioRunner finishRhythm)
  {
    const minAccuracy = 0.9
    const minRhythmRatio = 0.7
    const targetBpm = [100, 120]
    const ok = (s) =>
      s.accuracy >= minAccuracy &&
      s.rhythmRatio >= minRhythmRatio &&
      s.avgBpm >= targetBpm[0] &&
      s.avgBpm <= targetBpm[1]
    const good = summarizeRhythm(
      Array.from({ length: 10 }, (_, i) => ({
        type: 'rhythm-tap',
        ok: true,
        at: i * 550,
        meta: { goodInterval: i > 0 },
      })),
    )
    assert(ok(good), 'should pass draft rule')
    const badRate = summarizeRhythm(
      Array.from({ length: 10 }, (_, i) => ({
        type: 'rhythm-tap',
        ok: true,
        at: i * 400,
        meta: { goodInterval: false },
      })),
    )
    assert(!ok(badRate), 'fast chaotic should fail')
    results.push({ id: 'RHY-pass-rule-draft', status: 'PASS' })
  }

  // Documented gaps (assert absence of pause tracking in summary)
  {
    const s = summarizeRhythm([
      { type: 'rhythm-tap', ok: true, at: 0, meta: {} },
      { type: 'rhythm-tap', ok: true, at: 550, meta: { goodInterval: true } },
    ])
    assert(!('pauseCount' in s), 'pauseCount not in summarizeRhythm (gap vs 01_M08)')
    results.push({ id: 'RHY-gap-no-pauseCount', status: 'PASS' })
  }

  return results
}
