/**
 * Phase 1 — static scaffold inventory (read-only file checks).
 * No product imports; string presence only.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '../../../..')
const webSrc = path.join(root, 'web', 'src')

function read(rel) {
  return fs.readFileSync(path.join(webSrc, rel), 'utf8')
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg)
}

export function runBaselineScaffoldStatic() {
  const results = []

  const registry = read('content/scenarios/registry.ts')
  const modules = [
    {
      importName: 'cprCompressionsScenario',
      file: 'content/scenarios/cpr-compressions.ts',
      id: 'cpr-compressions',
    },
    {
      importName: 'rescueBreathsScenario',
      file: 'content/scenarios/rescue-breaths.ts',
      id: 'rescue-breaths-cpr-cycle',
    },
    {
      importName: 'aedScenario',
      file: 'content/scenarios/aed.ts',
      id: 'aed',
    },
  ]

  for (const m of modules) {
    assert(registry.includes(m.importName), `registry missing import ${m.importName}`)
    assert(registry.includes(`[${m.importName}.id]`), `registry not keyed by ${m.importName}.id`)
    const body = read(m.file)
    assert(body.includes(`id: '${m.id}'`), `scenario id missing ${m.id}`)
    results.push({ id: `REG-${m.id}`, status: 'PASS' })
  }

  const course = read('content/course/first-aid-course.ts')
  assert(
    /id: 'cpr-compressions'[\s\S]*?status: 'in-progress'/.test(course),
    'M08 not in-progress in course',
  )
  results.push({ id: 'COURSE-M08-in-progress', status: 'PASS' })
  assert(
    /id: 'rescue-breaths-cpr-cycle'[\s\S]*?status: 'planned'/.test(course),
    'M09 not planned in course',
  )
  results.push({ id: 'COURSE-M09-planned', status: 'PASS' })
  assert(/id: 'aed'[\s\S]*?status: 'planned'/.test(course), 'M10 not planned in course')
  results.push({ id: 'COURSE-M10-planned', status: 'PASS' })

  const m08 = read('content/scenarios/cpr-compressions.ts')
  assert(m08.includes("mechanic: 'rhythm'"), 'M08 missing rhythm')
  assert(m08.includes('durationMs: 15000'), 'M08 unexpected duration (baseline expect 15000)')
  assert(m08.includes("correctOptionId: 'b'"), 'M08 hands correct id drift')
  results.push({ id: 'M08-scaffold-shape', status: 'PASS' })

  const m09 = read('content/scenarios/rescue-breaths.ts')
  assert(!m09.includes("mechanic: 'rhythm'"), 'M09 unexpectedly has rhythm already')
  assert(m09.includes("mechanic: 'choice-select'"), 'M09 missing cycle choice')
  assert(m09.includes("'standing'"), 'M09 standing asset misuse still present (expected baseline)')
  results.push({ id: 'M09-scaffold-shape', status: 'PASS' })

  const m10 = read('content/scenarios/aed.ts')
  assert(!m10.includes("mechanic: 'drag-place'"), 'M10 unexpectedly has drag-place already')
  assert(m10.includes("mechanic: 'hotspot'"), 'M10 missing hotspot')
  assert(!m10.includes("mechanic: 'rhythm'"), 'M10 unexpectedly has rhythm already')
  results.push({ id: 'M10-scaffold-shape', status: 'PASS' })

  const runner = read('runtime/ScenarioRunner.tsx')
  assert(runner.includes('function handleRhythmTap'), 'Rhythm still embedded in ScenarioRunner')
  assert(runner.includes('finishRhythm'), 'finishRhythm present')
  results.push({ id: 'RUNTIME-rhythm-embedded', status: 'PASS' })

  const types = read('engine/types.ts')
  assert(types.includes('durationMs: number'), 'RhythmStep has durationMs')
  assert(!/\btargetPressCount\b/.test(types), 'targetPressCount not in types yet (baseline)')
  results.push({ id: 'TYPES-no-targetPressCount', status: 'PASS' })

  return results
}
