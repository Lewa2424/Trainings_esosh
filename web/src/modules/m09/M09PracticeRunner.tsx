import { useCallback, useMemo, useRef, useState } from 'react'
import { resolveAssetSrc } from '../../assets/characterKit'
import { t } from '../../content/i18n'
import { buildAttemptResult } from '../../engine/scoring'
import type {
  AttemptResult,
  Scenario,
  StepResult,
  TrainerMode,
} from '../../engine/types'
import {
  createLocalProgressStore,
  mergeIntoLocalProgress,
  type ProgressStore,
} from '../../progress/localStore'
import { PracticeStepHeader } from '../../runtime/PracticeStepHeader'
import { toExternalAttemptPayload } from '../../runtime/exportTypes'
import { orderedOptions } from '../../runtime/optionOrder'
import { canTrainStepBack } from '../../runtime/trainStepBack'
import { CprCycleTrainer } from './CprCycleTrainer'
import { VentilationHold } from './VentilationHold'
import { BREATHS_PER_CYCLE, TARGET_BPM, avgRateInRange } from './cycleLogic'
import type { BreathAttemptRecord, M09Hud, M09Path } from './types'
import './m09.css'

type PracticePhase =
  | 'briefing'
  | 'path'
  | 'airway'
  | 'seal'
  | 'breath-practice'
  | 'cycle-intro'
  | 'cycle'
  | 'result'

interface ChoiceOpt {
  id: string
  assetId: string
  labelKey: string
  /** Train-mode explanation when this incorrect option is chosen */
  wrongExplainKey?: string
}

/** Meaningful wrong option instead of mask case — face-forward, no head tilt. */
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
    wrongExplainKey: 'm09.airway.why.neutral',
  },
  {
    id: 'face-forward',
    assetId: 'head-front-closed',
    labelKey: 'm09.airway.opt.faceForward',
    wrongExplainKey: 'm09.airway.why.faceForward',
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
    wrongExplainKey: 'm09.seal.why.hands',
  },
]

const M09_LEGACY_PROGRESS_KEY = 'esosh.progress.v1-m09'

/** Bring legacy M09-only progress into the shared catalog store without clearing keys. */
function migrateLegacyM09Progress(): void {
  try {
    const raw = localStorage.getItem(M09_LEGACY_PROGRESS_KEY)
    if (!raw) return
    const parsed = JSON.parse(raw) as {
      attempts?: AttemptResult[]
      awards?: string[]
    }
    mergeIntoLocalProgress(parsed)
  } catch {
    /* keep both stores unchanged on parse errors */
  }
}

