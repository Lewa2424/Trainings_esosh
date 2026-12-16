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
import {
  createLocalProgressStore,
  type ProgressStore,
} from '../../progress/localStore'
import { orderedOptions } from '../../runtime/optionOrder'
import { toExternalAttemptPayload } from '../../runtime/exportTypes'
import { PracticeStepHeader } from '../../runtime/PracticeStepHeader'
import {
  canTrainStepBack,
  stepIdsBefore,
  truncateStepResults,
} from '../../runtime/trainStepBack'
import {
  M11_PHASE_ORDER,
  M11_SCENE_AFTER,
  M11_SCENE_NATURAL,
  type M11ChoiceOpt,
  type M11Phase,
} from './m11Types'
import './m11.css'

function sceneAtPhaseStart(
  phase: Exclude<M11Phase, 'briefing' | 'result'>,
): string {
  const idx = M11_PHASE_ORDER.indexOf(phase)
  if (idx <= 0) return M11_SCENE_AFTER.indicate
  return M11_SCENE_AFTER[M11_PHASE_ORDER[idx - 1]]
}

const INDICATE_OPTS: M11ChoiceOpt[] = [
  {
    id: 'recovery',
    labelKey: 'm11.indicate.opt.recovery',
  },
  {
    id: 'cpr',
    labelKey: 'm11.indicate.opt.cpr',
    wrongExplainKey: 'm11.indicate.why.cpr',
  },
  {
    id: 'leave',
    labelKey: 'm11.indicate.opt.leave',
    wrongExplainKey: 'm11.indicate.why.leave',
    critical: true,
  },
  {
    id: 'sit',
    labelKey: 'm11.indicate.opt.sit',
    wrongExplainKey: 'm11.indicate.why.sit',
  },
]

const NEAR_ARM_OPTS: M11ChoiceOpt[] = [
  {
    id: 'near-out',
    assetId: 'm11-arm-position-a',
    labelKey: 'm11.nearArm.opt.out',
  },
  {
    id: 'near-chest',
    assetId: 'm11-arm-position-b',
    labelKey: 'm11.nearArm.opt.chest',
    wrongExplainKey: 'm11.nearArm.why.chest',
  },
  {
    id: 'supine',
    assetId: 'm11-supine-reference',
    labelKey: 'm11.nearArm.opt.supine',
    wrongExplainKey: 'm11.nearArm.why.supine',
  },
]

const FAR_ARM_OPTS: M11ChoiceOpt[] = [
  {
    id: 'cheek',
    labelKey: 'm11.farArm.opt.cheek',
  },
  {
    id: 'side',
    labelKey: 'm11.farArm.opt.side',
    wrongExplainKey: 'm11.farArm.why.side',
  },
  {
    id: 'mouth',
    labelKey: 'm11.farArm.opt.mouth',
    wrongExplainKey: 'm11.farArm.why.mouth',
    critical: true,
  },
  {
    id: 'hip',
    labelKey: 'm11.farArm.opt.hip',
    wrongExplainKey: 'm11.farArm.why.hip',
  },
]

const FAR_LEG_OPTS: M11ChoiceOpt[] = [
  {
    id: 'bent',
    assetId: 'm11-knee-bent',
    labelKey: 'm11.farLeg.opt.bent',
  },
  {
    id: 'straight',
    assetId: 'm11-far-hand-cheek',
    labelKey: 'm11.farLeg.opt.straight',
    wrongExplainKey: 'm11.farLeg.why.straight',
  },
  {
    id: 'already-side',
    assetId: 'm11-turned',
    labelKey: 'm11.farLeg.opt.side',
    wrongExplainKey: 'm11.farLeg.why.side',
  },
]

const ROLL_OPTS: M11ChoiceOpt[] = [
  {
    id: 'side',
    assetId: 'm11-turned',
    labelKey: 'm11.roll.opt.side',
  },
  {
    id: 'supine',
    assetId: 'm11-knee-bent',
    labelKey: 'm11.roll.opt.supine',
    wrongExplainKey: 'm11.roll.why.supine',
  },
  {
    id: 'prone',
    assetId: 'm11-prone-wrong',
    labelKey: 'm11.roll.opt.faceDown',
    wrongExplainKey: 'm11.roll.why.faceDown',
  },
]

