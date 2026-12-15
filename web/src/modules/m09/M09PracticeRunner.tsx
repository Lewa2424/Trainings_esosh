import { useMemo, useRef, useState } from 'react'
import { resolveAssetSrc } from '../../assets/characterKit'
import { t } from '../../content/i18n'
import { buildAttemptResult } from '../../engine/scoring'
import type {
  AttemptResult,
  Scenario,
  StepResult,
  TrainerMode,
} from '../../engine/types'
import type { ProgressStore } from '../../progress/localStore'
import { toExternalAttemptPayload } from '../../runtime/exportTypes'
import { CprCycleTrainer } from './CprCycleTrainer'
import { VentilationHold } from './VentilationHold'
import { BREATHS_PER_CYCLE } from './cycleLogic'
import type { BreathAttemptRecord, M09Path } from './types'
import './m09.css'

type PracticePhase =
  | 'briefing'
  | 'airway'
  | 'seal'
  | 'path'
  | 'breath-practice'
  | 'cycle'
  | 'result'

interface ChoiceOpt {
  id: string
  assetId: string
  labelKey: string
}

const AIRWAY_OPTS: ChoiceOpt[] = [
  {
    id: 'tilt',
    assetId: 'airway-head-hands',
    labelKey: 'm09.airway.opt.tilt',
  },
  {
    id: 'neutral',
    assetId: 'airway-head-profile',
    labelKey: 'm09.airway.opt.neutral',
  },
  {
    id: 'case',
    assetId: 'mask-case-reference',
    labelKey: 'm09.airway.opt.case',
  },
]

const SEAL_OPTS: ChoiceOpt[] = [
  {
    id: 'sealed',
    assetId: 'airway-mask-hands',
    labelKey: 'm09.seal.opt.sealed',
  },
  {
    id: 'hands-only',
    assetId: 'airway-head-hands',
    labelKey: 'm09.seal.opt.hands',
  },
  {
    id: 'mask-only',
    assetId: 'cpr-pocket-mask',
    labelKey: 'm09.seal.opt.maskOnly',
  },
]

function createM09ProgressStore(): ProgressStore {
  const KEY = 'esosh.progress.v1-m09'
  return {
    load() {
      try {
        const raw = localStorage.getItem(KEY)
        if (!raw) return { attempts: [], awards: [] }
        const parsed = JSON.parse(raw) as {
          attempts?: AttemptResult[]
          awards?: string[]
        }
        return {
          attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
          awards: Array.isArray(parsed.awards) ? parsed.awards : [],
        }
      } catch {
        return { attempts: [], awards: [] }
      }
    },
    saveAttempt(result) {
      const current = this.load()
      const awards =
        result.passed &&
        result.awardId &&
        !current.awards.includes(result.awardId)
          ? [...current.awards, result.awardId]
          : current.awards
      const next = {
        attempts: [...current.attempts, result],
        awards,
      }
      localStorage.setItem(KEY, JSON.stringify(next))
      return next
    },
    queueRemoteVerification() {
      /* demo shell */
    },
  }
}

export interface M09PracticeRunnerProps {
  scenario: Scenario
  moduleLabel?: string
  courseId?: string
  moduleId?: string
  progressStore?: ProgressStore
  onBack?: () => void
  onComplete?: (result: AttemptResult) => void
  onContinueCourse?: () => void
  hasNextModule?: boolean
}

