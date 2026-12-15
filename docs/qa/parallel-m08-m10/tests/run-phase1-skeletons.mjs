/**
 * AGENT Q — Phase 1 skeleton runner
 * Usage: node docs/qa/parallel-m08-m10/tests/run-phase1-skeletons.mjs
 */
import { runBaselineScaffoldStatic } from './baseline-scaffold-static.mjs'
import { runRhythmContractUnit } from './rhythm-contract-unit.mjs'
import { runPhase2Stubs } from './phase2-browser.stubs.mjs'

function print(group, rows) {
  console.log(`\n== ${group} ==`)
  for (const r of rows) {
    const note = r.note ? ` · ${r.note}` : ''
    console.log(`${r.status.padEnd(8)} ${r.id}${note}`)
  }
}

function count(rows) {
  const c = { PASS: 0, FAIL: 0, 'NOT RUN': 0 }
  for (const r of rows) c[r.status] = (c[r.status] || 0) + 1
  return c
}

let failed = false
const all = []

try {
  const a = runBaselineScaffoldStatic()
  print('baseline-scaffold-static', a)
  all.push(...a)
} catch (e) {
  failed = true
  console.error('FAIL baseline-scaffold-static:', e.message)
}

try {
  const b = runRhythmContractUnit()
  print('rhythm-contract-unit', b)
  all.push(...b)
} catch (e) {
  failed = true
  console.error('FAIL rhythm-contract-unit:', e.message)
}

const stubs = runPhase2Stubs()
print('phase2-browser.stubs (NOT RUN)', stubs)
all.push(...stubs)

const c = count(all)
console.log('\n== SUMMARY ==')
console.log(`PASS=${c.PASS || 0} FAIL=${failed ? '≥1' : 0} NOT_RUN=${c['NOT RUN'] || 0} TOTAL=${all.length}`)
console.log('Phase 2/3 integrated QA: WAITING coordinator merge of A/B/C')

if (failed) process.exit(1)
process.exit(0)
