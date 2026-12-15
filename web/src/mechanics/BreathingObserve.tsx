import { useEffect, useRef, useState } from 'react'
import { resolveAssetSrc } from '../assets/characterKit'
import { t } from '../content/i18n'
import type { BreathingObserveStep, BreathingPattern } from '../engine/types'

interface Props {
  step: BreathingObserveStep
  trainMode: boolean
  disabled?: boolean
  onClassified: (patternShown: BreathingPattern, chosen: BreathingPattern, ok: boolean) => void
}

type Phase = 'ready' | 'watching' | 'classify'

export function BreathingObserve({
  step,
  trainMode,
  disabled,
  onClassified,
}: Props) {
  const patterns =
    trainMode && step.trainPatterns?.length
      ? step.trainPatterns
      : [step.examPattern]
  const [pattern, setPattern] = useState<BreathingPattern>(
    trainMode ? patterns[0]! : step.examPattern,
  )
  const [phase, setPhase] = useState<Phase>('ready')
  const [elapsed, setElapsed] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const timerRef = useRef<number | null>(null)
  const startedRef = useRef(0)

  useEffect(() => {
    return () => {
      if (timerRef.current != null) window.clearInterval(timerRef.current)
    }
  }, [])

  function clearTimer() {
    if (timerRef.current != null) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  function startCheck() {
    if (disabled || phase === 'watching') return
    clearTimer()
    setSelected(null)
    setPhase('watching')
    setElapsed(0)
    startedRef.current = performance.now()
    timerRef.current = window.setInterval(() => {
      const ms = performance.now() - startedRef.current
      setElapsed(ms)
      if (ms >= step.durationMs) {
        clearTimer()
        setElapsed(step.durationMs)
        setPhase('classify')
      }
    }, 50)
  }

  function pickPattern(p: BreathingPattern) {
    if (!trainMode || phase === 'watching') return
    setPattern(p)
    setPhase('ready')
    setSelected(null)
    setElapsed(0)
  }

  function classify(optionId: string) {
    if (phase !== 'classify' || disabled) return
    const chosen = optionId as BreathingPattern
    const ok = chosen === pattern
    setSelected(optionId)
    onClassified(pattern, chosen, ok)
  }

  const progress = Math.min(100, (elapsed / step.durationMs) * 100)
  const secondsLeft = Math.max(
    0,
    Math.ceil((step.durationMs - elapsed) / 1000),
  )

  return (
    <div className={`breathing-observe breathing-observe--${pattern}`}>
      <div className="breathing-observe__scene">
        <img
          src={resolveAssetSrc(step.sceneAssetId)}
          alt=""
          draggable={false}
          className="breathing-observe__img"
        />
        <div
          className={[
            'breathing-observe__chest',
            phase === 'watching' ? `is-${pattern}` : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-hidden
        />
        {phase === 'watching' ? (
          <div className="breathing-observe__demo">
            {t(step.demoBadgeKey ?? 'm02.breath.demo')}
          </div>
        ) : null}
      </div>

      {trainMode && patterns.length > 1 && phase !== 'watching' ? (
        <div className="breathing-observe__patterns" role="group">
          {patterns.map((p) => (
            <button
              key={p}
              type="button"
              className={
                pattern === p
                  ? 'breathing-observe__pattern is-active'
                  : 'breathing-observe__pattern'
              }
              disabled={disabled}
              onClick={() => pickPattern(p)}
            >
              {t(`m02.breath.pattern.${p}`)}
            </button>
          ))}
        </div>
      ) : null}

      {phase === 'ready' ? (
        <button
          type="button"
          className="btn btn--primary breathing-observe__check"
          disabled={disabled}
          onClick={startCheck}
        >
          {t(step.checkButtonKey ?? 'm02.breath.check')}
        </button>
      ) : null}

      {phase === 'watching' ? (
        <div className="breathing-observe__timer" role="status">
          <div className="timebar">
            <div style={{ width: `${progress}%` }} />
          </div>
          <span>
            {t('m02.breath.watching')} · {secondsLeft} с
          </span>
        </div>
      ) : null}

      {phase === 'classify' ? (
        <div className="breathing-observe__classify">
          <p className="breathing-observe__ask">{t(step.instructionKey)}</p>
          {trainMode && step.explainKeys ? (
            <ul className="breathing-observe__explain">
              {(Object.keys(step.explainKeys) as BreathingPattern[]).map(
                (p) =>
                  step.explainKeys?.[p] ? (
                    <li key={p}>{t(step.explainKeys[p]!)}</li>
                  ) : null,
              )}
            </ul>
          ) : null}
          <div
            className="choice-select__list"
            role="listbox"
            aria-label={t(step.titleKey)}
          >
            {step.options.map((opt) => {
              const isSelected = selected === opt.id
              const isCorrect = opt.id === pattern
              const showMark = trainMode && isSelected
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={[
                    'choice-select__option',
                    isSelected ? 'is-selected' : '',
                    showMark && isCorrect ? 'is-ok' : '',
                    showMark && !isCorrect ? 'is-bad' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  disabled={disabled}
                  onClick={() => classify(opt.id)}
                >
                  {t(opt.labelKey)}
                </button>
              )
            })}
          </div>
        </div>
      ) : null}
    </div>
  )
}