const STABILIZE_OPTS: M11ChoiceOpt[] = [
  {
    id: 'stable',
    assetId: 'm11-stabilized',
    labelKey: 'm11.stabilize.opt.stable',
  },
  {
    id: 'legs-together',
    assetId: 'm11-leg-unstable',
    labelKey: 'm11.stabilize.opt.together',
    wrongExplainKey: 'm11.stabilize.why.together',
  },
  {
    id: 'back',
    assetId: 'm11-supine-reference',
    labelKey: 'm11.stabilize.opt.back',
    wrongExplainKey: 'm11.stabilize.why.back',
  },
]

const AIRWAY_OPTS: M11ChoiceOpt[] = [
  {
    id: 'open',
    assetId: 'm11-airway-open',
    labelKey: 'm11.airway.opt.open',
  },
  {
    id: 'chin-down',
    assetId: 'm11-chin-down',
    labelKey: 'm11.airway.opt.chinDown',
    wrongExplainKey: 'm11.airway.why.chinDown',
  },
  {
    id: 'cover',
    assetId: 'm11-hand-covering-mouth',
    labelKey: 'm11.airway.opt.cover',
    wrongExplainKey: 'm11.airway.why.cover',
    critical: true,
  },
]

const OBSERVE_OPTS: M11ChoiceOpt[] = [
  {
    id: 'stay',
    labelKey: 'm11.observe.opt.stay',
  },
  {
    id: 'leave',
    labelKey: 'm11.observe.opt.leave',
    wrongExplainKey: 'm11.observe.why.leave',
    critical: true,
  },
  {
    id: 'water',
    labelKey: 'm11.observe.opt.water',
    wrongExplainKey: 'm11.observe.why.water',
    critical: true,
  },
  {
    id: 'done',
    labelKey: 'm11.observe.opt.done',
    wrongExplainKey: 'm11.observe.why.done',
    critical: true,
  },
]

const DETERIORATION_OPTS: M11ChoiceOpt[] = [
  {
    id: 'cpr',
    labelKey: 'm11.deter.opt.cpr',
  },
  {
    id: 'wait',
    labelKey: 'm11.deter.opt.wait',
    wrongExplainKey: 'm11.deter.why.wait',
    critical: true,
  },
  {
    id: 'water',
    labelKey: 'm11.deter.opt.water',
    wrongExplainKey: 'm11.deter.why.water',
    critical: true,
  },
  {
    id: 'keep-side',
    labelKey: 'm11.deter.opt.keepSide',
    wrongExplainKey: 'm11.deter.why.keepSide',
    critical: true,
  },
]

const SCENE_MAX_W = 500

const CORRECT: Record<string, string> = {
  indicate: 'recovery',
  'near-arm': 'near-out',
  'far-arm': 'cheek',
  'far-leg': 'bent',
  roll: 'side',
  stabilize: 'stable',
  airway: 'open',
  observe: 'stay',
  deterioration: 'cpr',
}

const NEXT: Partial<Record<M11Phase, M11Phase>> = {
  indicate: 'near-arm',
  'near-arm': 'far-arm',
  'far-arm': 'far-leg',
  'far-leg': 'roll',
  roll: 'stabilize',
  stabilize: 'airway',
  airway: 'observe',
  observe: 'deterioration',
  deterioration: 'result',
}