function createM09ProgressStore(): ProgressStore {
  migrateLegacyM09Progress()
  return createLocalProgressStore()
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

function phaseTitle(phase: PracticePhase): string {
  switch (phase) {
    case 'briefing':
      return t('scene.briefing')
    case 'path':
      return t('m09.path.title')
    case 'airway':
      return t('m09.airway.title')
    case 'seal':
      return t('m09.seal.title')
    case 'breath-practice':
      return t('m09.vent.practiceTitle')
    case 'cycle-intro':
      return t('m09.cycle.introTitle')
    case 'cycle':
      return t('m09.cycle.title')
    case 'result':
      return t('scene.complete')
  }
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
  const [cycleHud, setCycleHud] = useState<M09Hud | null>(null)
  const [cycleMountKey, setCycleMountKey] = useState(0)
  const prepRef = useRef({
    airwayOk: false,
    sealOk: false,
    breathPracticeOk: false,
  })
  const stepBagRef = useRef<StepResult[]>([])
  const optionOrderRef = useRef(new Map<string, string[]>())

  const trainMode = mode === 'train'

  const practiceOrder: PracticePhase[] =
    path === 'continuous'
      ? ['path', 'cycle-intro', 'cycle']
      : ['path', 'airway', 'seal', 'breath-practice', 'cycle-intro', 'cycle']

  const onHudChange = useCallback((hud: M09Hud) => {
    setCycleHud(hud)
  }, [])

  function pushStep(step: StepResult) {
    const rest = stepBagRef.current.filter((s) => s.stepId !== step.stepId)
    stepBagRef.current = [...rest, step]
  }

  function startPractice() {
    startedAt.current = Date.now()
    stepBagRef.current = []
    optionOrderRef.current = new Map()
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
    setCycleHud(null)
    setPhase('path')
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
      // Skip airway / mask / breath practice — not an error
      prepRef.current.airwayOk = true
      prepRef.current.sealOk = true
      prepRef.current.breathPracticeOk = true
      pushStep({
        stepId: 'airway',
        passed: true,
        criticalError: false,
        metrics: { skipped: true, reason: 'continuous' },
      })
      pushStep({
        stepId: 'seal',
        passed: true,
        criticalError: false,
        metrics: { skipped: true, reason: 'continuous' },
      })
      pushStep({
        stepId: 'breath-practice',
        passed: true,
        criticalError: false,
        metrics: { skipped: true, reason: 'continuous' },
      })
      setPhase('cycle-intro')
      return
    }
    setPhase('airway')
  }

  function afterSeal() {
    if (trainMode) {
      setPhase('breath-practice')
      return
    }
    prepRef.current.breathPracticeOk = true
    pushStep({
      stepId: 'breath-practice',
      passed: true,
      criticalError: false,
      metrics: { skipped: true, reason: 'exam' },
    })
    setPhase('cycle-intro')
  }

  function onPracticeBreath(record: BreathAttemptRecord) {
    if (!record.rose) {
      setFeedback(
        trainMode
          ? t('m09.vent.feedback.noRise')
          : t('m09.vent.feedback.noRiseExam'),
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
        setPhase('cycle-intro')
      }, 400)
      return
    }
    setBreathReset((n) => n + 1)
  }

  function goToPreviousStep() {
    if (phase === 'briefing' || phase === 'result') return
    const idx = practiceOrder.indexOf(phase)
    if (
      !canTrainStepBack({
        trainMode,
        active: true,
        stepIndex: idx,
      })
    ) {
      return
    }
    const prev = practiceOrder[idx - 1]
    // Timed/continuous cycle returns to its intro, not a mid-compression moment.
    const target = phase === 'cycle' ? 'cycle-intro' : prev
    if (target === 'path') {
      prepRef.current = {
        airwayOk: false,
        sealOk: false,
        breathPracticeOk: false,
      }
      setPath(null)
      stepBagRef.current = []
    } else if (target === 'airway') {
      prepRef.current.airwayOk = false
      prepRef.current.sealOk = false
      prepRef.current.breathPracticeOk = false
      stepBagRef.current = stepBagRef.current.filter((s) => s.stepId === 'path')
    } else if (target === 'seal') {
      prepRef.current.sealOk = false
      prepRef.current.breathPracticeOk = false
      stepBagRef.current = stepBagRef.current.filter(
        (s) => s.stepId === 'path' || s.stepId === 'airway',
      )
    } else if (target === 'breath-practice') {
      prepRef.current.breathPracticeOk = false
      setBreathPracticeCount(0)
      setBreathReset((n) => n + 1)
      stepBagRef.current = stepBagRef.current.filter((s) =>
        ['path', 'airway', 'seal'].includes(s.stepId),
      )
    } else if (target === 'cycle-intro') {
      stepBagRef.current = stepBagRef.current.filter(
        (s) => s.stepId !== 'cpr-cycle' && s.stepId !== 'continuous',
      )
      setCycleHud(null)
      setCycleMountKey((n) => n + 1)
    }
    setSelected(null)
    setFeedback(null)
    setPhase(target)
  }

  function onCycleFinished(payload: {
    passed: boolean
    cyclesCompleted: number
    cyclePhases: import('./types').CyclePhaseMetrics[]
    continuous?: import('./types').CompressionSessionMetrics
    longPauseCount: number
    criticalError: boolean
  }) {
    const needsPrep = path === 'cycle-30-2'
    const prepFailed =
      needsPrep &&
      (!prepRef.current.airwayOk || !prepRef.current.sealOk) &&
      mode === 'exam'
    const compressionSets =
      path === 'continuous'
        ? payload.continuous
          ? [payload.continuous]
          : []
        : payload.cyclePhases.map((p) => p.compressions)
    const avgBpms = compressionSets.map((m) => Math.round(m.avgBpm))
    const rateOutOfRange = compressionSets.some((m) => !avgRateInRange(m))
    pushStep({
      stepId: 'cpr-cycle',
      passed: payload.passed && !prepFailed,
      criticalError: payload.criticalError || prepFailed,
      metrics: {
        path: path ?? 'cycle-30-2',
        cyclesCompleted: payload.cyclesCompleted,
        longPauseCount: payload.longPauseCount,
        avgBpm: avgBpms.join(','),
        rateOutOfRange,
        measuredOnly: (path === 'continuous'
          ? ['press-count', 'interval-timing']
          : [
              'press-count',
              'interval-timing',
              'virtual-hold-ms',
              'ventilation-pause-ms',
            ]
        ).join(','),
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
    setCycleHud(null)
    setPhase('result')
    onComplete?.(attempt)
  }

  function renderChoices(
    opts: ChoiceOpt[],
    correctId: string,
    onPick: (id: string) => void,
    scope: string,
  ) {
    const ordered = orderedOptions(optionOrderRef.current, scope, opts)
    return (
      <div className="m09-equip-row">
        {ordered.map((o) => {
          const isSel = selected === o.id
          const showMark = trainMode && isSel
          return (
            <button
              key={o.id}
              type="button"
              className={`m09-equip-card${isSel ? ' is-selected' : ''}${
                showMark
                  ? o.id === correctId
                    ? ' is-correct'
                    : ' is-wrong'
                  : ''
              }`}
              onClick={() => onPick(o.id)}
            >
              <span className="m09-equip-card__thumb">
                <img
                  src={resolveAssetSrc(o.assetId)}
                  alt=""
                  draggable={false}
                />
              </span>
              <span className="m09-equip-card__name">{t(o.labelKey)}</span>
              {showMark && o.id !== correctId && o.wrongExplainKey ? (
                <span className="m09-equip-card__why">
                  {t(o.wrongExplainKey)}
                </span>
              ) : null}
            </button>
          )
        })}
      </div>
    )
  }

  const sideTask =
    phase === 'briefing'
      ? t('m09.brief.note')
      : phase === 'path'
        ? t('m09.path.instruction')
        : phase === 'airway'
          ? t('m09.airway.instruction')
          : phase === 'seal'
            ? t('m09.seal.instruction')
            : phase === 'breath-practice'
              ? t('m09.vent.practiceInstruction')
              : phase === 'cycle-intro'
                ? t('m09.cycle.introTitle')
                : phase === 'cycle' && cycleHud
                  ? cycleHud.phaseLabel
                  : phase === 'result'
                    ? t('scene.complete')
                    : ''

  const sideHint =
    trainMode && phase === 'airway'
      ? t('m09.airway.hint')
      : trainMode && phase === 'seal'
        ? t('m09.seal.hint')
        : trainMode && phase === 'path'
          ? t('m09.path.hint')
          : null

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
          <PracticeStepHeader
            trainMode={trainMode}
            previousLabel={
              phase === 'cycle' ? t('action.repeatCycleIntro') : undefined
            }
            onPrevious={
              phase !== 'briefing' &&
              phase !== 'result' &&
              practiceOrder.indexOf(phase) > 0
                ? goToPreviousStep
                : undefined
            }
          >
            {phaseTitle(phase)}
          </PracticeStepHeader>

          <div className="m09-scene-body">
          {phase === 'briefing' ? (
            <div className="scene-idle">
              <p className="m09-note">{t('m09.brief.note')}</p>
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

          {phase === 'path' ? (
            <div className="m09-path-block">
              <div className="m09-path-list">
                {orderedOptions(optionOrderRef.current, 'path', [
                  { id: 'cycle-30-2' as const },
                  { id: 'continuous' as const },
                ]).map((item) =>
                  item.id === 'cycle-30-2' ? (
                    <button
                      key={item.id}
                      type="button"
                      className="m09-path-card"
                      onClick={() => onPath('cycle-30-2')}
                    >
                      <strong>{t('m09.path.opt.cycle')}</strong>
                      <span>{t('m09.path.opt.cycleDesc')}</span>
                    </button>
                  ) : (
                    <button
                      key={item.id}
                      type="button"
                      className="m09-path-card"
                      onClick={() => onPath('continuous')}
                    >
                      <strong>{t('m09.path.opt.continuous')}</strong>
                      <span>{t('m09.path.opt.continuousDesc')}</span>
                    </button>
                  ),
                )}
              </div>
              <p className="m09-note">{t('m09.path.note')}</p>
            </div>
          ) : null}

          {phase === 'airway' ? (
            renderChoices(
              AIRWAY_OPTS,
              'tilt',
              pickOption('tilt', 'airway', true, 'seal'),
              'airway',
            )
          ) : null}

          {phase === 'seal'
            ? renderChoices(SEAL_OPTS, 'sealed', (id) => {
                const ok = id === 'sealed'
                setSelected(id)
                if (ok) {
                  prepRef.current.sealOk = true
                  pushStep({
                    stepId: 'seal',
                    passed: true,
                    criticalError: false,
                    metrics: { optionId: id },
                  })
                  setFeedback(trainMode ? t('m09.prep.ok') : null)
                  window.setTimeout(() => {
                    setSelected(null)
                    setFeedback(null)
                    afterSeal()
                  }, trainMode ? 450 : 200)
                  return
                }
                if (trainMode) {
                  setFeedback(t('m09.prep.wrong'))
                  return
                }
                pushStep({
                  stepId: 'seal',
                  passed: false,
                  criticalError: true,
                  metrics: { optionId: id },
                })
                setFeedback(t('m09.prep.wrongExam'))
                window.setTimeout(() => {
                  setSelected(null)
                  setFeedback(null)
                  afterSeal()
                }, 350)
              }, 'seal')
            : null}

          {phase === 'breath-practice' ? (
            <>
              <VentilationHold
                trainMode={trainMode}
                resetToken={breathReset}
                attemptIndex={breathPracticeCount}
                maxAttempts={BREATHS_PER_CYCLE}
                onBreath={onPracticeBreath}
              />
            </>
          ) : null}

          {phase === 'cycle-intro' ? (
            <div className="scene-idle">
              <p className="m09-instruction">
                {path === 'continuous'
                  ? t('m09.cycle.introContinuous')
                  : t('m09.cycle.introBody')}
              </p>
              <p className="m09-note">{t('m09.cycle.introNote')}</p>
              <div className="m09-actions">
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => {
                    setCycleHud(null)
                    setPhase('cycle')
                  }}
                >
                  {t('m09.cycle.introCta')}
                </button>
              </div>
            </div>
          ) : null}

          {phase === 'cycle' && path ? (
            <CprCycleTrainer
              key={cycleMountKey}
              path={path}
              trainMode={trainMode}
              onFinished={onCycleFinished}
              onHudChange={onHudChange}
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
              <p className="m09-note">
                {path === 'continuous'
                  ? t('m09.result.volumeNoteContinuous')
                  : t('m09.result.volumeNote')}
              </p>
              <ul className="completion-panel__steps">
                {result.steps.map((s) => {
                  if (
                    path === 'continuous' &&
                    (s.stepId === 'airway' ||
                      s.stepId === 'seal' ||
                      s.stepId === 'breath-practice')
                  ) {
                    return null
                  }
                  if (
                    mode === 'exam' &&
                    s.stepId === 'breath-practice' &&
                    s.metrics?.skipped
                  ) {
                    return null
                  }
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
                              ? path === 'continuous'
                                ? 'm09.step.continuous'
                                : 'm09.step.cpr-cycle'
                              : null
                  const bpmList =
                    s.stepId === 'cpr-cycle' &&
                    typeof s.metrics?.avgBpm === 'string' &&
                    s.metrics.avgBpm
                      ? s.metrics.avgBpm
                          .split(',')
                          .map((v) => `${v}/хв`)
                          .join(' · ')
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
                      {bpmList ? (
                        <small>
                          {t('m09.result.avgRate')}: {bpmList} (
                          {t('m09.result.rateTarget')
                            .replace('{min}', String(TARGET_BPM[0]))
                            .replace('{max}', String(TARGET_BPM[1]))}
                          )
                        </small>
                      ) : null}
                      {s.stepId === 'cpr-cycle' && s.metrics?.rateOutOfRange ? (
                        <small>{t('m09.result.rateWhy')}</small>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
              <div className="m09-result-metrics">
                <strong>{t('m09.result.measuredTitle')}</strong>
                <ul>
                  <li>{t('m09.result.measured.press')}</li>
                  {path !== 'continuous' ? (
                    <>
                      <li>{t('m09.result.measured.hold')}</li>
                      <li>{t('m09.result.measured.pause')}</li>
                    </>
                  ) : null}
                  <li>
                    {path === 'continuous'
                      ? t('m09.result.measured.notDepth')
                      : t('m09.result.measured.notVolume')}
                  </li>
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
          </div>

        </section>

        <aside className="panel side-panel">
          <h2 className="side-panel__title">{t('panel.task')}</h2>

          {phase === 'briefing' ? (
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
          ) : null}

          {phase !== 'briefing' && phase !== 'result' ? (
            <p className="m09-side-step">
              {t('metric.step')}: <strong>{phaseTitle(phase)}</strong>
            </p>
          ) : null}

          {phase === 'cycle' && cycleHud?.cycleLabel ? (
            <p className="m09-side-step">
              {t('m09.cycle.progress')}: <strong>{cycleHud.cycleLabel}</strong>
            </p>
          ) : null}

          <p className="m09-side-task">{sideTask}</p>
          {sideHint ? <p className="m09-hint">{sideHint}</p> : null}

          {phase === 'cycle' && cycleHud ? (
            <dl className="m09-hud">
              {cycleHud.compressions ? (
                <>
                  <dt>{t('m09.comp.count')}</dt>
                  <dd>{cycleHud.compressions}</dd>
                </>
              ) : null}
              {cycleHud.breaths ? (
                <>
                  <dt>{t('m09.vent.attempt')}</dt>
                  <dd>{cycleHud.breaths}</dd>
                </>
              ) : null}
              {cycleHud.rate ? (
                <>
                  <dt>{t('m09.comp.rate')}</dt>
                  <dd>
                    <span
                      className={`m09-rate${
                        cycleHud.rateBand ? ` is-${cycleHud.rateBand}` : ''
                      }`}
                    >
                      {cycleHud.rate}
                      {cycleHud.rateBand
                        ? ` · ${
                            cycleHud.rateBand === 'fast'
                              ? t('m09.comp.fast')
                              : cycleHud.rateBand === 'slow'
                                ? t('m09.comp.slow')
                                : t('m09.comp.inRange')
                          }`
                        : ''}
                    </span>
                  </dd>
                </>
              ) : null}
            </dl>
          ) : null}

          {phase === 'cycle' && cycleHud?.status ? (
            <p
              className={`m09-status${
                cycleHud.statusTone ? ` is-${cycleHud.statusTone}` : ''
              }`}
            >
              {cycleHud.status}
            </p>
          ) : null}

          {feedback && phase !== 'cycle' ? (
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

          <p className="m09-note">{t('m09.side.adapter')}</p>

          {phase !== 'briefing' && phase !== 'result' ? (
            <button
              type="button"
              className="btn"
              onClick={() => {
                setPhase('briefing')
                setResult(null)
                setCycleHud(null)
                setFeedback(null)
                setSelected(null)
              }}
            >
              {t('action.reset')}
            </button>
          ) : null}
        </aside>
      </div>

      <footer className="trainer__footer">{t(scenario.disclaimerKey)}</footer>
    </main>
  )
}
