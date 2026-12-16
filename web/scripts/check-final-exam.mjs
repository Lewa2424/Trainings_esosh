import { createServer } from 'vite'

const memory = new Map()
globalThis.localStorage = {
  getItem(key) {
    return memory.has(key) ? memory.get(key) : null
  },
  setItem(key, value) {
    memory.set(key, String(value))
  },
  removeItem(key) {
    memory.delete(key)
  },
}

function mulberry32(seed) {
  let state = seed
  return function random() {
    state = (state + 0x6d2b79f5) | 0
    let value = Math.imul(state ^ (state >>> 15), 1 | state)
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

const server = await createServer({
  root: new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'),
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
})

const exam = await server.ssrLoadModule('/src/content/exam/final-exam.ts')
const storeMod = await server.ssrLoadModule('/src/progress/localStore.ts')
const scenarioMod = await server.ssrLoadModule('/src/content/scenarios/comprehensive-exam.ts')

const errors = exam.validateFinalExamBank()
if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}

for (const seed of [1, 2, 3, 7, 11]) {
  const paper = exam.createFinalExamPaper(undefined, mulberry32(seed))
  if (paper.length !== 30) throw new Error(`size ${paper.length}`)
  const ids = paper.map((item) => item.question.id)
  if (new Set(ids).size !== 30) throw new Error('repeat inside attempt')
  for (let moduleOrder = 1; moduleOrder <= 15; moduleOrder += 1) {
    const group = paper
      .filter((item) => item.question.moduleOrder === moduleOrder)
      .map((item) => item.question.topicGroup)
    if (group.length !== 2 || group[0] === group[1]) {
      throw new Error(`groups ${moduleOrder}: ${group.join(',')}`)
    }
  }
  for (const item of paper) {
    if (new Set(item.optionOrder).size !== 4) throw new Error(`options ${item.question.id}`)
  }
  const again = exam.createFinalExamPaper(undefined, mulberry32(seed))
  const same =
    again.map((item) => item.question.id).join('|') === ids.join('|') &&
    again.every((item, index) => item.optionOrder.join('') === paper[index].optionOrder.join(''))
  if (!same) throw new Error('seed is not stable')
}

const single = exam.FINAL_EXAM_BANK.find((question) => question.type === 'S')
const multi = exam.FINAL_EXAM_BANK.find(
  (question) => question.type === 'M' && question.correctOptionIds.length >= 2,
)
if (!exam.sameIdSet(single.correctOptionIds, [...single.correctOptionIds])) {
  throw new Error('single set')
}
if (exam.sameIdSet(single.correctOptionIds, ['Z'])) throw new Error('single false positive')
const reversed = [...multi.correctOptionIds].reverse()
if (!exam.sameIdSet(multi.correctOptionIds, reversed)) throw new Error('order should not matter')
if (exam.sameIdSet(multi.correctOptionIds, multi.correctOptionIds.slice(0, 1))) {
  throw new Error('partial credit')
}
const extra = [...multi.correctOptionIds, 'A', 'B', 'C', 'D'].filter(
  (id, index, all) => all.indexOf(id) === index,
)
if (extra.length === multi.correctOptionIds.length) throw new Error('no extra candidate')
if (exam.sameIdSet(multi.correctOptionIds, extra)) throw new Error('extra should fail')

function paperFrom(questions) {
  return questions.map((question) => ({
    question,
    optionOrder: question.options.map((option) => option.id),
  }))
}

const sample = exam.FINAL_EXAM_BANK.slice(0, 30)
const almost = paperFrom(sample)
const answers23 = almost.map((item, index) => ({
  questionId: item.question.id,
  selectedIds: index < 23 ? item.question.correctOptionIds : [],
}))
const fail = exam.gradeFinalExam(almost, answers23)
const pass = exam.gradeFinalExam(
  almost,
  almost.map((item) => ({
    questionId: item.question.id,
    selectedIds: item.question.correctOptionIds,
  })),
)
if (fail.correctCount !== 23 || fail.passed) throw new Error('23/30 must fail')
if (pass.correctCount !== 30 || !pass.passed) throw new Error('full paper must pass')
const answers24 = almost.map((item, index) => ({
  questionId: item.question.id,
  selectedIds: index < 24 ? item.question.correctOptionIds : [],
}))
const edge = exam.gradeFinalExam(almost, answers24)
if (edge.correctCount !== 24 || !edge.passed) throw new Error('24/30 must pass')

const scenario = scenarioMod.comprehensiveExamScenario
const builtFail = exam.buildFinalExamAttempt({
  scenario,
  paper: almost,
  answers: answers23,
  startedAt: 1,
  finishedAt: 2,
})
const builtPass = exam.buildFinalExamAttempt({
  scenario,
  paper: almost,
  answers: answers24,
  startedAt: 3,
  finishedAt: 4,
})
if (builtFail.result.awardId) throw new Error('fail granted award')
if (builtPass.result.awardId !== 'badge-first-aid-course') throw new Error('pass missed award')

const store = storeMod.createLocalProgressStore()
store.saveAttempt({
  scenarioId: 'external-bleeding',
  scenarioVersion: 'x',
  scoringVersion: 'x',
  mode: 'exam',
  completionKind: 'assessed',
  passed: true,
  criticalErrors: 0,
  steps: [],
  awardId: 'badge-bleeding',
  startedAt: 1,
  finishedAt: 2,
})
store.saveAttempt(builtPass.result)
store.saveAttempt(builtFail.result)
const saved = store.load()
if (!saved.awards.includes('badge-first-aid-course')) throw new Error('award lost')
if (!saved.awards.includes('badge-bleeding')) throw new Error('other award lost')
if (saved.attempts.length !== 3) throw new Error(`attempts ${saved.attempts.length}`)
const examAttempts = saved.attempts.filter((item) => item.scenarioId === 'comprehensive-exam')
if (examAttempts.at(-1)?.passed !== false) throw new Error('last attempt should be the failure')
if (!examAttempts.some((item) => item.passed)) throw new Error('best pass was dropped')

await server.close()
console.log('final exam checks ok')
