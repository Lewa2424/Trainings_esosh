import { useMemo, useState } from 'react'
import { getModuleByOrder } from '../../content/course/first-aid-course'
import {
  buildFinalExamAttempt,
  createFinalExamPaper,
  FINAL_EXAM_PASS_CORRECT,
  FINAL_EXAM_SIZE,
  sameIdSet,
  type FinalExamAnswer,
  type FinalExamGrade,
  type FinalExamPaperItem,
} from '../../content/exam/final-exam'
import { t } from '../../content/i18n'
import type { Scenario } from '../../engine/types'
import { createLocalProgressStore, type ProgressStore } from '../../progress/localStore'
import '../../ui/trainer.css'
import './final-exam.css'

interface Props {
  scenario: Scenario
  moduleLabel?: string
  progressStore?: ProgressStore
  onBack?: () => void
  onOpenModule?: (moduleId: string) => void
}

const LETTERS = ['А', 'Б', 'В', 'Г'] as const

type Phase = 'brief' | 'question' | 'result'

function formatPercent(value: number): string {
  return value.toFixed(1).replace('.', ',')
}

function optionLabel(item: FinalExamPaperItem, optionId: string): string {
  return item.question.options.find((option) => option.id === optionId)?.label ?? optionId
}

function labelsInOrder(item: FinalExamPaperItem, ids: readonly string[]): string[] {
  return item.optionOrder
    .filter((optionId) => ids.includes(optionId))
    .map((optionId) => optionLabel(item, optionId))
}

