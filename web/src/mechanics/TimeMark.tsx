import { useMemo, useState } from 'react'
import { resolveAssetSrc } from '../assets/characterKit'
import type { TimeMarkStep } from '../engine/types'
import { t } from '../content/i18n'

interface Props {
  step: TimeMarkStep
  trainMode: boolean
  disabled?: boolean
  /** Epoch ms of effective TQ application */
  eventTimeMs: number
  onComplete: (ok: boolean, marked: string) => void
}

function formatHm(ms: number) {
  const d = new Date(ms)
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}

function distractorTimes(correct: string, eventMs: number) {
  const base = new Date(eventMs)
  const a = new Date(base.getTime() - 12 * 60_000)
  const b = new Date(base.getTime() + 17 * 60_000)
  const opts = [correct, formatHm(a.getTime()), formatHm(b.getTime())]
  // stable shuffle by minute parity
  return base.getMinutes() % 2 === 0 ? opts : [opts[1], opts[0], opts[2]]
}

/** Pick the application time shown on the training clock. */
export function TimeMark({
  step,
  trainMode,
  disabled,
  eventTimeMs,
  onComplete,
}: Props) {
  const correct = useMemo(() => formatHm(eventTimeMs), [eventTimeMs])
  const options = useMemo(
    () => distractorTimes(correct, eventTimeMs),
    [correct, eventTimeMs],
  )
  const [picked, setPicked] = useState<string | null>(null)
  const [marked, setMarked] = useState(false)

  function choose(value: string) {
    if (disabled || marked) return
    const ok = value === correct
    setPicked(value)
    if (ok) {
      setMarked(true)
      window.setTimeout(() => onComplete(true, value), 600)
      return
    }
    if (!trainMode || !step.allowRetryInTrain) {
      onComplete(false, value)
    }
  }

  return (
    <div className="time-mark">
      {step.sceneAssetId ? (
        <div className="time-mark__scene">
          <img
            src={resolveAssetSrc(step.sceneAssetId)}
            alt=""
            draggable={false}
          />
        </div>
      ) : null}
      <div className="time-mark__panel">
        <div className="time-mark__clock" aria-hidden>
          <span className="time-mark__clock-face">{correct}</span>
          <span className="time-mark__clock-label">
            {t(step.clockHintKey ?? 'm05.time.clock')}
          </span>
        </div>
        <p className="time-mark__prompt">{t(step.instructionKey)}</p>
        <div className="time-mark__options" role="listbox" aria-label={t(step.titleKey)}>
          {options.map((opt) => {
            const selected = picked === opt
            const showMark = trainMode && selected
            const isCorrect = opt === correct
            return (
              <button
                key={opt}
                type="button"
                role="option"
                aria-selected={selected}
                className={[
                  'time-mark__option',
                  selected ? 'is-selected' : '',
                  showMark && isCorrect ? 'is-ok' : '',
                  showMark && !isCorrect ? 'is-bad' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                disabled={disabled || marked}
                onClick={() => choose(opt)}
              >
                {opt}
              </button>
            )
          })}
        </div>
        {marked ? (
          <div className="time-mark__badge" role="status">
            <strong>{t(step.successMarkKey ?? 'm05.time.marked')}</strong>
            <span className="time-mark__badge-value">TQ · {correct}</span>
          </div>
        ) : null}
        {!trainMode ? (
          <p className="time-mark__exam-note">{t('m05.time.examNote')}</p>
        ) : null}
      </div>
    </div>
  )
}
