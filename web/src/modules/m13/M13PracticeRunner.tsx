import { useEffect, useMemo, useRef, useState } from 'react'
import { resolveAssetSrc } from '../../assets/characterKit'
import { t } from '../../content/i18n'
import { buildAttemptResult } from '../../engine/scoring'
import type { AttemptResult, Scenario, StepResult, TrainerMode } from '../../engine/types'
import { createLocalProgressStore, type ProgressStore } from '../../progress/localStore'
import { PracticeStepHeader } from '../../runtime/PracticeStepHeader'
import { toExternalAttemptPayload } from '../../runtime/exportTypes'
import { orderedOptions } from '../../runtime/optionOrder'
import {
  canTrainStepBack,
  stepIdsBefore,
  truncateStepResults,
} from '../../runtime/trainStepBack'
import { M13LimbStage, type M13SceneLayers, type M13StageEvent } from './M13LimbStage'
import {
  M13_CASE_LIMB,
  M13_STEPS,
  type M13Case,
  type M13ChoiceOpt,
  type M13Phase,
  type M13Step,
} from './m13Types'
import './m13.css'

const EMPTY_LAYERS: M13SceneLayers = { splint: false, dressing: false, bands: [] }

/** Rebuild limb overlays from place-steps completed before the target index. */
function layersBeforeStep(targetIdx: number): M13SceneLayers {
  const target = M13_STEPS[targetIdx]
  if (!target) return { ...EMPTY_LAYERS, bands: [] }
  const layers: M13SceneLayers = { splint: false, dressing: false, bands: [] }
  for (let i = 0; i < targetIdx; i++) {
    const s = M13_STEPS[i]
    if (s.case !== target.case || s.kind !== 'place') continue
    if (s.layer === 'splint') layers.splint = true
    else if (s.layer === 'dressing') layers.dressing = true
    else layers.bands = [...layers.bands, ...s.targets.map((tg) => tg.box)]
  }
  return layers
}

type Feedback =
  | { tone: 'ok'; text: string }
  | { tone: 'bad'; text: string; critical: boolean }
  | { tone: 'neutral'; text: string }