export function M09PracticeRunner({
  scenario,
  moduleLabel,
  courseId,
  moduleId,
  progressStore,
  onBack,
  onComplete,
  onContinueCourse,
  hasNextModule,
}: M09PracticeRunnerProps) {
  const store = useMemo(
    () => progressStore ?? createM09ProgressStore(),
    [progressStore],
  )
  const startedAt = useRef(Date.now())
  const [mode, setMode] = useState<TrainerMode>('train')
  const [phase, setPhase] = useState<PracticePhase>('briefing')
  const [selected, setSelected] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [path, setPath] = useState<M09Path | null>(null)
  const [breathPracticeCount, setBreathPracticeCount] = useState(0)
  const [breathReset, setBreathReset] = useState(0)
  const [result, setResult] = useState<AttemptResult | null>(null)
  const prepRef = useRef({
    airwayOk: false,
    sealOk: false,
    breathPracticeOk: false,
  })
  const stepBagRef = useRef<StepResult[]>([])

  const trainMode = mode === 'train'

  function pushStep(step: StepResult) {
    const rest = stepBagRef.current.filter((s) => s.stepId !== step.stepId)
    stepBagRef.current = [...rest, step]
  }

  function startPractice() {
    startedAt.current = Date.now()
    stepBagRef.current = []
    prepRef.current = {
      airwayOk: false,
      sealOk: false,
      breathPracticeOk: false,
    }
    setSelected(null)
    setFeedback(null)
    setPath(null)
    setBreathPracticeCount(0)
    setResult(null)
    setPhase('airway')
  }

  function pickOption(
    correctId: string,
    stepId: string,
    critical: boolean,
    next: PracticePhase,
  ) {
    return (id: string) => {
      const ok = id === correctId
      setSelected(id)
      if (ok) {
        if (stepId === 'airway') prepRef.current.airwayOk = true
        if (stepId === 'seal') prepRef.current.sealOk = true
        pushStep({
          stepId,
          passed: true,
          criticalError: false,
          metrics: { optionId: id },
        })
        setFeedback(trainMode ? t('m09.prep.ok') : null)
        window.setTimeout(() => {
          setSelected(null)
          setFeedback(null)
          setPhase(next)
        }, trainMode ? 450 : 200)
        return
      }
      if (trainMode) {
        setFeedback(t('m09.prep.wrong'))
        return
      }
      pushStep({
        stepId,
        passed: false,
        criticalError: critical,
        metrics: { optionId: id },
      })
      setFeedback(t('m09.prep.wrongExam'))
      window.setTimeout(() => {
        setSelected(null)
        setFeedback(null)
        setPhase(next)
      }, 350)
    }
  }

  function onPath(p: M09Path) {
    setPath(p)
    pushStep({
      stepId: 'path',
      passed: true,
      criticalError: false,
      metrics: { path: p },
    })
    if (p === 'continuous') {
      // Skip breath practice — continuous compressions branch
      prepRef.current.breathPracticeOk = true
      pushStep({
        stepId: 'breath-practice',
        passed: true,
        criticalError: false,
        metrics: { skipped: true, reason: 'continuous' },
      })
      setPhase('cycle')
      return
    }
    setPhase('breath-practice')
  }

  function onPracticeBreath(record: BreathAttemptRecord) {
    if (!record.rose) {
      setFeedback(
        trainMode ? t('m09.vent.feedback.noRise') : t('m09.vent.feedback.noRiseExam'),
      )
      setBreathReset((n) => n + 1)
      return
    }
    const next = breathPracticeCount + 1
    setBreathPracticeCount(next)
    setFeedback(t('m09.vent.feedback.ok'))
    if (next >= BREATHS_PER_CYCLE) {
      prepRef.current.breathPracticeOk = true
      pushStep({
        stepId: 'breath-practice',
        passed: true,
        criticalError: false,
        metrics: { breaths: next },
      })
      window.setTimeout(() => {
        setFeedback(null)
        setPhase('cycle')
      }, 400)
      return
    }
    setBreathReset((n) => n + 1)
  }

  function onCycleFinished(payload: {
    passed: boolean
    cyclesCompleted: number
    cyclePhases: import('./types').CyclePhaseMetrics[]
    continuous?: import('./types').CompressionSessionMetrics
    longPauseCount: number
    criticalError: boolean
  }) {
    const prepFailed =
      (!prepRef.current.airwayOk || !prepRef.current.sealOk) && mode === 'exam'
    pushStep({
      stepId: 'cpr-cycle',
      passed: payload.passed && !prepFailed,
      criticalError: payload.criticalError || prepFailed,
      metrics: {
        path: path ?? 'cycle-30-2',
        cyclesCompleted: payload.cyclesCompleted,
        longPauseCount: payload.longPauseCount,
        measuredOnly: [
          'press-count',
          'interval-timing',
          'virtual-hold-ms',
          'ventilation-pause-ms',
        ].join(','),
      },
    })

    const attempt = buildAttemptResult({
      scenario,
      mode,
      stepResults: stepBagRef.current,
      startedAt: startedAt.current,
      finishedAt: Date.now(),
    })
    store.saveAttempt(attempt)
    void toExternalAttemptPayload(attempt, {
      courseId,
      moduleId,
      locale: scenario.localeDefault,
    })
    setResult(attempt)
    setPhase('result')
    onComplete?.(attempt)
  }

  function renderChoices(
    opts: ChoiceOpt[],
    correctId: string,
    onPick: (id: string) => void,
  ) {
    return (
      <div className="m09-equip-row">
        {opts.map((o) => {
          const isSel = selected === o.id
          const showMark = trainMode && isSel
          return (
            <button
              key={o.id}
              type="button"
              className={`m09-equip-card${isSel ? ' is-selected' : ''}${
                showMark ? (o.id === correctId ? ' is-correct' : ' is-wrong') : ''
              }`}
              onClick={() => onPick(o.id)}
            >
              <span className="m09-equip-card__thumb">
                <img src={resolveAssetSrc(o.assetId)} alt="" draggable={false} />
              </span>
              <span className="m09-equip-card__name">{t(o.labelKey)}</span>
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <main className="trainer m09">
      <header className="trainer__header">
        <div>
          {onBack ? (
            <button type="button" className="btn-back" onClick={onBack}>
              ← {t('nav.catalog')}
            </button>
          ) : null}
          <div className="trainer__brand">{t('app.brand')}</div>
          <div className="trainer__tag">
            {t('app.tag')}
            {moduleLabel ? ` · ${moduleLabel}` : ''}
          </div>
        </div>
      </header>

      <h1>{t(scenario.titleKey)}</h1>
      {phase !== 'result' ? (
        <p className="trainer__lead">{t(scenario.subtitleKey)}</p>
      ) : null}

      <div className="trainer__layout">
        <section className="panel scene-panel">
          <div className="scene-panel__head">
            {phase === 'briefing'
              ? t('scene.briefing')
              : phase === 'result'
                ? t('scene.complete')
                : phase === 'airway'
                  ? t('m09.airway.title')
                  : phase === 'seal'
                    ? t('m09.seal.title')
                    : phase === 'path'
                      ? t('m09.path.title')
                      : phase === 'breath-practice'
                        ? t('m09.vent.practiceTitle')
                        : t('m09.cycle.title')}
          </div>

          {phase === 'briefing' ? (
            <div className="scene-idle">
              <p className="m09-instruction">{t(scenario.disclaimerKey)}</p>
              <p className="m09-note">{t('m09.brief.note')}</p>
              <div className="mode-toggle" role="group" aria-label={t('mode.train')}>
                <button
                  type="button"
                  className={mode === 'train' ? 'active' : ''}
                  aria-pressed={mode === 'train'}
                  onClick={() => setMode('train')}
                >
                  {t('mode.train')}
                </button>
                <button
                  type="button"
                  className={mode === 'exam' ? 'active' : ''}
                  aria-pressed={mode === 'exam'}
                  onClick={() => setMode('exam')}
                >
                  {t('mode.exam')}
                </button>
              </div>
              <div className="m09-actions">
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={startPractice}
                >
                  {t('action.start')}
                </button>
              </div>
            </div>
          ) : null}

          {phase === 'airway' ? (
            <>
              <p className="m09-instruction">{t('m09.airway.instruction')}</p>
              {trainMode ? (
                <p className="m09-hint">{t('m09.airway.hint')}</p>
              ) : null}
              {renderChoices(
                AIRWAY_OPTS,
                'tilt',
                pickOption('tilt', 'airway', true, 'seal'),
              )}
            </>
          ) : null}

          {phase === 'seal' ? (
            <>
              <p className="m09-instruction">{t('m09.seal.instruction')}</p>
              {trainMode ? (
                <p className="m09-hint">{t('m09.seal.hint')}</p>
              ) : null}
              {renderChoices(
                SEAL_OPTS,
                'sealed',
                pickOption('sealed', 'seal', true, 'path'),
              )}
            </>
          ) : null}

          {phase === 'path' ? (
            <>
              <p className="m09-instruction">{t('m09.path.instruction')}</p>
              {trainMode ? (
                <p className="m09-hint">{t('m09.path.hint')}</p>
              ) : null}
              <div className="m09-path-list">
                <button
                  type="button"
                  className="m09-path-card"
                  onClick={() => onPath('cycle-30-2')}
                >
                  <strong>{t('m09.path.opt.cycle')}</strong>
                  <span>{t('m09.path.opt.cycleDesc')}</span>
                </button>
                <button
                  type="button"
                  className="m09-path-card"
                  onClick={() => onPath('continuous')}
                >
                  <strong>{t('m09.path.opt.continuous')}</strong>
                  <span>{t('m09.path.opt.continuousDesc')}</span>
                </button>
              </div>
              <p className="m09-note">{t('m09.path.note')}</p>
            </>
          ) : null}

          {phase === 'breath-practice' ? (
            <>
              <p className="m09-instruction">
                {t('m09.vent.practiceInstruction')}
              </p>
              <VentilationHold
                trainMode={trainMode}
                resetToken={breathReset}
                attemptIndex={breathPracticeCount}
                maxAttempts={BREATHS_PER_CYCLE}
                onBreath={onPracticeBreath}
              />
            </>
          ) : null}

          {phase === 'cycle' && path ? (
            <CprCycleTrainer
              path={path}
              trainMode={trainMode}
              onFinished={onCycleFinished}
            />
          ) : null}

          {phase === 'result' && result ? (
            <div className="completion-panel">
              <p className="completion-panel__progress">
                {result.passed
                  ? mode === 'exam'
                    ? t('m09.result.examPass')
                    : t('m09.result.trainPass')
                  : mode === 'exam'
                    ? t('m09.result.examFail')
                    : t('m09.result.trainFail')}
              </p>
              <ul className="completion-panel__steps">
                {result.steps.map((s) => {
                  const labelKey =
                    s.stepId === 'airway'
                      ? 'm09.step.airway'
                      : s.stepId === 'seal'
                        ? 'm09.step.seal'
                        : s.stepId === 'path'
                          ? 'm09.step.path'
                          : s.stepId === 'breath-practice'
                            ? 'm09.step.breath-practice'
                            : s.stepId === 'cpr-cycle'
                              ? 'm09.step.cpr-cycle'
                              : null
                  return (
                    <li
                      key={s.stepId}
                      className={s.passed ? 'is-ok' : 'is-bad'}
                    >
                      <span>
                        {labelKey ? t(labelKey) : s.stepId}:{' '}
                        {s.passed ? '✓' : '✗'}
                        {s.criticalError ? ` · ${t('result.critical')}` : ''}
                      </span>
                    </li>
                  )
                })}
              </ul>
              <div className="m09-result-metrics">
                <strong>{t('m09.result.measuredTitle')}</strong>
                <ul>
                  <li>{t('m09.result.measured.press')}</li>
                  <li>{t('m09.result.measured.hold')}</li>
                  <li>{t('m09.result.measured.pause')}</li>
                  <li>{t('m09.result.measured.notVolume')}</li>
                </ul>
              </div>
              {result.passed && result.awardId && mode === 'exam' ? (
                <p className="m09-status is-ok">{t('m09.result.award')}</p>
              ) : null}
              {!result.passed && mode === 'exam' ? (
                <p className="m09-note">{t('m09.result.noAward')}</p>
              ) : null}
              <div className="m09-actions">
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => {
                    setPhase('briefing')
                    setResult(null)
                  }}
                >
                  {t('action.retry')}
                </button>
                {onContinueCourse && hasNextModule && result.passed ? (
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={onContinueCourse}
                  >
                    {t('nav.nextModule')}
                  </button>
                ) : null}
                {onBack ? (
                  <button type="button" className="btn" onClick={onBack}>
                    {t('nav.catalog')}
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}

          {feedback ? (
            <p
              className={`m09-status ${
                feedback === t('m09.prep.ok') ||
                feedback === t('m09.vent.feedback.ok')
                  ? 'is-ok'
                  : 'is-bad'
              }`}
            >
              {feedback}
            </p>
          ) : null}
        </section>

        <aside className="panel side-panel">
          <p>{t(scenario.disclaimerKey)}</p>
          <p className="m09-note">{t('m09.side.adapter')}</p>
        </aside>
      </div>
    </main>
  )
}