export function FinalExamRunner({
  scenario,
  moduleLabel,
  progressStore,
  onBack,
  onOpenModule,
}: Props) {
  const store = useMemo(
    () => progressStore ?? createLocalProgressStore(),
    [progressStore],
  )
  const [phase, setPhase] = useState<Phase>('brief')
  const [paper, setPaper] = useState<FinalExamPaperItem[]>([])
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<string[]>([])
  const [revealed, setRevealed] = useState(false)
  const [answers, setAnswers] = useState<FinalExamAnswer[]>([])
  const [startedAt, setStartedAt] = useState(0)
  const [grade, setGrade] = useState<FinalExamGrade | null>(null)
  const [keptPriorAward, setKeptPriorAward] = useState(false)

  const current = paper[index]
  const awardId = scenario.scoring?.awardId

  function begin() {
    setPaper(createFinalExamPaper())
    setIndex(0)
    setSelected([])
    setRevealed(false)
    setAnswers([])
    setGrade(null)
    setKeptPriorAward(false)
    setStartedAt(Date.now())
    setPhase('question')
  }

  function toggle(optionId: string) {
    if (!current || revealed) return
    if (current.question.type === 'S') {
      setSelected([optionId])
      return
    }
    setSelected((currentIds) =>
      currentIds.includes(optionId)
        ? currentIds.filter((id) => id !== optionId)
        : [...currentIds, optionId],
    )
  }

  function finish(nextAnswers: FinalExamAnswer[]) {
    const built = buildFinalExamAttempt({
      scenario,
      paper,
      answers: nextAnswers,
      startedAt,
      finishedAt: Date.now(),
    })
    const hadAward = Boolean(awardId && store.load().awards.includes(awardId))
    store.saveAttempt(built.result)
    setKeptPriorAward(hadAward && !built.grade.passed)
    setGrade(built.grade)
    setPhase('result')
  }

  function advance() {
    if (!current || selected.length === 0) return
    if (!revealed) {
      setRevealed(true)
      return
    }
    const nextAnswers = [
      ...answers,
      { questionId: current.question.id, selectedIds: selected },
    ]
    setAnswers(nextAnswers)
    setSelected([])
    setRevealed(false)
    if (index + 1 >= paper.length) {
      finish(nextAnswers)
      return
    }
    setIndex(index + 1)
  }

  return (
    <div className="trainer trainer--exam">
      <header className="trainer__header">
        <div>
          <button type="button" className="btn-back" onClick={onBack}>
            До каталогу
          </button>
          <div className="trainer__brand">ESOSH</div>
          <div className="trainer__tag">{moduleLabel ?? '16'}</div>
          <h1>{t(scenario.titleKey)}</h1>
          <p className="trainer__lead">{t(scenario.subtitleKey)}</p>
        </div>
      </header>

      {phase === 'brief' && (
        <section className="panel final-exam__card final-exam__card--brief">
          <h2>Умови іспиту</h2>
          <ul className="final-exam__rules">
            <li>Одна спроба — {FINAL_EXAM_SIZE} запитань: по два різних запитання з кожного модуля курсу.</li>
            <li className="is-modes">Є запитання з однією правильною відповіддю й запитання, де правильних відповідей кілька. Скільки саме — не повідомляється.</li>
            <li>Бал нараховується лише за повністю правильну відповідь. Частковий збіг дає 0.</li>
            <li className="is-key">Іспит складено, якщо правильних відповідей не менше {FINAL_EXAM_PASS_CORRECT} із {FINAL_EXAM_SIZE}.</li>
            <li>Після підтвердження варіанти позначаються кольором як правильні або неправильні, і вибір змінити не можна. Пояснення з’являється після завершення спроби. Повернутися до попереднього запитання не можна.</li>
            <li>Помилка не зупиняє спробу: потрібно відповісти на всі запитання.</li>
            <li>Повторні спроби не обмежені. Невдала спроба не скасовує раніше зарахований результат.</li>
          </ul>
          <p className="final-exam__note final-exam__note--warn">{t(scenario.disclaimerKey)}</p>
          <button type="button" className="btn btn--primary final-exam__next" onClick={begin}>
            Почати іспит
          </button>
        </section>
      )}

      {phase === 'question' && current && (
        <section className="panel final-exam__card final-exam__card--question">
          <p className="final-exam__progress">
            <span>
              Запитання {index + 1} із {paper.length}
            </span>
            <span className="final-exam__meter" aria-hidden="true">
              <span style={{ width: `${((index + 1) / paper.length) * 100}%` }} />
            </span>
          </p>
          <div className="final-exam__question">
            <p className="final-exam__prompt">{current.question.question}</p>
            <p className={`final-exam__hint${current.question.type === 'S' ? ' is-single' : ' is-multi'}`}>
              {current.question.type === 'S'
                ? 'Оберіть одну відповідь'
                : 'Оберіть усі правильні відповіді'}
            </p>
          </div>
          <div className="choice-select__list" role="group">
            {current.optionOrder.map((optionId, optionIndex) => {
              const active = selected.includes(optionId)
              const correct = current.question.correctOptionIds.includes(optionId)
              const mark = revealed
                ? correct
                  ? ' is-ok'
                  : active
                    ? ' is-bad'
                    : ''
                : active
                  ? ' is-selected'
                  : ''
              return (
                <label
                  key={optionId}
                  className={`choice-select__option final-exam__option${mark}${revealed ? ' is-locked' : ''}`}
                >
                  <input
                    type={current.question.type === 'S' ? 'radio' : 'checkbox'}
                    name={`q-${current.question.id}`}
                    checked={active}
                    disabled={revealed}
                    onChange={() => toggle(optionId)}
                  />
                  <span className="final-exam__letter">{LETTERS[optionIndex]}</span>
                  <span>{optionLabel(current, optionId)}</span>
                </label>
              )
            })}
          </div>
          {revealed && (
            <p
              className={`final-exam__verdict${
                sameIdSet(selected, current.question.correctOptionIds) ? ' is-right' : ' is-wrong'
              }`}
            >
              {sameIdSet(selected, current.question.correctOptionIds) ? 'Правильно' : 'Неправильно'}
            </p>
          )}
          <button
            type="button"
            className="btn btn--primary final-exam__next"
            disabled={!revealed && selected.length === 0}
            onClick={advance}
          >
            {!revealed
              ? 'Підтвердити'
              : index + 1 === paper.length
                ? 'Завершити іспит'
                : 'Далі'}
          </button>
        </section>
      )}

      {phase === 'result' && grade && (
        <section
          className={`panel final-exam__card final-exam__card--result${grade.passed ? ' is-pass' : ' is-fail'}`}
        >
          <h2 className={grade.passed ? 'is-pass' : 'is-fail'}>
            {grade.passed ? 'Іспит складено' : 'Іспит не складено'}
          </h2>
          <p className="final-exam__score">
            Правильних відповідей: {grade.correctCount} із {grade.total} ({formatPercent(grade.percent)}%).
            Помилок: {grade.total - grade.correctCount}.
          </p>
          <p className="final-exam__note">
            Поріг складання — {FINAL_EXAM_PASS_CORRECT} із {FINAL_EXAM_SIZE}. Це параметр курсу, а не медична чи юридична норма.
          </p>
          {grade.passed && (
            <p className="final-exam__note">
              Результат цього модуля зараховано. Це не свідоцтво про кваліфікацію і не означає, що решту курсу вже завершено.
            </p>
          )}
          {keptPriorAward && (
            <p className="final-exam__note">Попередній успішний результат цього іспиту зберігається.</p>
          )}
          <h3>За темами</h3>
          <ul className="final-exam__topics">
            {grade.byModule.map((topic) => {
              const courseModule = getModuleByOrder(topic.moduleOrder)
              const tone =
                topic.correct === topic.total ? 'is-full' : topic.correct === 0 ? 'is-none' : 'is-partial'
              return (
                <li key={topic.moduleOrder} className={tone}>
                  <span>
                    {String(topic.moduleOrder).padStart(2, '0')} · {courseModule?.titleUk}
                  </span>
                  <strong>
                    {topic.correct}/{topic.total}
                  </strong>
                </li>
              )
            })}
          </ul>
          <h3>Розбір відповідей</h3>
          <ol className="final-exam__review">
            {paper.map((item, itemIndex) => {
              const graded = grade.items[itemIndex]
              const courseModule = getModuleByOrder(item.question.moduleOrder)
              const chosen = labelsInOrder(item, graded.selectedIds)
              const correctLabels = labelsInOrder(item, item.question.correctOptionIds)
              return (
                <li key={item.question.id} className={graded.correct ? 'is-correct' : 'is-wrong'}>
                  <p className="final-exam__prompt">{item.question.question}</p>
                  <p>
                    <span className={`final-exam__mark${graded.correct ? ' is-right' : ' is-wrong'}`}>
                      {graded.correct ? 'Правильно' : 'Помилка'}
                    </span>
                  </p>
                  <p>
                    <span className="final-exam__tag">Ваша відповідь:</span> {chosen.join('; ') || '—'}
                  </p>
                  <p>
                    <span className="final-exam__tag is-answer">Правильна відповідь:</span>{' '}
                    {correctLabels.join('; ')}
                  </p>
                  {!graded.correct && item.question.type === 'M' && graded.missedIds.length > 0 && (
                    <p className="final-exam__gap">
                      Пропущені правильні: {labelsInOrder(item, graded.missedIds).join('; ')}
                    </p>
                  )}
                  {!graded.correct && item.question.type === 'M' && graded.extraIds.length > 0 && (
                    <p className="final-exam__gap">
                      Зайві варіанти: {labelsInOrder(item, graded.extraIds).join('; ')}
                    </p>
                  )}
                  <p className="final-exam__why">{item.question.explanation}</p>
                  {courseModule && (
                    <button
                      type="button"
                      className="btn-back final-exam__module-link"
                      onClick={() => onOpenModule?.(courseModule.id)}
                    >
                      Модуль {String(courseModule.order).padStart(2, '0')} · {courseModule.titleUk}
                    </button>
                  )}
                </li>
              )
            })}
          </ol>
          <p className="final-exam__note final-exam__note--warn">{t(scenario.disclaimerKey)}</p>
          <button type="button" className="btn btn--primary final-exam__next" onClick={begin}>
            Пройти ще раз
          </button>
          <button type="button" className="btn btn--secondary final-exam__next" onClick={onBack}>
            До каталогу
          </button>
        </section>
      )}
    </div>
  )
}