export interface M13PracticeRunnerProps {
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

export function M13PracticeRunner({
  scenario,
  moduleLabel,
  courseId,
  moduleId,
  progressStore,
  onBack,
  onComplete,
  onContinueCourse,
  hasNextModule,
}: M13PracticeRunnerProps) {
  const store = useMemo(() => progressStore ?? createLocalProgressStore(), [progressStore])
  const [mode, setMode] = useState<TrainerMode>('train')
  const [phase, setPhase] = useState<M13Phase>('briefing')
  const [stepIdx, setStepIdx] = useState(0)
  const [layers, setLayers] = useState<M13SceneLayers>(EMPTY_LAYERS)
  const [selected, setSelected] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [stepDone, setStepDone] = useState(false)
  const [result, setResult] = useState<AttemptResult | null>(null)
  const [stoppedEarly, setStoppedEarly] = useState(false)
  const [stageMountKey, setStageMountKey] = useState(0)
  const startedAt = useRef(0)
  const stepResults = useRef<StepResult[]>([])
  const optionOrderRef = useRef(new Map<string, string[]>())
  /** First error of the current tap/place step in «Перевірка» */
  const stepError = useRef<{ whyKey: string; critical: boolean } | null>(null)
  const pendingLayers = useRef<Partial<M13SceneLayers> | null>(null)
  const outcomeRef = useRef<HTMLDivElement>(null)

  // Long option lists push the explanation below the fold on laptop screens.
  useEffect(() => {
    if (!feedback && !stepDone) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    outcomeRef.current?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' })
  }, [feedback, stepDone])
  const trainMode = mode === 'train'

  const step: M13Step | undefined = M13_STEPS[stepIdx]
  const caseId: M13Case = step?.case ?? 'a'
  const caseSteps = M13_STEPS.filter((s) => s.case === caseId)
  const caseStepNo = caseSteps.findIndex((s) => s.id === step?.id) + 1

  function resetStepUi() {
    setSelected(null)
    setFeedback(null)
    setStepDone(false)
    stepError.current = null
    pendingLayers.current = null
  }

  function start() {
    startedAt.current = Date.now()
    stepResults.current = []
    optionOrderRef.current = new Map()
    setResult(null)
    setStoppedEarly(false)
    setLayers(EMPTY_LAYERS)
    setStepIdx(0)
    resetStepUi()
    setPhase('step')
  }

  function record(r: StepResult) {
    stepResults.current = [...stepResults.current.filter((s) => s.stepId !== r.stepId), r]
  }

  function finish(early: boolean) {
    const attempt = buildAttemptResult({
      scenario,
      mode,
      stepResults: stepResults.current,
      startedAt: startedAt.current,
      finishedAt: Date.now(),
    })
    store.saveAttempt(attempt)
    void toExternalAttemptPayload(attempt, { courseId, moduleId, locale: scenario.localeDefault })
    setStoppedEarly(early)
    setResult(attempt)
    setPhase('result')
    onComplete?.(attempt)
  }

  function next() {
    if (!step) return
    if (pendingLayers.current) {
      const add = pendingLayers.current
      setLayers((cur) => ({
        splint: add.splint ?? cur.splint,
        dressing: add.dressing ?? cur.dressing,
        bands: [...cur.bands, ...(add.bands ?? [])],
      }))
    }
    const nextStep = M13_STEPS[stepIdx + 1]
    resetStepUi()
    if (!nextStep) {
      finish(false)
      return
    }
    if (nextStep.case !== step.case) {
      setLayers(EMPTY_LAYERS)
      setStepIdx(stepIdx + 1)
      setPhase('b-intro')
      return
    }
    setStepIdx(stepIdx + 1)
  }

  function onChoice(opt: M13ChoiceOpt) {
    if (!step || (step.kind !== 'choice' && step.kind !== 'cards') || stepDone) return
    const ok = opt.id === step.correctId
    setSelected(opt.id)
    if (trainMode) {
      if (ok) {
        record({ stepId: step.id, passed: true, criticalError: false, metrics: { optionId: opt.id } })
        setFeedback({ tone: 'ok', text: t(`${keyBase(step.id)}.ok`) })
        setStepDone(true)
      } else {
        setFeedback({ tone: 'bad', text: t(opt.whyKey ?? 'm13.feedback.wrong'), critical: Boolean(opt.critical) })
      }
      return
    }
    record({
      stepId: step.id,
      passed: ok,
      criticalError: !ok && Boolean(opt.critical),
      metrics: { optionId: opt.id, whyKey: ok ? '' : (opt.whyKey ?? '') },
    })
    if (!ok && opt.critical) {
      finish(true)
      return
    }
    setStepDone(true)
    window.setTimeout(next, 250)
  }

  function onStageEvent(e: M13StageEvent) {
    if (!step || (step.kind !== 'tap' && step.kind !== 'place')) return
    if (e.type === 'miss') {
      setFeedback({ tone: 'neutral', text: t(step.kind === 'tap' ? 'm13.tap.miss' : 'm13.place.miss') })
      return
    }
    if (e.type === 'wrong') {
      if (trainMode) {
        setFeedback({ tone: 'bad', text: t(e.whyKey || 'm13.feedback.wrong'), critical: e.critical })
        return
      }
      if (!stepError.current) stepError.current = { whyKey: e.whyKey, critical: e.critical }
      if (e.critical) {
        record({ stepId: step.id, passed: false, criticalError: true, metrics: { whyKey: e.whyKey } })
        finish(true)
        return
      }
      if (step.kind === 'tap') {
        completeStage()
        return
      }
      setFeedback({ tone: 'neutral', text: t('m13.exam.notAccepted') })
      return
    }
    if (step.kind === 'place' && !e.done) {
      setFeedback(trainMode ? { tone: 'ok', text: t('m13.place.partOk') } : null)
      return
    }
    completeStage()
  }

  function completeStage() {
    if (!step || (step.kind !== 'tap' && step.kind !== 'place')) return
    const err = stepError.current
    record({
      stepId: step.id,
      passed: !err,
      criticalError: false,
      metrics: { whyKey: err?.whyKey ?? '' },
    })
    if (step.kind === 'place') {
      pendingLayers.current =
        step.layer === 'band'
          ? { bands: step.targets.map((tg) => tg.box) }
          : step.layer === 'splint'
            ? { splint: true }
            : { dressing: true }
    }
    setFeedback(
      trainMode
        ? { tone: 'ok', text: t(step.okKey) }
        : step.kind === 'tap'
          ? { tone: 'neutral', text: t('m13.exam.tapRecorded') }
          : { tone: 'neutral', text: t('m13.exam.placed') },
    )
    setStepDone(true)
  }

  function backToBriefing() {
    setPhase('briefing')
    setResult(null)
    setLayers(EMPTY_LAYERS)
    resetStepUi()
  }

  function goToPreviousStep() {
    if (!trainMode || phase === 'briefing' || phase === 'result') return
    if (phase === 'b-intro') {
      const prevIdx = stepIdx - 1
      if (prevIdx < 0) return
      stepResults.current = truncateStepResults(
        stepResults.current,
        stepIdsBefore(
          M13_STEPS.map((s) => s.id),
          prevIdx,
        ),
      )
      resetStepUi()
      setLayers(layersBeforeStep(prevIdx))
      setStageMountKey((n) => n + 1)
      setStepIdx(prevIdx)
      setPhase('step')
      return
    }
    if (
      !canTrainStepBack({
        trainMode,
        active: phase === 'step',
        stepIndex: stepIdx,
      })
    ) {
      return
    }
    const prevIdx = stepIdx - 1
    stepResults.current = truncateStepResults(
      stepResults.current,
      stepIdsBefore(
        M13_STEPS.map((s) => s.id),
        prevIdx,
      ),
    )
    resetStepUi()
    setLayers(layersBeforeStep(prevIdx))
    setStageMountKey((n) => n + 1)
    setStepIdx(prevIdx)
    setPhase('step')
  }

  const failed = result ? result.steps.filter((s) => !s.passed) : []

  return (
    <main className="trainer m13">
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

      <div className="trainer__layout">
        <section className="scene-panel" aria-label={t('panel.task')}>
          <PracticeStepHeader
            trainMode={trainMode}
            onPrevious={
              phase === 'step' && stepIdx > 0
                ? goToPreviousStep
                : phase === 'b-intro'
                  ? goToPreviousStep
                  : undefined
            }
          >
            <span className="scene-panel__badge">
              {phase === 'briefing'
                ? t('m13.brief.badge')
                : phase === 'result'
                  ? t('m13.result.badge')
                  : phase === 'b-intro'
                    ? t('m13.case.b.title')
                    : `${t(`m13.case.${caseId}.title`)} · ${t(`m13.step.${step!.id}`)}`}
            </span>
          </PracticeStepHeader>

          <div className="m13-body">
            {phase === 'briefing' ? (
              <div className="m13-intro">
                <p>{t('m13.brief.body')}</p>
                <ul className="m13-intro__cases">
                  <li>
                    <strong>{t('m13.case.a.title')}.</strong> {t('m13.case.a.short')}
                  </li>
                  <li>
                    <strong>{t('m13.case.b.title')}.</strong> {t('m13.case.b.short')}
                  </li>
                </ul>
                <p className="m13-note">{t('m13.brief.training')}</p>
                <button type="button" className="btn btn--primary" onClick={start}>
                  {t('action.start')}
                </button>
              </div>
            ) : null}

            {phase === 'b-intro' ? (
              <div className="m13-intro">
                <p className="m13-situation">{t('m13.case.b.situation')}</p>
                <button type="button" className="btn btn--primary" onClick={() => setPhase('step')}>
                  {t('m13.case.b.start')}
                </button>
              </div>
            ) : null}

            {phase === 'step' && step ? (
              <>
                <p className="m13-situation">
                  {t(`m13.case.${caseId}.situation`)}
                  {step.stateKey ? (
                    <strong className="m13-situation__state"> {t(step.stateKey)}</strong>
                  ) : null}
                </p>
                <p className="m13-task-inline">{t(step.instructionKey)}</p>

                <M13LimbStage
                  key={`${step.id}-${stageMountKey}`}
                  limb={M13_CASE_LIMB[caseId]}
                  layers={layers}
                  trainMode={trainMode}
                  tap={step.kind === 'tap' ? step : undefined}
                  place={step.kind === 'place' ? step : undefined}
                  locked={stepDone}
                  onEvent={onStageEvent}
                />

                {step.kind === 'cards' ? (
                  <div className="m13-cards">
                    {orderedOptions(
                      optionOrderRef.current,
                      step.id,
                      step.options,
                    ).map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        className={`m13-card${markClass(o, step.correctId)}`}
                        onClick={() => onChoice(o)}
                        disabled={stepDone}
                      >
                        <span className="m13-card__thumb">
                          <img src={resolveAssetSrc(o.assetId!)} alt="" draggable={false} />
                        </span>
                        <span className="m13-card__name">{t(o.labelKey)}</span>
                      </button>
                    ))}
                  </div>
                ) : null}

                {step.kind === 'choice' ? (
                  <div className="m13-choice">
                    {orderedOptions(
                      optionOrderRef.current,
                      step.id,
                      step.options,
                    ).map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        className={`m13-choice__btn${markClass(o, step.correctId)}`}
                        onClick={() => onChoice(o)}
                        disabled={stepDone}
                      >
                        {t(o.labelKey)}
                      </button>
                    ))}
                  </div>
                ) : null}

