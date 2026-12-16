import type { AttemptResult, Scenario, StepResult } from '../../engine/types'
import { FINAL_EXAM_BANK } from './final-exam-bank'

export { FINAL_EXAM_BANK }

export type FinalExamGroup = 'K' | 'A' | 'E'
export type FinalExamType = 'S' | 'M'

export interface FinalExamOption {
  id: string
  label: string
}

export interface FinalExamQuestion {
  id: string
  moduleOrder: number
  topicGroup: FinalExamGroup
  type: FinalExamType
  question: string
  options: FinalExamOption[]
  correctOptionIds: string[]
  explanation: string
}

export interface FinalExamPaperItem {
  question: FinalExamQuestion
  optionOrder: string[]
}

export interface FinalExamAnswer {
  questionId: string
  selectedIds: string[]
}

export interface GradedExamItem {
  questionId: string
  moduleOrder: number
  type: FinalExamType
  selectedIds: string[]
  correct: boolean
  missedIds: string[]
  extraIds: string[]
}

export interface ModuleExamScore {
  moduleOrder: number
  correct: number
  total: number
}

export interface FinalExamGrade {
  correctCount: number
  total: number
  passed: boolean
  percent: number
  byModule: ModuleExamScore[]
  items: GradedExamItem[]
}

/** Project pass mark for this exam. Not a medical or legal norm. */
export const FINAL_EXAM_PASS_CORRECT = 24
export const FINAL_EXAM_SIZE = 30

const GROUPS: FinalExamGroup[] = ['K', 'A', 'E']

export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const next = items.slice()
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1))
    const current = next[index]
    next[index] = next[swapIndex]
    next[swapIndex] = current
  }
  return next
}

export function sameIdSet(left: readonly string[], right: readonly string[]): boolean {
  if (left.length !== right.length) return false
  const a = left.slice().sort()
  const b = right.slice().sort()
  return a.every((id, index) => id === b[index])
}

export function createFinalExamPaper(
  bank: readonly FinalExamQuestion[] = FINAL_EXAM_BANK,
  random: () => number = Math.random,
): FinalExamPaperItem[] {
  const picked: FinalExamQuestion[] = []
  for (let moduleOrder = 1; moduleOrder <= 15; moduleOrder += 1) {
    const moduleQuestions = bank.filter((question) => question.moduleOrder === moduleOrder)
    const groups = shuffle(GROUPS, random).slice(0, 2)
    for (const group of groups) {
      const pool = moduleQuestions.filter((question) => question.topicGroup === group)
      const [question] = shuffle(pool, random)
      if (!question) {
        throw new Error(`No question for module ${moduleOrder} group ${group}`)
      }
      picked.push(question)
    }
  }
  if (picked.length !== FINAL_EXAM_SIZE) {
    throw new Error(`Expected ${FINAL_EXAM_SIZE} questions, got ${picked.length}`)
  }
  return shuffle(picked, random).map((question) => ({
    question,
    optionOrder: shuffle(
      question.options.map((option) => option.id),
      random,
    ),
  }))
}

export function gradeFinalExam(
  paper: readonly FinalExamPaperItem[],
  answers: readonly FinalExamAnswer[],
  passCorrect: number = FINAL_EXAM_PASS_CORRECT,
): FinalExamGrade {
  const byId = new Map(answers.map((answer) => [answer.questionId, answer.selectedIds]))
  const items: GradedExamItem[] = paper.map((item) => {
    const selectedIds = byId.get(item.question.id) ?? []
    const correctIds = item.question.correctOptionIds
    const missedIds = correctIds.filter((id) => !selectedIds.includes(id))
    const extraIds = selectedIds.filter((id) => !correctIds.includes(id))
    return {
      questionId: item.question.id,
      moduleOrder: item.question.moduleOrder,
      type: item.question.type,
      selectedIds,
      correct: sameIdSet(selectedIds, correctIds),
      missedIds,
      extraIds,
    }
  })
  const byModule: ModuleExamScore[] = []
  for (let moduleOrder = 1; moduleOrder <= 15; moduleOrder += 1) {
    const moduleItems = items.filter((item) => item.moduleOrder === moduleOrder)
    byModule.push({
      moduleOrder,
      correct: moduleItems.filter((item) => item.correct).length,
      total: moduleItems.length,
    })
  }
  const correctCount = items.filter((item) => item.correct).length
  return {
    correctCount,
    total: paper.length,
    passed: correctCount >= passCorrect,
    percent: paper.length === 0 ? 0 : (correctCount * 100) / paper.length,
    byModule,
    items,
  }
}