export interface M11PracticeRunnerProps {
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

export function M11PracticeRunner({
  scenario,
  moduleLabel,
  courseId,
  moduleId,
  progressStore,
  onBack,
  onComplete,
  onContinueCourse,
  hasNextModule,
}: M11PracticeRunnerProps) {
  const store = useMemo(
    () => progressStore ?? createLocalProgressStore(),
    [progressStore],
  )
  const [mode, setMode] = useState<TrainerMode>('train')
  const [phase, setPhase] = useState<M11Phase>('briefing')
  const [selected, setSelected] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [feedbackTone, setFeedbackTone] = useState<'ok' | 'bad' | null>(null)
  const [result, setResult] = useState<AttemptResult | null>(null)
  const [sceneAsset, setSceneAsset] = useState(M11_SCENE_AFTER.indicate)
  const [rollFade, setRollFade] = useState(false)
  const startedAt = useRef(0)
  const stepResults = useRef<StepResult[]>([])
  const optionOrderRef = useRef(new Map<string, string[]>())
  const trainMode = mode === 'train'
  const stepIndex =
    phase === 'briefing' || phase === 'result'
      ? 0
      : M11_PHASE_ORDER.indexOf(phase) + 1

  function pushStep(step: StepResult) {
    const without = stepResults.current.filter((s) => s.stepId !== step.stepId)
    stepResults.current = [...without, step]
  }

  function start() {
    startedAt.current = Date.now()
    stepResults.current = []
    optionOrderRef.current = new Map()
    setResult(null)
    setSelected(null)
    setFeedback(null)
    setFeedbackTone(null)
    setSceneAsset(M11_SCENE_AFTER.indicate)
    setRollFade(false)
    setPhase('indicate')
  }

  function finish() {
    const attempt = buildAttemptResult({
      scenario,
      mode,
      stepResults: stepResults.current,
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

  function advanceAfterCorrect(from: M11Phase) {
    if (from === 'briefing' || from === 'result') return
    const next = NEXT[from]
    if (!next) return
    if (next === 'result') {
      finish()
      return
    }
    const apply = () => {
      // Working scene shows the pose achieved by the completed step.
      setSceneAsset(M11_SCENE_AFTER[from])
      setPhase(next)
      setSelected(null)
      setFeedback(null)
      setFeedbackTone(null)
    }
    if (from === 'far-leg' || from === 'roll') {
      setRollFade(true)
      window.setTimeout(() => {
        setRollFade(false)
        apply()
      }, 280)
      return
    }
    apply()
  }

  function goToPreviousStep() {
    if (phase === 'briefing' || phase === 'result') return
    const idx = M11_PHASE_ORDER.indexOf(phase)
    if (
      !canTrainStepBack({
        trainMode,
        active: true,
        stepIndex: idx,
      })
    ) {
      return
    }
    const prev = M11_PHASE_ORDER[idx - 1]
    stepResults.current = truncateStepResults(
      stepResults.current,
      stepIdsBefore(M11_PHASE_ORDER, idx - 1),
    )
    setRollFade(false)
    setSelected(null)
    setFeedback(null)
    setFeedbackTone(null)
    setSceneAsset(sceneAtPhaseStart(prev))
    setPhase(prev)
  }

  function onPick(
    stepId: string,
    correctId: string,
    opts: M11ChoiceOpt[],
    id: string,
  ) {
    const opt = opts.find((o) => o.id === id)
    const ok = id === correctId
    setSelected(id)
    if (ok) {
      pushStep({
        stepId,
        passed: true,
        criticalError: false,
        metrics: { optionId: id },
      })
      if (opt?.assetId) setSceneAsset(opt.assetId)
      setFeedback(trainMode ? t('m11.feedback.ok') : null)
      setFeedbackTone(trainMode ? 'ok' : null)
      window.setTimeout(() => {
        advanceAfterCorrect(phase)
      }, trainMode ? 450 : 200)
      return
    }
    if (trainMode) {
      // Full why stays under the chosen option; sidebar only signals to retry.
      setFeedback(t('m11.feedback.wrong'))
      setFeedbackTone('bad')
      return
    }
    pushStep({
      stepId,
      passed: false,
      criticalError: Boolean(opt?.critical),
      metrics: { optionId: id },
    })
    if (opt?.critical) {
      finish()
      return
    }
    window.setTimeout(() => {
      advanceAfterCorrect(phase)
    }, 350)
  }

  function optsForPhase(): M11ChoiceOpt[] {
    let raw: M11ChoiceOpt[] = []
    switch (phase) {
      case 'indicate':
        raw = INDICATE_OPTS
        break
      case 'near-arm':
        raw = NEAR_ARM_OPTS
        break
      case 'far-arm':
        raw = FAR_ARM_OPTS
        break
      case 'far-leg':
        raw = FAR_LEG_OPTS
        break
      case 'roll':
        raw = ROLL_OPTS
        break
      case 'stabilize':
        raw = STABILIZE_OPTS
        break
      case 'airway':
        raw = AIRWAY_OPTS
        break
      case 'observe':
        raw = OBSERVE_OPTS
        break
      case 'deterioration':
        raw = DETERIORATION_OPTS
        break
      default:
        return []
    }
    return orderedOptions(optionOrderRef.current, phase, raw)
  }

  function isImageStep(p: M11Phase) {
    return (
      p === 'near-arm' ||
      p === 'far-leg' ||
      p === 'roll' ||
      p === 'stabilize' ||
      p === 'airway'
    )
  }

  const nat = M11_SCENE_NATURAL[sceneAsset] ?? { w: 249, h: 60 }
  // Cap display height at ~2× source to limit pixelation
  // Frames are tight full-body crops: a common max width keeps the person's scale equal between poses.
  const sceneH = Math.min(nat.h * 2, 168, (SCENE_MAX_W * nat.h) / nat.w)

  const failedReview = result
    ? result.steps.filter((s) => !s.passed)
    : []

  return (
    <main className="trainer m11">
      <header className="trainer__top">
        {onBack ? (
          <button type="button" className="btn-back" onClick={onBack}>
            ← {t('nav.catalog')}
          </button>
        ) : null}
        <span className="trainer__brand">ESOSH</span>
        <span className="trainer__meta">
          {moduleLabel ?? '11'} · {t(scenario.titleKey)}
        </span>
      </header>

      <h1 className="trainer__title">{t(scenario.titleKey)}</h1>
      <p className="trainer__lead">{t(scenario.subtitleKey)}</p>

      <div className="trainer__layout">
        <section className="scene-panel" aria-label={t('panel.task')}>
          <PracticeStepHeader
            trainMode={trainMode}
            onPrevious={
              phase !== 'briefing' &&
              phase !== 'result' &&
              M11_PHASE_ORDER.indexOf(phase) > 0
                ? goToPreviousStep
                : undefined
            }
          >
            <span className="scene-panel__badge">{phaseTitle(phase)}</span>
          </PracticeStepHeader>
          <div className="m11-scene-body">
            {phase === 'briefing' ? (
              <>
                <p>{t('m11.brief.body')}</p>
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={start}
                >
                  {t('action.start')}
                </button>
              </>
            ) : null}

            {phase !== 'briefing' && phase !== 'result' ? (
              <>
                <div className="m11-stage">
                <div
                  className="m11-scene"
                  style={{
                    ['--m11-ar-w' as string]: nat.w,
                    ['--m11-ar-h' as string]: nat.h,
                    ['--m11-scene-h' as string]: `${sceneH}px`,
                  }}
                >
                  <img
                    className={`m11-scene__img${rollFade ? ' is-fading' : ' is-shown'}`}
                    src={resolveAssetSrc(sceneAsset)}
                    alt=""
                    draggable={false}
                  />
                </div>
                <p className="m11-scene-caption">{t(`m11.scene.${sceneKey(sceneAsset)}`)}</p>
                </div>

                {isImageStep(phase) ? (
                  <div className="m11-equip-row">
                    {optsForPhase().map((o) => {
                      const showMark = trainMode && selected === o.id
                      const correct = CORRECT[phase]
                      return (
                        <button
                          key={o.id}
                          type="button"
                          className={`m11-equip-card${
                            showMark
                              ? o.id === correct
                                ? ' is-correct'
                                : ' is-wrong'
                              : ''
                          }`}
                          onClick={() =>
                            onPick(phase, correct!, optsForPhase(), o.id)
                          }
                        >
                          {o.assetId ? (
                            <span className="m11-equip-card__thumb">
                              <img
                                src={resolveAssetSrc(o.assetId)}
                                alt=""
                                draggable={false}
                              />
                            </span>
                          ) : null}
                          <span className="m11-equip-card__name">
                            {t(o.labelKey)}
                          </span>
                          {showMark &&
                          o.id !== correct &&
                          o.wrongExplainKey ? (
                            <span className="m11-equip-card__why">
                              {t(o.wrongExplainKey)}
                            </span>
                          ) : null}
                        </button>
                      )
                    })}
                  </div>
                ) : (
                  <div className="m11-choice">
                    {optsForPhase().map((o) => {
                      const showMark = trainMode && selected === o.id
                      const correct = CORRECT[phase]
                      return (
                        <div key={o.id}>
                          <button
                            type="button"
                            className={`m11-choice__btn${
                              showMark
                                ? o.id === correct
                                  ? ' is-correct'
                                  : ' is-wrong'
                                : ''
                            }`}
                            onClick={() =>
                              onPick(phase, correct!, optsForPhase(), o.id)
                            }
                          >
                            {t(o.labelKey)}
                          </button>
                          {showMark &&
                          o.id !== correct &&
                          o.wrongExplainKey ? (
                            <p className="m11-choice__why">
                              {t(o.wrongExplainKey)}
                            </p>
                          ) : null}
                        </div>
                      )
                    })}
                  </div>
                )}
              </>
            ) : null}

            {phase === 'result' && result ? (
              <div className="completion-panel">
                <p className="completion-panel__progress">
                  {result.passed
                    ? mode === 'exam'
                      ? t('m11.result.examPass')
                      : t('m11.result.trainPass')
                    : mode === 'exam'
                      ? t('m11.result.examFail')
                      : t('m11.result.trainFail')}
                </p>
                <ul className="completion-panel__steps">
                  {result.steps.map((s) => (
                    <li
                      key={s.stepId}
                      className={s.passed ? 'is-ok' : 'is-bad'}
                    >
                      {t(`m11.step.${s.stepId}`)}: {s.passed ? '✓' : '✗'}
                      {s.criticalError ? ` · ${t('result.critical')}` : ''}
                    </li>
                  ))}
                </ul>
                {!result.passed && failedReview.length > 0 ? (
                  <div className="m11-result-review">
                    <strong>{t('m11.result.reviewTitle')}</strong>
                    <ul>
                      {failedReview.map((s) => {
                        const optId =
                          typeof s.metrics?.optionId === 'string'
                            ? s.metrics.optionId
                            : null
                        const whyKey = optId
                          ? whyKeyFor(s.stepId, optId)
                          : null
                        return (
                          <li
                            key={s.stepId}
                            className={s.passed ? undefined : 'is-bad'}
                          >
                            {t(`m11.step.${s.stepId}`)}
                            {whyKey ? ` — ${t(whyKey)}` : ''}
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                ) : null}
                {result.passed && result.awardId && mode === 'exam' ? (
                  <p className="m11-status is-ok">{t('m11.result.award')}</p>
                ) : null}
                <div className="m11-actions">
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
                      className="btn"
                      onClick={onContinueCourse}
                    >
                      {t('nav.nextModule')}
                    </button>
                  ) : null}
                  {onBack ? (
                    <button type="button" className="btn" onClick={onBack}>
                      {t('nav.finishToCatalog')}
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        </section>

        <aside className="side-panel">
          <h2 className="side-panel__title">{t('panel.task')}</h2>
          {phase === 'briefing' ? (
            <div className="mode-toggle" role="group" aria-label={t('mode.train')}>
              <button
                type="button"
                className={mode === 'train' ? 'is-active' : ''}
                aria-pressed={mode === 'train'}
                onClick={() => setMode('train')}
              >
                {t('mode.train')}
              </button>
              <button
                type="button"
                className={mode === 'exam' ? 'is-active' : ''}
                aria-pressed={mode === 'exam'}
                onClick={() => setMode('exam')}
              >
                {t('mode.exam')}
              </button>
            </div>
          ) : null}

          {phase !== 'briefing' && phase !== 'result' ? (
            <p className="m11-side-step">
              {t('metric.step')}:{' '}
              <strong>
                {stepIndex} / {M11_PHASE_ORDER.length}
              </strong>
            </p>
          ) : null}

          <p className="m11-side-task">
            {phase === 'briefing'
              ? t('m11.brief.side')
              : phase === 'result'
                ? t('m11.result.side')
                : t(`m11.${sideTaskKey(phase)}.instruction`)}
          </p>

          {trainMode &&
          phase !== 'briefing' &&
          phase !== 'result' &&
          hintKey(phase) ? (
            <p className="m11-hint">{t(hintKey(phase)!)}</p>
          ) : null}

          {feedback ? (
            <p
              className={`m11-status${
                feedbackTone ? ` is-${feedbackTone}` : ''
              }`}
            >
              {feedback}
            </p>
          ) : null}

          <p className="m11-note">{t('m11.side.limits')}</p>

          {phase !== 'briefing' && phase !== 'result' ? (
            <button
              type="button"
              className="btn"
              onClick={() => {
                setPhase('briefing')
                setResult(null)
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

function phaseTitle(phase: M11Phase): string {
  if (phase === 'briefing') return t('m11.brief.badge')
  if (phase === 'result') return t('m11.result.badge')
  return t(`m11.step.${phase}`)
}

function sideTaskKey(phase: M11Phase): string {
  const map: Record<string, string> = {
    indicate: 'indicate',
    'near-arm': 'nearArm',
    'far-arm': 'farArm',
    'far-leg': 'farLeg',
    roll: 'roll',
    stabilize: 'stabilize',
    airway: 'airway',
    observe: 'observe',
    deterioration: 'deter',
  }
  return map[phase] ?? 'indicate'
}

function hintKey(phase: M11Phase): string | null {
  const map: Partial<Record<M11Phase, string>> = {
    indicate: 'm11.indicate.hint',
    'near-arm': 'm11.nearArm.hint',
    'far-arm': 'm11.farArm.hint',
    'far-leg': 'm11.farLeg.hint',
    roll: 'm11.roll.hint',
    stabilize: 'm11.stabilize.hint',
    airway: 'm11.airway.hint',
    observe: 'm11.observe.hint',
    deterioration: 'm11.deter.hint',
  }
  return map[phase] ?? null
}

const SCENE_CAPTION: Record<string, string> = {
  'm11-supine-reference': 'supine',
  'm11-arm-position-a': 'arms',
  'm11-far-hand-cheek': 'cheek',
  'm11-knee-bent': 'knee',
  'm11-turned': 'turned',
  'm11-stabilized': 'stabilized',
  'm11-airway-open': 'side',
}

function sceneKey(assetId: string): string {
  return SCENE_CAPTION[assetId] ?? 'supine'
}

function whyKeyFor(stepId: string, optionId: string): string | null {
  const all = [
    ...INDICATE_OPTS,
    ...NEAR_ARM_OPTS,
    ...FAR_ARM_OPTS,
    ...FAR_LEG_OPTS,
    ...ROLL_OPTS,
    ...STABILIZE_OPTS,
    ...AIRWAY_OPTS,
    ...OBSERVE_OPTS,
    ...DETERIORATION_OPTS,
  ]
  // Prefer step-scoped keys when option ids collide (water, leave, …)
  const scoped = all.find((o) => {
    if (o.id !== optionId || !o.wrongExplainKey) return false
    return o.wrongExplainKey.includes(
      stepId === 'near-arm'
        ? 'nearArm'
        : stepId === 'far-arm'
          ? 'farArm'
          : stepId === 'far-leg'
            ? 'farLeg'
            : stepId === 'deterioration'
              ? 'deter'
              : stepId,
    )
  })
  if (scoped?.wrongExplainKey) return scoped.wrongExplainKey
  return all.find((o) => o.id === optionId)?.wrongExplainKey ?? null
}