                <div ref={outcomeRef}>
                  {feedback ? <FeedbackBox feedback={feedback} /> : null}

                  {stepDone && (trainMode || step.kind === 'tap' || step.kind === 'place') ? (
                    <div className="m13-next">
                      <button type="button" className="btn btn--primary" onClick={next}>
                        {t('action.next')}
                      </button>
                    </div>
                  ) : null}
                </div>
              </>
            ) : null}

            {phase === 'result' && result ? (
              <div className="completion-panel">
                <p className="completion-panel__progress">
                  {result.passed
                    ? mode === 'exam'
                      ? t('m13.result.examPass')
                      : t('m13.result.trainPass')
                    : stoppedEarly
                      ? t('m13.result.examStopped')
                      : t('m13.result.examFail')}
                </p>
                <ul className="completion-panel__steps">
                  {result.steps.map((s) => (
                    <li key={s.stepId} className={s.passed ? 'is-ok' : 'is-bad'}>
                      {t(`m13.case.${s.stepId.charAt(0)}.title`)} · {t(`m13.step.${s.stepId}`)}:{' '}
                      {s.passed ? '✓' : '✗'}
                      {s.criticalError ? ` · ${t('result.critical')}` : ''}
                    </li>
                  ))}
                </ul>
                {failed.length > 0 ? (
                  <div className="m13-review">
                    <strong>{t('m13.result.reviewTitle')}</strong>
                    <ul>
                      {failed.map((s) => {
                        const why = typeof s.metrics.whyKey === 'string' ? s.metrics.whyKey : ''
                        return (
                          <li key={s.stepId}>
                            <strong>
                              {t(`m13.case.${s.stepId.charAt(0)}.title`)} · {t(`m13.step.${s.stepId}`)}.
                            </strong>{' '}
                            {why ? t(why) : ''}
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                ) : null}
                {result.passed && result.awardId ? (
                  <p className="m13-feedback is-ok">{t('m13.result.award')}</p>
                ) : null}
                <div className="m13-actions">
                  <button type="button" className="btn btn--primary" onClick={backToBriefing}>
                    {t('action.retry')}
                  </button>
                  {onContinueCourse && hasNextModule && result.passed ? (
                    <button type="button" className="btn" onClick={onContinueCourse}>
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
            <div className="mode-toggle" role="group" aria-label={t('m13.brief.modeLabel')}>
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

          {phase === 'step' && step ? (
            <p className="m13-side-step">
              {t(`m13.case.${caseId}.title`)} · {t('metric.step')}{' '}
              <strong>
                {caseStepNo} / {caseSteps.length}
              </strong>
            </p>
          ) : null}

          <p className={`m13-side-task${phase === 'step' ? ' is-step' : ''}`}>
            {phase === 'briefing'
              ? t(trainMode ? 'm13.brief.sideTrain' : 'm13.brief.sideExam')
              : phase === 'result'
                ? t('m13.result.side')
                : phase === 'b-intro'
                  ? t('m13.case.b.side')
                  : t(step!.instructionKey)}
          </p>

          {trainMode && phase === 'step' && step && !stepDone ? (
            <p className="m13-hint">{t(step.hintKey)}</p>
          ) : null}
          <p className="m13-note">{t('m13.side.limits')}</p>

          {phase === 'step' || phase === 'b-intro' ? (
            <button type="button" className="btn" onClick={backToBriefing}>
              {t('action.reset')}
            </button>
          ) : null}
        </aside>
      </div>

      <footer className="trainer__footer">{t(scenario.disclaimerKey)}</footer>
    </main>
  )

  function markClass(o: M13ChoiceOpt, correctId: string): string {
    if (!trainMode || selected !== o.id) return ''
    return o.id === correctId ? ' is-correct' : ' is-wrong'
  }
}

function FeedbackBox({ feedback }: { feedback: Feedback }) {
  if (feedback.tone === 'bad') {
    return (
      <p className="m13-feedback is-bad" role="status">
        <strong>{t(feedback.critical ? 'm13.feedback.dangerLead' : 'm13.feedback.wrongLead')}</strong>{' '}
        {feedback.text}
      </p>
    )
  }
  return (
    <p className={`m13-feedback is-${feedback.tone}`} role="status">
      {feedback.text}
    </p>
  )
}

/** 'a-recognize' → 'm13.a.recognize' */
function keyBase(stepId: string): string {
  return `m13.${stepId.replace('-', '.')}`
}