export function buildFinalExamAttempt(input: {
  scenario: Scenario
  paper: readonly FinalExamPaperItem[]
  answers: readonly FinalExamAnswer[]
  startedAt: number
  finishedAt: number
}): { result: AttemptResult; grade: FinalExamGrade } {
  const grade = gradeFinalExam(input.paper, input.answers)
  const steps: StepResult[] = grade.items.map((item) => ({
    stepId: item.questionId,
    passed: item.correct,
    criticalError: false,
    metrics: {
      moduleOrder: item.moduleOrder,
      selected: item.selectedIds.join(','),
    },
  }))
  const awardId = input.scenario.scoring?.awardId
  return {
    grade,
    result: {
      scenarioId: input.scenario.id,
      scenarioVersion: input.scenario.version,
      scoringVersion: input.scenario.scoringVersion,
      mode: 'exam',
      completionKind: 'assessed',
      passed: grade.passed,
      criticalErrors: 0,
      steps,
      awardId: grade.passed ? awardId : undefined,
      startedAt: input.startedAt,
      finishedAt: input.finishedAt,
    },
  }
}

export function validateFinalExamBank(
  bank: readonly FinalExamQuestion[] = FINAL_EXAM_BANK,
): string[] {
  const errors: string[] = []
  const ids = new Set<string>()
  if (bank.length !== 90) errors.push(`bank size ${bank.length}`)
  for (let moduleOrder = 1; moduleOrder <= 15; moduleOrder += 1) {
    const moduleQuestions = bank.filter((question) => question.moduleOrder === moduleOrder)
    if (moduleQuestions.length !== 6) {
      errors.push(`module ${moduleOrder} has ${moduleQuestions.length}`)
    }
    for (const group of GROUPS) {
      const count = moduleQuestions.filter((question) => question.topicGroup === group).length
      if (count !== 2) errors.push(`module ${moduleOrder} group ${group} has ${count}`)
    }
  }
  for (const question of bank) {
    if (ids.has(question.id)) errors.push(`duplicate ${question.id}`)
    ids.add(question.id)
    if (!/^M\d{2}-\d{2}$/.test(question.id)) errors.push(`bad id ${question.id}`)
    if (question.moduleOrder !== Number(question.id.slice(1, 3))) {
      errors.push(`order mismatch ${question.id}`)
    }
    if (question.type !== 'S' && question.type !== 'M') errors.push(`type ${question.id}`)
    if (!question.question.trim()) errors.push(`empty question ${question.id}`)
    if (!question.explanation.trim()) errors.push(`empty explanation ${question.id}`)
    if (question.options.length !== 4) errors.push(`options ${question.id}`)
    const optionIds = question.options.map((option) => option.id)
    if (new Set(optionIds).size !== optionIds.length) errors.push(`option ids ${question.id}`)
    const labels = question.options.map((option) => option.label.trim())
    if (labels.some((label) => label.length === 0) || new Set(labels).size !== labels.length) {
      errors.push(`option labels ${question.id}`)
    }
    const known = new Set(optionIds)
    if (question.correctOptionIds.some((id) => !known.has(id))) {
      errors.push(`unknown key ${question.id}`)
    }
    if (new Set(question.correctOptionIds).size !== question.correctOptionIds.length) {
      errors.push(`duplicate key ${question.id}`)
    }
    if (question.type === 'S' && question.correctOptionIds.length !== 1) {
      errors.push(`single key ${question.id}`)
    }
    if (question.type === 'M' && question.correctOptionIds.length < 2) {
      errors.push(`multi key ${question.id}`)
    }
  }
  return errors
}
